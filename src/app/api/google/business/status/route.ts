import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

type BusinessLocation = {
  name: string;   // locations/123
  title: string;  // Ahmet Market
};

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('gb_access_token')?.value;

    // Token yoksa → bağlı değil
    if (!accessToken) {
      return NextResponse.json({ connected: false });
    }

    // 1️⃣ ACCOUNTS ÇEK
    const accountsRes = await fetch(
      'https://mybusinessaccountmanagement.googleapis.com/v1/accounts',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!accountsRes.ok) {
      return NextResponse.json({
        connected: true,
        locations: [],
        warning: 'accounts_not_accessible',
      });
    }

    const accountsData = await accountsRes.json();
    const accounts = accountsData.accounts || [];

    let locations: BusinessLocation[] = [];

    // 2️⃣ HER ACCOUNT İÇİN LOCATIONS ÇEK
    for (const account of accounts) {
      const locationsRes = await fetch(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!locationsRes.ok) continue;

      const locationsData = await locationsRes.json();

      if (locationsData.locations) {
        locations = locations.concat(locationsData.locations);
      }
    }

    return NextResponse.json({
      connected: true,
      locations,
    });
  } catch (err) {
    console.error('STATUS ENDPOINT ERROR:', err);
    return NextResponse.json(
      { connected: false, error: 'internal_error' },
      { status: 500 }
    );
  }
}
