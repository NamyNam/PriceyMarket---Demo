import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json({ error: 'No code' }, { status: 400 });
    }

    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const redirectUri = `${appUrl}/api/google/callback`;

    const body = new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    const text = await tokenRes.text();

    if (!tokenRes.ok) {
      // Burada artık Google'ın döndürdüğü gerçek hatayı göreceğiz
      console.error('TOKEN ERROR STATUS:', tokenRes.status);
      console.error('TOKEN ERROR BODY:', text);
      return NextResponse.json(
        { error: 'Token alınamadı', detail: text },
        { status: 500 }
      );
    }

    const tokens = JSON.parse(text);

    if (!tokens.access_token) {
      return NextResponse.json({ error: 'No access_token' }, { status: 500 });
    }

    const response = NextResponse.redirect(new URL('/esnaf', req.url));

    response.cookies.set('gb_access_token', tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60, // 1 saat
    });

    return response;
  } catch (err) {
    console.error('CALLBACK CRASH:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
