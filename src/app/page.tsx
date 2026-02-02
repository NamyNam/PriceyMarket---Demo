'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

type DistrictOption = {
  id: string;     // frontend slug (otomatik)
  db_id: string;  // supabase uuid (asıl önemli)
  label: string;  // "Mersin / Tarsus"
};

function normalizeTR(s: string) {
  return s
    .toLowerCase()
    .replaceAll('ı', 'i')
    .replaceAll('ğ', 'g')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ö', 'o')
    .replaceAll('ç', 'c')
    .trim();
}

function slugifyTR(s: string) {
  return normalizeTR(s)
    .replaceAll('/', ' ')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

function DistrictAutocomplete({
  options,
  value,
  onChange,
}: {
  options: DistrictOption[];
  value: DistrictOption | null;
  onChange: (v: DistrictOption | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value?.label ?? '');

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    setText(value?.label ?? '');
  }, [value?.label]);

  const filtered = useMemo(() => {
    const q = normalizeTR(text);
    if (!q) return options.slice(0, 10);

    const scored = options
      .map((d) => {
        const n = normalizeTR(d.label);
        let score = 0;
        if (n.startsWith(q)) score += 5;
        if (n.includes(q)) score += 2;
        const parts = n.split(/[\/\s]+/);
        if (parts.some((p) => p.startsWith(q))) score += 3;
        return { d, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.d.label.localeCompare(b.d.label))
      .map((x) => x.d);

    return scored.slice(0, 10);
  }, [text, options]);

  return (
    <div ref={ref} className="relative w-full max-w-sm">
      <div className="flex items-center rounded-lg border border-gray-300 bg-white shadow-sm focus-within:ring-2 focus-within:ring-orange-400">
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onChange(null);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="İl / İlçe yaz…"
          className="w-full px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none rounded-lg"
        />
        {text && (
          <button
            type="button"
            onClick={() => {
              setText('');
              onChange(null);
              setOpen(true);
            }}
            className="px-3 text-gray-400 hover:text-gray-600"
            aria-label="Temizle"
            title="Temizle"
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500">Sonuç bulunamadı</div>
          ) : (
            <ul className="max-h-64 overflow-auto">
              {filtered.map((opt) => (
                <li key={opt.db_id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setText(opt.label);
                      setOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-2 text-xs text-gray-500 text-center">
        Örn: “Tarsus”, “Mersin”, “Mezitli”
      </div>
    </div>
  );
}

/**
 * Market rafı + fiyat etiketi arka planı (senin seçtiğin stil)
 */
function ShelfBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#F4F5F7]" />

      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.25) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, rgba(17,24,39,0.10) 1px, transparent 1px)',
          backgroundSize: '100% 120px',
        }}
      />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.00)_62%)]" />

      <PriceTag x="8%" y="22%" r={-10} />
      <PriceTag x="82%" y="18%" r={12} />
      <PriceTag x="14%" y="78%" r={8} small />
      <PriceTag x="78%" y="82%" r={-14} small />
      <PriceTag x="48%" y="10%" r={6} tiny />
    </div>
  );
}

function PriceTag({
  x,
  y,
  r,
  small,
  tiny,
}: {
  x: string;
  y: string;
  r: number;
  small?: boolean;
  tiny?: boolean;
}) {
  const size = tiny ? 70 : small ? 110 : 150;
  const opacity = tiny ? 0.10 : small ? 0.12 : 0.14;

  return (
    <div
      className="absolute hidden md:block"
      style={{
        left: x,
        top: y,
        width: size,
        height: size,
        transform: `rotate(${r}deg)`,
        opacity,
      }}
    >
      <svg viewBox="0 0 200 200" fill="none">
        <path
          d="M110 28l62 62-78 78-62-62 78-78Z"
          stroke="rgba(17,24,39,0.75)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <circle cx="126" cy="72" r="7" stroke="rgba(17,24,39,0.75)" strokeWidth="3.2" />
        <path
          d="M76 124l56-56"
          stroke="rgba(255,138,0,0.85)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();

  const [districts, setDistricts] = useState<DistrictOption[]>([]);
  const [district, setDistrict] = useState<DistrictOption | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loadingDistricts, setLoadingDistricts] = useState(true);

  // 1) İlçeleri Supabase'ten çek
  useEffect(() => {
    (async () => {
      setLoadingDistricts(true);

      const { data, error } = await supabase
        .from('districts')
        .select('id, city, district')
        .order('city', { ascending: true })
        .order('district', { ascending: true });

      if (error) {
        console.error(error);
        setError('İlçe listesi alınamadı');
        setLoadingDistricts(false);
        return;
      }

      const mapped: DistrictOption[] =
        (data ?? []).map((d: any) => {
          const label = `${d.city} / ${d.district}`;
          return {
            id: slugifyTR(label),
            db_id: d.id, // ✅ UUID
            label,
          };
        });

      setDistricts(mapped);
      setLoadingDistricts(false);

      // 2) Son seçilen ilçeyi (UUID) localStorage'dan geri yükle
      const saved = localStorage.getItem('last_district_db_id');
      if (saved) {
        const found = mapped.find((x) => x.db_id === saved);
        if (found) setDistrict(found);
      }
    })();
  }, []);

  // 3) Seçimi hatırla (UUID ile)
  useEffect(() => {
    if (district?.db_id) localStorage.setItem('last_district_db_id', district.db_id);
  }, [district?.db_id]);

  // 4) Ara butonu: artık UUID gönderiyoruz ✅
  const handleSearch = () => {
    if (!district) {
      setError('Lütfen ilçe seçin');
      return;
    }
    if (!query.trim()) {
      setError('Ürün veya marka yazın');
      return;
    }
    setError('');

    router.push(
      `/search?district=${district.db_id}&q=${encodeURIComponent(query.trim())}`
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <ShelfBackground />

      <header className="bg-gradient-to-b from-[#FAFBFC] to-[#ECEFF1] border-b border-black/5">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-black/5 flex items-center justify-center font-bold text-gray-900">
              ₺
            </div>
            <div className="leading-tight">
              <div className="font-semibold text-gray-900">PriceyMarket</div>
              <div className="text-xs text-gray-600">İlçende en uygun fiyat</div>
            </div>
          </div>

          <a 
              href="/esnaf" 
              className="rounded-lg bg-black/5 px-4 py-2 text-sm text-gray-900 hover:bg-black/10">
            Esnaf Girişi
          </a>
        </div>
      </header>

      <main className="flex items-center justify-center min-h-[calc(100vh-72px)] px-6">
        <div className="w-full max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-gray-900">
            Aradığını <span className="text-orange-500">en ucuza</span> bul
          </h1>
          <p className="mt-3 text-gray-600">
            İlçeni seç, ürün veya marka ara, marketlerdeki fiyatları karşılaştır.
          </p>

          <div className="mt-8 rounded-2xl bg-white/95 backdrop-blur shadow-md border border-gray-200 p-5">
            <div className="mb-4 flex justify-center">
              {loadingDistricts ? (
                <div className="text-sm text-gray-500 py-3">İlçeler yükleniyor…</div>
              ) : (
                <DistrictAutocomplete
                  options={districts}
                  value={district}
                  onChange={(v) => {
                    setDistrict(v);
                    setError('');
                  }}
                />
              )}
            </div>

            {/* INPUT – TEK BAŞINA */}
            <div>
              <input
                type="text"
                placeholder="Ürün veya marka ara…"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-4 text-base
                          text-gray-900 placeholder:text-gray-400
                          focus:outline-none focus:ring-2 focus:ring-orange-400"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            {/* ARA BUTONU – AYRI BLOK */}
            <div className="mt-6">
              <button
                onClick={handleSearch}
                disabled={!district || loadingDistricts}
                className={`w-full rounded-lg py-4 text-base font-semibold text-white transition ${
                  !district || loadingDistricts
                    ? 'bg-orange-200 cursor-not-allowed'
                    : 'bg-orange-500 hover:bg-orange-600'
                }`}
                title={!district ? 'Önce ilçe seçin' : 'Ara'}
              >
                Ara
              </button>
            </div>

            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
          </div>
        </div>
      </main>
    </div>
  );
}
