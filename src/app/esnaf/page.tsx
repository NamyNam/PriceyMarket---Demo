'use client';

import { useEffect, useState } from 'react';

type BusinessAccount = {
  name: string;
  accountName: string;
};

export default function EsnafPage() {
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [accounts, setAccounts] = useState<BusinessAccount[]>([]);
  const [error, setError] = useState('');

  /**
   * Sayfa açıldığında:
   * - Google Business bağlantısı var mı kontrol et
   */
  useEffect(() => {
    fetch('/api/google/business/status')
      .then((r) => r.json())
      .then((data) => {
        if (data.connected) {
          setConnected(true);
          setAccounts(data.accounts || []);
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Bir hata oluştu');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-md px-6 py-16">
        <div className="text-sm text-gray-500">Yükleniyor…</div>
      </main>
    );
  }

  /**
   * 🔐 GOOGLE BUSINESS BAĞLI DEĞİL
   */
  if (!connected) {
    return (
      <main className="mx-auto max-w-md px-6 py-16 text-center">
        {/* ANA MENÜ */}
        <div className="mb-6 text-left">
          <a
            href="/"
            className="text-sm text-gray-600 hover:text-gray-900 hover:underline"
          >
            ← Ana menüye dön
          </a>
        </div>

        <h1 className="text-2xl font-semibold mb-4">Esnaf Girişi</h1>

        <p className="text-gray-600 mb-6">
          Devam edebilmek için Google Business hesabınızla giriş yapmalısınız.
        </p>

        <a
          href="/api/google/connect"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Google Business ile Giriş Yap
        </a>

        <p className="mt-4 text-xs text-gray-500">
          Sadece Google Business’ta kayıtlı ve doğrulanmış işletmeler giriş yapabilir.
        </p>

        {error && (
          <p className="mt-4 text-sm text-red-500">{error}</p>
        )}
        <div className="mt-16 border-t pt-6 text-center">
        <a
          href="/privacy"
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Privacy Policy
        </a>
      </div>
      </main>
    );
  }

  /**
   * ✅ GOOGLE BUSINESS BAĞLI
   * → HESABA BAĞLI İŞLETMELER
   */
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      {/* ANA MENÜ */}
      <div className="mb-6">
        <a
          href="/"
          className="text-sm text-gray-600 hover:text-gray-900 hover:underline"
        >
          ← Ana menüye dön
        </a>
      </div>

      <h1 className="text-2xl font-semibold mb-6">
        İşletmeleriniz
      </h1>

      {accounts.length === 0 && (
        <p className="text-gray-600">
          Google Business hesabınıza bağlı işletme bulunamadı.
        </p>
      )}

      <ul className="space-y-3">
        {accounts.map((acc) => (
          <li
            key={acc.name}
            className="flex items-center justify-between rounded-lg border bg-white p-4"
          >
            <div>
              <div className="font-medium">{acc.accountName}</div>
              <div className="text-xs text-gray-500">{acc.name}</div>
            </div>

            <button
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
              onClick={() => {
                // Bir sonraki adımda:
                // - account → locations
                // - market DB’ye ekleme / bağlama
                console.log('Seçilen işletme:', acc);
              }}
            >
              Seç
            </button>
          </li>
        ))}
      </ul>
      {/* Privacy Policy Link */}
      <div className="mt-16 border-t pt-6 text-center">
        <a
          href="/privacy"
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Privacy Policy
        </a>
      </div>

    </main>
  );
}
