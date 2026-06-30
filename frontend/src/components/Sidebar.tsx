'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['ADMIN', 'CASHIER'] },
  { href: '/products', label: 'Mahsulotlar', icon: '📦', roles: ['ADMIN', 'CASHIER'] },
  { href: '/transactions', label: 'Kirim/Chiqim', icon: '🔄', roles: ['ADMIN', 'CASHIER'] },
  { href: '/analytics', label: 'Analitika', icon: '📈', roles: ['ADMIN'] },
  { href: '/customers', label: 'Mijozlar', icon: '👥', roles: ['ADMIN'] },
  { href: '/staff', label: 'Xodimlar', icon: '🧑‍💼', roles: ['ADMIN'] },
];

export default function Sidebar({ mobileOpen, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  if (!user) return null;

  function handleLogout() {
    logout();
    router.push('/login');
  }

  const content = (
    <>
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-lg font-bold">
            B
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Biznes Kalkulyator</h1>
            <p className="text-xs text-slate-400">Ombor & Moliya</p>
          </div>
        </div>
        <div className="mt-4 p-3 bg-slate-800/50 rounded-xl">
          <p className="text-sm font-medium text-white truncate">{user.fullName}</p>
          <span className="inline-block mt-1 text-xs bg-emerald-600/30 text-emerald-300 px-2 py-0.5 rounded-full">
            {user.role === 'ADMIN' ? 'Tadbirkor' : 'Sotuvchi'}
          </span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links
          .filter((l) => l.roles.includes(user.role))
          .map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                pathname === link.href
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="text-base">{link.icon}</span>
              {link.label}
            </Link>
          ))}
      </nav>

      <div className="p-4 border-t border-slate-700/50">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition"
        >
          <span>🚪</span> Chiqish
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 bg-gradient-to-b from-slate-900 to-slate-950 text-white flex-col z-50 border-r border-slate-800">
        {content}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-gradient-to-b from-slate-900 to-slate-950 text-white flex flex-col shadow-2xl animate-fade-in">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
