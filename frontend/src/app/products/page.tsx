'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import Modal from '@/components/Modal';
import BarcodeScanner from '@/components/BarcodeScanner';
import { productsApi, formatMoney, Product } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '', skuCode: '', quantity: 0, costPrice: 0, sellingPrice: 0, minStockLevel: 5,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => productsApi.list().then(setProducts).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const filtered = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.skuCode.includes(search)
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await productsApi.create(form);
      setShowForm(false);
      setForm({ name: '', skuCode: '', quantity: 0, costPrice: 0, sellingPrice: 0, minStockLevel: 5 });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await productsApi.delete(id);
    load();
  }

  function handleScan(code: string) {
    setShowScanner(false);
    setForm((f) => ({ ...f, skuCode: code }));
    setShowForm(true);
  }

  return (
    <AppLayout title="Mahsulotlar">
      <div className="flex flex-col sm:flex-row gap-3 justify-between mb-6">
        <input
          type="text"
          placeholder="Qidirish (nom yoki shtrix-kod)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-md px-4 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
        />
        {user?.role === 'ADMIN' && (
          <div className="flex gap-2">
            <button onClick={() => setShowScanner(true)} className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm hover:bg-slate-700 transition flex items-center gap-2">
              📷 Skaner
            </button>
            <button onClick={() => setShowForm(true)} className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm hover:bg-emerald-700 transition font-medium">
              + Yangi mahsulot
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-4 font-semibold text-slate-600">Mahsulot</th>
                <th className="text-left p-4 font-semibold text-slate-600">Shtrix-kod</th>
                <th className="text-right p-4 font-semibold text-slate-600">Qoldiq</th>
                {user?.role === 'ADMIN' && <th className="text-right p-4 font-semibold text-slate-600">Tannarx</th>}
                <th className="text-right p-4 font-semibold text-slate-600">Sotuv</th>
                <th className="text-center p-4 font-semibold text-slate-600">Holat</th>
                {user?.role === 'ADMIN' && <th className="text-center p-4 font-semibold text-slate-600"></th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={7} className="p-4"><div className="h-6 skeleton rounded" /></td></tr>
                ))
              ) : filtered.map((p) => (
                <tr key={p._id} className="border-b border-slate-100 hover:bg-slate-50/50 transition">
                  <td className="p-4 font-medium text-slate-900">{p.name}</td>
                  <td className="p-4 font-mono text-slate-500 text-xs">{p.skuCode}</td>
                  <td className="p-4 text-right font-semibold">{p.quantity}</td>
                  {user?.role === 'ADMIN' && <td className="p-4 text-right text-slate-600">{formatMoney(p.costPrice || 0)}</td>}
                  <td className="p-4 text-right text-emerald-700 font-medium">{formatMoney(p.sellingPrice)}</td>
                  <td className="p-4 text-center">
                    {p.isLowStock ? (
                      <span className="text-xs bg-red-100 text-red-700 px-2.5 py-1 rounded-full font-semibold">TUGAYAPTI</span>
                    ) : (
                      <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-semibold">OK</span>
                    )}
                  </td>
                  {user?.role === 'ADMIN' && (
                    <td className="p-4 text-center">
                      <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">O&apos;chirish</button>
                    </td>
                  )}
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <span className="text-4xl block mb-2">📦</span>
                    <p className="text-slate-400">Mahsulotlar yo&apos;q. Skaner orqali qo&apos;shing.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Yangi mahsulot">
        <form onSubmit={handleCreate} className="space-y-4">
          <input placeholder="Mahsulot nomi" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" required />
          <input placeholder="Shtrix-kod / Barcode" value={form.skuCode} onChange={(e) => setForm({ ...form, skuCode: e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-mono" required />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Tannarx</label>
              <input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: +e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Sotuv narxi</label>
              <input type="number" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: +e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Boshlang&apos;ich qoldiq</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Min. qoldiq</label>
              <input type="number" value={form.minStockLevel} onChange={(e) => setForm({ ...form, minStockLevel: +e.target.value })} className="w-full px-3 py-2 border rounded-xl" />
            </div>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-medium hover:bg-emerald-700 transition">Saqlash</button>
        </form>
      </Modal>

      {showScanner && <BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />}
    </AppLayout>
  );
}
