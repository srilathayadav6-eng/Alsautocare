import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Wrench, LogOut, LayoutDashboard, PlusCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex flex-col pb-[72px] md:pb-0">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between h-14 sm:h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="p-1.5 sm:p-2 bg-[var(--color-primary)] rounded-lg shadow-sm">
                <Wrench className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-lg sm:text-xl font-extrabold bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-500 bg-clip-text text-transparent">
                AL's Auto Care
              </span>
            </Link>
            <div className="flex items-center">
              <button onClick={handleLogout} className="btn-ghost text-xs sm:text-sm">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-[var(--color-border)] md:hidden safe-area-bottom">
        <div className="flex justify-around py-2">
          <Link
            to="/"
            className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-colors text-xs font-medium
              ${isActive('/') ? 'text-[var(--color-primary)]' : 'text-[var(--color-muted-foreground)]'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </Link>
          <Link
            to="/vehicle/new"
            className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-colors text-xs font-medium
              ${isActive('/vehicle/new') ? 'text-[var(--color-primary)]' : 'text-[var(--color-muted-foreground)]'}`}
          >
            <PlusCircle className="w-5 h-5" />
            Add Vehicle
          </Link>
        </div>
      </nav>
    </div>
  );
}
