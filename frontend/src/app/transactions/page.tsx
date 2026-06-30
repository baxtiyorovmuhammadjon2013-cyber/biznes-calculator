'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import BarcodeScanner from '@/components/BarcodeScanner';
import { productsApi, transactionsApi, customersApi, Product, Customer, TransactionItem, formatMoney } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function TransactionsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [history, setHistory] = useState<TransactionItem[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  const [form, setForm] = useState({
    productId: '',
    type: (user?.role === 'CASHIER' ? 'CHIQIM' : 'KIRIM') as 'KIRIM' | 'CHIQIM',
    quantity: 1,
    paymentStatus: 'PAID' as 'PAID' | 'DEBT',
    customerId: '',
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'new' | 'history'>('new');

  useEffect(() => {
    productsApi.list().then(setProducts);
    transactionsApi.list().then(setHistory);
    if (user?.role === 'ADMIN') customersApi.list().then(setCustomers);
  }, [user]);

  async function handleScan(code: string) {
    setShowScanner(false);
    try {
      const product = await productsApi.getByBarcode(code);
      setSelectedProduct(product);
      setForm((f) => ({ ...f, productId: product._id, type: 'CHIQIM' }));
    } catch {
      setError('Mahsulot topilmadi. Avval mahsulotlar bo\'limida qo\'shing.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await transactionsApi.create({
        productId: form.productId,
        type: form.type,
        quantity: form.quantity,
        paymentStatus: form.paymentStatus,
        customerId: form.customerId || undefined,
      });
      setMessage(`${form.type === 'KIRIM' ? 'Kirim' : 'Sotuv'} muvaffaqiyatli!`);
      setSelectedProduct(null);
      setForm((f) => ({ ...f, productId: '', quantity: 1 }));
      productsApi.list().then(setProducts);
      transactionsApi.list().then(setHistory);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik');
    }
  }

  return (
    <AppLayout title="Kirim / Chiqim">
      <div className="flex gap-2 mb-6">
        {(['new', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === t ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t === 'new' ? 'Yangi tranzaksiya' : 'Tarix'}
          </button>
        ))}
      </div>

      {tab === 'new' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <button
              onClick={() => setShowScanner(true)}
              className="w-full mb-4 px-4 py-4 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-2xl hover:from-slate-700 transition flex items-center justify-center gap-3 text-lg font-medium shadow-lg"
            >
              📷 Shtrix-kod skaner
            </button>

            {selectedProduct && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-4 animate-fade-in">
                <p className="font-bold text-emerald-900 text-lg">{selectedProduct.name}</p>
                <p className="text-sm text-emerald-600 font-mono mt-1">{selectedProduct.skuCode}</p>
                <p className="text-emerald-700 mt-2">Qoldiq: <strong>{selectedProduct.quantity}</strong> dona</p>
                <p className="text-emerald-700">Narx: <strong>{formatMoney(selectedProduct.sellingPrice)}</strong></p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
              {!selectedProduct && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Mahsulot</label>
                  <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" required>
                    <option value="">Tanlang...</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>{p.name} ({p.skuCode}) — {p.quantity} dona</option>
                    ))}
                  </select>
                </div>
              )}

              {user?.role === 'ADMIN' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Turi</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['KIRIM', 'CHIQIM'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm({ ...form, type: t })}
                        className={`py-2.5 rounded-xl text-sm font-medium transition ${
                          form.type === t
                            ? t === 'KIRIM' ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {t === 'KIRIM' ? '📥 Kirim' : '📤 Sotuv'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Miqdor</label>
                <input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-lg font-semibold" required />
              </div>

              {form.type === 'CHIQIM' && user?.role === 'ADMIN' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">To&apos;lov</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['PAID', 'DEBT'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setForm({ ...form, paymentStatus: s })}
                          className={`py-2.5 rounded-xl text-sm font-medium transition ${
                            form.paymentStatus === s ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {s === 'PAID' ? '💵 Naqd' : '📝 Nasiya'}
                        </button>
                      ))}
                    </div>
                  </div>
                  {form.paymentStatus === 'DEBT' && (
                    <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl" required>
                      <option value="">Mijoz tanlang...</option>
                      {customers.map((c) => (
                        <option key={c._id} value={c._id}>{c.name} — qarz: {formatMoney(c.totalDebt)}</option>
                      ))}
                    </select>
                  )}
                </>
              )}

              {error && <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>}
              {message && <div className="bg-emerald-50 text-emerald-700 text-sm px-4 py-3 rounded-xl">{message}</div>}

              <button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:from-emerald-700 transition shadow-lg shadow-emerald-200">
                {form.type === 'KIRIM' ? '📥 Kirim qilish' : '📤 Sotish'}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">So&apos;nggi tranzaksiyalar</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {history.slice(0, 10).map((t) => (
                <div key={t._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="font-medium text-sm">{t.product?.name}</p>
                    <p className="text-xs text-slate-500">{new Date(t.createdAt).toLocaleString('uz-UZ')}</p>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${t.type === 'KIRIM' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {t.type} ×{t.quantity}
                  </span>
                </div>
              ))}
              {history.length === 0 && <p className="text-slate-400 text-sm text-center py-8">Tranzaksiyalar yo&apos;q</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold text-slate-600">Sana</th>
                <th className="text-left p-4 font-semibold text-slate-600">Mahsulot</th>
                <th className="text-center p-4 font-semibold text-slate-600">Turi</th>
                <th className="text-right p-4 font-semibold text-slate-600">Miqdor</th>
                <th className="text-right p-4 font-semibold text-slate-600">Summa</th>
              </tr>
            </thead>
            <tbody>
              {history.map((t) => (
                <tr key={t._id} className="border-b hover:bg-slate-50">
                  <td className="p-4 text-slate-500">{new Date(t.createdAt).toLocaleString('uz-UZ')}</td>
                  <td className="p-4 font-medium">{t.product?.name}</td>
                  <td className="p-4 text-center">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${t.type === 'KIRIM' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>{t.type}</span>
                  </td>
                  <td className="p-4 text-right">{t.quantity}</td>
                  <td className="p-4 text-right font-medium">{formatMoney(t.quantity * t.pricePerItem)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showScanner && <BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />}
    </AppLayout>
  );
}
