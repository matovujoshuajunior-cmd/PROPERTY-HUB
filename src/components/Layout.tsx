import { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white/90 border-b border-slate-200 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <span className="text-2xl font-bold text-slate-800">
              🏠 Property<span className="text-indigo-600">Hub</span>
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/guides" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:inline">
              Guides
            </Link>
            <Link to="/about" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:inline">
              About
            </Link>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700"
                >
                  <i className="fas fa-gauge mr-1.5" /> Dashboard
                </Link>
                <button
                  onClick={handleSignOut}
                  className="text-sm text-slate-500 hover:text-red-600"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700"
              >
                <i className="fas fa-user-tie mr-1.5" /> Broker Portal
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-slate-900 text-slate-300 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h4 className="text-white font-bold text-lg mb-3">🏠 Property Hub Uganda</h4>
            <p className="text-slate-400">
              Connecting property seekers with verified brokers across Uganda. Find cheap houses for rent
              in Kampala, apartments in Naalya, guesthouses in Entebbe, and titled land for sale in Wakiso.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Guides</h4>
            <ul className="space-y-1 text-slate-400">
              <li><Link to="/guides/single-rooms-near-makerere" className="hover:text-indigo-300">Single rooms near Makerere</Link></li>
              <li><Link to="/guides/hostels-near-mulago" className="hover:text-indigo-300">Hostels near Mulago Hospital</Link></li>
              <li><Link to="/guides/cheap-rooms-kikoni" className="hover:text-indigo-300">Cheap rooms in Kikoni</Link></li>
              <li><Link to="/guides/rooms-wandegeya" className="hover:text-indigo-300">Rooms in Wandegeya</Link></li>
              <li><Link to="/guides/student-hostels-katanga" className="hover:text-indigo-300">Student hostels in Katanga</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Areas We Cover</h4>
            <p className="text-slate-400">
              Kampala · Wakiso · Entebbe · Mukono · Kira · Naalya · Ntinda · Kololo · Naguru · Muyenga · Bukoto · Jinja
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-xs text-slate-500">
          © 2026 Property Hub Uganda ·{' '}
          <Link to="/about" className="hover:text-indigo-300">About</Link> ·{' '}
          <Link to="/contact" className="hover:text-indigo-300">Contact</Link> ·{' '}
          <Link to="/privacy" className="hover:text-indigo-300">Privacy</Link> ·{' '}
          <Link to="/terms" className="hover:text-indigo-300">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
