'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { dashboardApi, MonthlyData } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AnalyticsPage() {
  const [data, setData] = useState<MonthlyData[]>([]);
  const [months, setMonths] = useState(6);
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');

  useEffect(() => {
    dashboardApi.analytics(months).then(setData).catch(console.error);
  }, [months]);

  const formatted = data.map((d) => ({
    ...d,
    label: d.month.replace('-', '/'),
  }));

  return (
    <AppLayout title="Analitika">
      <div className="flex flex-wrap gap-3 mb-6">
        {[3, 6, 12].map((m) => (
          <button
            key={m}
            onClick={() => setMonths(m)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              months === m ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {m} oy
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          {(['bar', 'line'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setChartType(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                chartType === t ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {t === 'bar' ? '📊 Ustun' : '📈 Chiziq'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
        <h2 className="font-semibold text-slate-800 mb-1">Oylik kirim va chiqim</h2>
        <p className="text-sm text-slate-500 mb-6">Mahsulotlar miqdori bo&apos;yicha</p>
        <ResponsiveContainer width="100%" height={420}>
          {chartType === 'bar' ? (
            <BarChart data={formatted}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Legend />
              <Bar dataKey="kirim" name="Kirim" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="chiqim" name="Chiqim (sotuv)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={formatted}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Legend />
              <Line type="monotone" dataKey="kirim" name="Kirim" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
              <Line type="monotone" dataKey="chiqim" name="Chiqim" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formatted.map((d) => (
          <div key={d.month} className="bg-white rounded-xl border border-slate-200 p-4 flex justify-between items-center">
            <span className="font-medium text-slate-700">{d.label}</span>
            <div className="flex gap-4 text-sm">
              <span className="text-emerald-600">↑ {d.kirim}</span>
              <span className="text-blue-600">↓ {d.chiqim}</span>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
