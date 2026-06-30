'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import ProtectedLayout from './ProtectedLayout';

export default function AppLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ProtectedLayout>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <div className="flex-1 lg:ml-72 flex flex-col min-h-screen">
          {/* Top bar */}
          <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 py-4 flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 transition text-lg"
            >
              ☰
            </button>
            {title && <h1 className="text-xl font-bold text-slate-900">{title}</h1>}
          </header>

          <main className="flex-1 p-4 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedLayout>
  );
}
