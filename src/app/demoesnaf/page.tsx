'use client';

import { useMemo, useState } from 'react';

type DemoBusiness = {
  id: string;
  title: string;
  address: string;
  district: string;
};

type DemoProduct = {
  id: string;
  name: string;
  brand?: string;
  unit?: string;
  image?: string; // istersen sonra ekle
};

type SelectedRow = {
  productId: string;
  name: string;
  price: string;
};

const DEMO_BUSINESSES: DemoBusiness[] = [
  {
    id: 'demo-1',
    title: 'Örnek Market (Demo)',
    address: 'Tarsus Merkez Mah. Örnek Sk. No: 12',
    district: 'Mersin / Tarsus',
  },
  {
    id: 'demo-2',
    title: 'Örnek Bakkal (Demo)',
    address: 'Akdeniz Mah. Demo Cd. No: 5',
    district: 'Mersin / Akdeniz',
  },
];

const DEMO_PRODUCTS: DemoProduct[] = [
  { id: 'p1', name: 'Süt 1 L', brand: 'Pınar', unit: '1 L' },
  { id: 'p2', name: 'Süt 1 L', brand: 'İçim', unit: '1 L' },
  { id: 'p3', name: 'Yoğurt', brand: 'Sütaş', unit: '1.5 kg' },
  { id: 'p4', name: 'Yumurta', brand: 'Köy', unit: '15’li' },
  { id: 'p5', name: 'Ekmek', brand: 'Fırın', unit: '1 adet' },
  { id: 'p6', name: 'Pirinç', brand: 'Osmancık', unit: '1 kg' },
  { id: 'p7', name: 'Çay', brand: 'Çaykur', unit: '500 g' },
];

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

export default function EsnafDemoPage() {
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('');
  const selectedBusiness = useMemo(
    () => DEMO_BUSINESSES.find((b) => b.id === selectedBusinessId) || null,
    [selectedBusinessId]
  );

  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<SelectedRow[]>([
    { productId: 'p1', name: 'Pınar Süt 1 L', price: '39.90' },
    { productId: 'p7', name: 'Çaykur Çay 500 g', price: '129.00' },
  ]);

  const [toast, setToast] = useState<string>('');

  const filtered = useMemo(() => {
    const q = normalizeTR(query);
    if (!q) return [];
    return DEMO_PRODUCTS.filter((p) => {
      const label = normalizeTR(`${p.brand ?? ''} ${p.name} ${p.unit ?? ''}`);
      const already = rows.some((r) => r.productId === p.id);
      return !already && label.includes(q);
    }).slice(0, 10);
  }, [query, rows]);

  const addProduct = (p: DemoProduct) => {
    const name = `${p.brand ? p.brand + ' ' : ''}${p.name}${p.unit ? ' ' + p.unit : ''}`;
    setRows((prev) => [...prev, { productId: p.id, name, price: '' }]);
    setQuery('');
  };

  const removeRow = (productId: string) => {
    setRows((prev) => prev.filter((r) => r.productId !== productId));
  };

  const updatePrice = (productId: string, price: string) => {
    setRows((prev) =>
      prev.map((r) => (r.productId === productId ? { ...r, price } : r))
    );
  };

  const saveAll = () => {
    // Demo olduğu için sadece "kaydedildi" bildirimi
    setToast('Kaydedildi (demo)');
    setTimeout(() => setToast(''), 1800);
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      {/* TOPBAR */}
      <header className="bg-gradient-to-b from-[#FAFBFC] to-[#ECEFF1] border-b border-black/5">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-black/5 flex items-center justify-center font-bold text-gray-900">
              ₺
            </div>
            <div className="leading-tight">
              <div className="font-semibold text-gray-900">Esnaf Paneli (Demo)</div>
              <div className="text-xs text-gray-600">
                Video için örnek ekran — gerçek veriye bağlı değil
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-sm text-gray-700 hover:text-gray-900 hover:underline"
            >
              ← Ana menüye dön
            </a>
            <a
              href="/esnaf"
              className="rounded-lg bg-black/5 px-4 py-2 text-sm text-gray-900 hover:bg-black/10"
              title="Gerçek esnaf sayfası"
            >
              Gerçek Esnaf
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {/* DEMO BİLGİ KUTUSU */}
        <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <div className="text-sm text-orange-900 font-semibold mb-1">
            Demo Mode
          </div>
          <div className="text-sm text-orange-800">
            Bu sayfa yalnızca demo video içindir. “Kaydet” butonu gerçek veritabanına yazmaz.
            Google onayı gelene kadar akışı göstermek için kullanabilirsin.
          </div>
        </div>

        {/* İŞLETME SEÇ */}
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">İşletme Seç</h1>
              <p className="text-sm text-gray-600 mt-1">
                (Demo) Hesabına bağlı işletmeler listeleniyor gibi düşün.
              </p>
            </div>

            <select
              value={selectedBusinessId}
              onChange={(e) => setSelectedBusinessId(e.target.value)}
              className="w-full sm:w-96 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">İşletme seç…</option>
              {DEMO_BUSINESSES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.district}
                </option>
              ))}
            </select>
          </div>

          {selectedBusiness && (
            <div className="mt-4 rounded-xl bg-gray-50 border border-gray-200 p-4">
              <div className="font-medium text-gray-900">{selectedBusiness.title}</div>
              <div className="text-sm text-gray-600 mt-1">{selectedBusiness.address}</div>
              <div className="text-xs text-gray-500 mt-1">{selectedBusiness.district}</div>
            </div>
          )}
        </div>

        {/* PANEL */}
        <div className="mt-6 rounded-2xl bg-white border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Ürün ve Fiyat Yönetimi</h2>
              <p className="text-sm text-gray-600 mt-1">
                Arama ile ürün ekle, fiyat gir, toplu kaydet.
              </p>
            </div>

            {/* KAYDET BUTONU HEP GÖRÜNÜR */}
            <button
              onClick={saveAll}
              disabled={!selectedBusiness}
              className={`rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition ${
                selectedBusiness ? 'bg-orange-500 hover:bg-orange-600' : 'bg-orange-200 cursor-not-allowed'
              }`}
              title={!selectedBusiness ? 'Önce işletme seç' : 'Kaydet'}
            >
              Tümünü Kaydet
            </button>
          </div>

          {/* ÜRÜN EKLE */}
          <div className="mt-5">
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Ürün Ekle
            </label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ürün veya marka ara… (örn: süt, pınar, çay)"
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm
                         focus:outline-none focus:ring-2 focus:ring-orange-400"
              disabled={!selectedBusiness}
            />

            {selectedBusiness && filtered.length > 0 && (
              <div className="mt-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
                {filtered.map((p) => {
                  const label = `${p.brand ? p.brand + ' ' : ''}${p.name}${p.unit ? ' ' + p.unit : ''}`;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addProduct(p)}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50"
                    >
                      ➕ {label}
                    </button>
                  );
                })}
              </div>
            )}

            {selectedBusiness && query.trim() && filtered.length === 0 && (
              <div className="mt-2 text-xs text-gray-500">Sonuç bulunamadı</div>
            )}
          </div>

          {/* SEÇİLİ ÜRÜNLER */}
          <div className="mt-6">
            <div className="text-sm font-medium text-gray-800 mb-2">Ekli Ürünler</div>

            {rows.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-600">
                Henüz ürün eklenmedi.
              </div>
            ) : (
              <div className="space-y-3">
                {rows.map((r) => (
                  <div
                    key={r.productId}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{r.name}</div>
                      <div className="text-xs text-gray-500">
                        (Demo) Ürün ID: {r.productId}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">₺</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="Fiyat"
                        value={r.price}
                        onChange={(e) => updatePrice(r.productId, e.target.value)}
                        className="w-28 rounded-md border border-gray-300 px-3 py-2 text-sm
                                   focus:outline-none focus:ring-2 focus:ring-orange-400"
                        disabled={!selectedBusiness}
                      />
                    </div>

                    <button
                      onClick={() => removeRow(r.productId)}
                      className="text-gray-400 hover:text-red-500 px-2"
                      title="Kaldır"
                      disabled={!selectedBusiness}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {toast && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
              {toast}
            </div>
          )}

          {!selectedBusiness && (
            <div className="mt-5 text-xs text-gray-500">
              Ürün eklemek ve kaydetmek için önce işletme seç.
            </div>
          )}
        </div>

        {/* Videoda göstermek için küçük not */}
        <div className="mt-6 text-xs text-gray-500">
          Video ipucu: “Only the authenticated user’s own businesses” ve “No access to other businesses”
          ifadelerini ekran üstüne yazı olarak ekleyebilirsin (mikrofonsuz).
        </div>
      </main>
    </div>
  );
}
