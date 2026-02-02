'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

type RawRow = {
  price: number;
  markets: {
    name: string;
    rating: number | null;
    google_maps_url: string | null;
  };
  products: {
    name: string;
    brand: string | null;
    image_url: string | null;
  };
};

type GroupedProduct = {
  product: string;
  brand: string | null;
  image: string | null;
  offers: {
    market: string;
    rating: number | null;
    price: number;
    maps: string | null;
  }[];
};

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const districtId = searchParams.get('district');
  const sortParam = searchParams.get('sort') === 'desc' ? 'desc' : 'asc';
  const initialQ = (searchParams.get('q') ?? '').trim();

  const [query, setQuery] = useState(initialQ);
  const [groups, setGroups] = useState<GroupedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQ, districtId, sortParam]);

  async function fetchResults() {
    setLoading(true);
    setError('');

    if (!districtId) {
      setError('İlçe bilgisi bulunamadı');
      setLoading(false);
      return;
    }

    let queryBuilder = supabase
      .from('market_products')
      .select(`
        price,
        markets!inner (
          name,
          rating,
          google_maps_url,
          district_id
        ),
        products!inner (
          name,
          brand,
          image_url
        )
      `)
      .eq('markets.district_id', districtId)
      .order('price', { ascending: sortParam === 'asc' });

    if (initialQ) {
      queryBuilder = queryBuilder.ilike('products.name', `%${initialQ}%`);
    }

    const { data, error } = await queryBuilder;

    if (error) {
      console.error(error);
      setError('Veriler alınamadı');
      setLoading(false);
      return;
    }

    // 🔹 GRUPLAMA
    const map = new Map<string, GroupedProduct>();

    ((data ?? []) as unknown as RawRow[]).forEach((row) => {
      if (!row.products || !row.markets) return;

      const key = row.products.name;

      if (!map.has(key)) {
        map.set(key, {
          product: row.products.name,
          brand: row.products.brand,
          image: row.products.image_url,
          offers: [],
        });
      }

      map.get(key)!.offers.push({
        market: row.markets.name,
        rating: row.markets.rating,
        price: row.price,
        maps: row.markets.google_maps_url,
      });
    });

    setGroups(Array.from(map.values()));
    setLoading(false);
  }

  // yeniden arama
  const handleSearch = () => {
    if (!query.trim()) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set('q', query.trim());
    router.push(`/search?${params.toString()}`);
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-6">
      {/* TOP */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.push('/')}
          className="h-9 w-9 rounded-lg bg-black/5 flex items-center justify-center font-bold"
        >
          ₺
        </button>

        <div className="flex flex-1 gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ürün veya marka ara…"
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <button
            onClick={handleSearch}
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Ara
          </button>
        </div>
      </div>

      {loading && <p>Yükleniyor…</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && groups.length === 0 && <p>Sonuç bulunamadı.</p>}

      {/* GRUPLU LİSTE */}
      <div className="space-y-6">
        {groups.map((g, i) => (
          <div
            key={i}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            {/* ÜRÜN */}
            <div className="flex items-center gap-4 mb-3">
              <div className="h-16 w-16 rounded-md bg-gray-100 overflow-hidden">
                {g.image ? (
                  <img
                    src={g.image}
                    alt={g.product}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    Görsel yok
                  </div>
                )}
              </div>

              <div>
                <div className="font-semibold text-lg">
                  {g.brand ? `${g.brand} – ` : ''}
                  {g.product}
                </div>
                <div className="text-sm text-gray-500">
                  {g.offers.length} markette var
                </div>
              </div>
            </div>

            {/* MARKETLER */}
            <ul className="space-y-2">
              {g.offers.map((o, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                >
                  <div className="text-sm">
                    <span className="font-medium">{o.market}</span>
                    {o.rating !== null && (
                      <span className="ml-2 text-xs text-gray-500">
                        ⭐ {o.rating}
                      </span>
                    )}
                    {o.maps && (
                      <a
                        href={o.maps}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-2 text-xs text-blue-600 hover:underline"
                      >
                        Harita
                      </a>
                    )}
                  </div>

                  <div className="font-semibold text-orange-600">
                    ₺{o.price.toFixed(2)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </main>
  );
}
