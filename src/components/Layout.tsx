import { NavLink, Outlet } from 'react-router-dom';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-700 text-sm font-bold text-white">
              SKD
            </span>
            <span className="font-semibold text-slate-900">Tryout CPNS</span>
          </NavLink>
          <nav className="flex gap-1">
            <NavLink to="/" end className={linkClass}>
              Beranda
            </NavLink>
            <NavLink to="/riwayat" className={linkClass}>
              Riwayat
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        Media latihan mandiri. Tidak berafiliasi dengan BKN maupun KemenPANRB.
      </footer>
    </div>
  );
}
