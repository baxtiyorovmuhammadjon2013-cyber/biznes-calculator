'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import Modal from '@/components/Modal';
import { authApi, StaffMember } from '@/lib/api';

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');

  const load = () => authApi.staff().then(setStaff).catch(console.error);
  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await authApi.createStaff(form);
      setShowForm(false);
      setForm({ fullName: '', email: '', password: '' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Xodimni o\'chirishni tasdiqlaysizmi?')) return;
    await authApi.deleteStaff(id);
    load();
  }

  return (
    <AppLayout title="Xodimlar (Sotuvchilar)">
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-6">
        <p className="text-sm text-blue-800">
          <strong>💡 Maslahat:</strong> Sotuvchi hisobini yarating. Ular faqat sotuv (chiqim) qila oladi va tannarx/foyda ko&apos;ra olmaydi.
        </p>
      </div>

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowForm(true)} className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700">
          + Sotuvchi qo&apos;shish
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((s) => (
          <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-lg">🧑‍💼</div>
              <div>
                <p className="font-semibold text-slate-900">{s.fullName}</p>
                <p className="text-xs text-slate-500">{s.email}</p>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">Sotuvchi</span>
              <button onClick={() => handleDelete(s.id)} className="text-red-500 text-xs hover:underline">O&apos;chirish</button>
            </div>
          </div>
        ))}
        {staff.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400">
            <span className="text-4xl block mb-2">🧑‍💼</span>
            Hali xodimlar yo&apos;q
          </div>
        )}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Yangi sotuvchi">
        <form onSubmit={handleCreate} className="space-y-4">
          <input placeholder="To'liq ism" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl" required />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl" required />
          <input type="password" placeholder="Parol (min. 6)" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2.5 border rounded-xl" required />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-medium">Yaratish</button>
        </form>
      </Modal>
    </AppLayout>
  );
}
