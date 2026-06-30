'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import Modal from '@/components/Modal';
import { customersApi, formatMoney, Customer } from '@/lib/api';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [form, setForm] = useState({ name: '', phone: '' });

  const load = () => customersApi.list().then(setCustomers);
  useEffect(() => { load(); }, []);

  const totalDebt = customers.reduce((s, c) => s + c.totalDebt, 0);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await customersApi.create(form);
    setShowForm(false);
    setForm({ name: '', phone: '' });
    load();
  }

  async function handlePayDebt(id: string) {
    await customersApi.payDebt(id, payAmount);
    setPayingId(null);
    setPayAmount(0);
    load();
  }

  return (
    <AppLayout title="Mijozlar (Nasiya)">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border p-5 shadow-sm">
          <p className="text-sm text-slate-500">Jami mijozlar</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{customers.length}</p>
        </div>
        <div className="bg-white rounded-2xl border p-5 shadow-sm">
          <p className="text-sm text-slate-500">Qarzdor mijozlar</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{customers.filter((c) => c.totalDebt > 0).length}</p>
        </div>
        <div className="bg-white rounded-2xl border p-5 shadow-sm">
          <p className="text-sm text-slate-500">Jami qarz</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{formatMoney(totalDebt)}</p>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowForm(true)} className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition">
          + Yangi mijoz
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-4 font-semibold text-slate-600">Ism</th>
              <th className="text-left p-4 font-semibold text-slate-600">Telefon</th>
              <th className="text-right p-4 font-semibold text-slate-600">Qarz</th>
              <th className="text-center p-4 font-semibold text-slate-600">Amal</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b hover:bg-slate-50 transition">
                <td className="p-4 font-medium">{c.name}</td>
                <td className="p-4 text-slate-500">{c.phone}</td>
                <td className="p-4 text-right">
                  <span className={`font-bold ${c.totalDebt > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {formatMoney(c.totalDebt)}
                  </span>
                </td>
                <td className="p-4 text-center">
                  {c.totalDebt > 0 && (
                    <button onClick={() => { setPayingId(c._id); setPayAmount(c.totalDebt); }} className="text-emerald-600 hover:underline text-sm font-medium">
                      To&apos;lov qilish
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan={4} className="p-12 text-center text-slate-400">Mijozlar yo&apos;q</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Yangi mijoz">
        <form onSubmit={handleCreate} className="space-y-4">
          <input placeholder="Ism" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl" required />
          <input placeholder="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl" required />
          <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-medium">Saqlash</button>
        </form>
      </Modal>

      <Modal open={!!payingId} onClose={() => setPayingId(null)} title="Qarz to'lash">
        <div className="space-y-4">
          <input type="number" placeholder="Summa" value={payAmount} onChange={(e) => setPayAmount(+e.target.value)} className="w-full px-4 py-2.5 border rounded-xl text-lg font-semibold" />
          <button onClick={() => payingId && handlePayDebt(payingId)} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-medium">
            To&apos;lash
          </button>
        </div>
      </Modal>
    </AppLayout>
  );
}
