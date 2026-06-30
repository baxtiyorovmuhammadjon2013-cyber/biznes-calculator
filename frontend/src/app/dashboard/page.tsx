'use client';

import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import StatCard from '@/components/StatCard';
import { dashboardApi, formatMoney } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { DashboardStats } from '@/lib/api';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats().then(setStats).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Dashboard">
      {stats && stats.lowStockProducts.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-2xl p-5 mb-6 animate-fade-in">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <h3 className="font-bold text-red-800">
                Tugayotgan mahsulotlar — {stats.lowStockProducts.length} ta
              </h3>
              <p className="text-sm text-red-600 mt-1">Zaxirani to&apos;ldirish kerak!</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {stats.lowStockProducts.map((p) => (
                  <span key={p.id} className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-full font-medium">
                    {p.name}: {p.quantity} dona
                  </span>
                ))}
              </div>
            </div>
            <Link href="/products" className="text-sm text-red-700 font-medium hover:underline whitespace-nowrap">
              Ko&apos;rish →
            </Link>
          </div>
        </div>
      )}

      <div className={`grid grid-cols-1 ${user?.role === 'ADMIN' ? 'md:grid-cols-3' : 'md:grid-cols-1 max-w-sm'} gap-5 mb-8`}>
        {user?.role === 'ADMIN' && (
          <StatCard
            title="Ombordagi tovarlar qiymati"
            value={stats ? formatMoney(stats.totalInventoryValue || 0) : '...'}
            icon="🏭"
            color="violet"
            loading={loading}
          />
        )}
        <StatCard
          title="Bugungi jami savdo"
          value={stats ? formatMoney(stats.todayRevenue) : '...'}
          icon="💰"
          color="emerald"
          loading={loading}
        />
        {user?.role === 'ADMIN' && (
          <StatCard
            title="Bugungi sof foyda"
            value={stats ? formatMoney(stats.todayNetProfit || 0) : '...'}
            icon="📈"
            color="blue"
            loading={loading}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">Tezkor amallar</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/transactions" className="p-4 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-center transition group">
              <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">🔄</span>
              <span className="text-sm font-medium text-emerald-800">Sotish / Kirim</span>
            </Link>
            <Link href="/products" className="p-4 bg-blue-50 hover:bg-blue-100 rounded-xl text-center transition group">
              <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">📦</span>
              <span className="text-sm font-medium text-blue-800">Mahsulotlar</span>
            </Link>
            {user?.role === 'ADMIN' && (
              <>
                <Link href="/analytics" className="p-4 bg-violet-50 hover:bg-violet-100 rounded-xl text-center transition group">
                  <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">📊</span>
                  <span className="text-sm font-medium text-violet-800">Analitika</span>
                </Link>
                <Link href="/customers" className="p-4 bg-amber-50 hover:bg-amber-100 rounded-xl text-center transition group">
                  <span className="text-2xl block mb-1 group-hover:scale-110 transition-transform">👥</span>
                  <span className="text-sm font-medium text-amber-800">Nasiya</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">Umumiy ko&apos;rsatkichlar</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-600">Jami mahsulotlar</span>
              <span className="font-bold text-slate-900">{stats?.totalProducts ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-600">Tugayotgan mahsulotlar</span>
              <span className={`font-bold ${stats?.lowStockProducts.length ? 'text-red-600' : 'text-emerald-600'}`}>
                {stats?.lowStockProducts.length ?? '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
