import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Chatbot from './Chatbot';
import Logo from './Logo';

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition ${isActive ? 'text-indigo-700 bg-indigo-50' : 'text-slate-600 hover:text-indigo-700 hover:bg-slate-50'}`;

  const guides = [
    ['/guides/single-rooms-near-makerere/', 'Single rooms near Makerere'],
    ['/guides/hostels-near-mulago/', 'Hostels near Mulago Hospital'],
    ['/guides/cheap-rooms-kikoni/', 'Cheap rooms in Kikoni'],
    ['/guides/apartments-naalya/', 'Apartments in Naalya'],
    ['/guides/rentals-bukoto/', 'Houses in Bukoto'],
    ['/guides/guesthouses-entebbe-airport/', 'Guesthouses near Entebbe']
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-[68px] flex items-center gap-3">
         <Link to="/" className="flex items-center gap-2 no-underline">
  <Logo className="text-slate-900 dark:text-white" />
</Link>
          <nav className="hidden md:flex items-center gap-1 ml-4">
            <NavLink to="/" className={link} end>Home</NavLink>
            <NavLink to="/properties" className={link}>Properties</NavLink>
            <a href="/guides/" className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-indigo-700 hover:bg-slate-50 transition">Guides</a>
            <a href="/brokers/" className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-indigo-700 hover:bg-slate-50 transition">For brokers</a>
          </nav>
          <div className="flex-1" />
          <button onClick={() => navigate(user ? '/dashboard' : '/broker')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition inline-flex items-center gap-2">
            <i className="fas fa-user-tie" />
            <span className="hidden sm:inline">{user ? 'Dashboard' : 'Broker Portal'}</span>
          </button>
          <button onClick={() => setMenu(m => !m)} aria-label="Menu" className="md:hidden w-10 h-10 rounded-lg border border-slate-200 text-slate-600 grid place-items-center">
            <i className={`fas ${menu ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
        </div>
        {menu && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-2 flex flex-col">
            <NavLink to="/" className={link} end>Home</NavLink>
            <NavLink to="/properties" className={link}>Properties</NavLink>
            <a href="/guides/" className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600">Guides</a>
            <a href="/brokers/" className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600">For brokers</a>
          </div>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="bg-slate-900 text-slate-300 mt-14">
        <div className="max-w-7xl mx-auto px-4 py-12 grid gap-9 md:grid-cols-3 text-sm">
          <div>
            <h4 className="text-white font-bold text-lg mb-3">🏠 Property Hub Uganda</h4>
            <p className="text-slate-400 leading-relaxed">
              Connecting property seekers with verified brokers across Uganda. Cheap houses for rent in Kampala,
              apartments in Naalya, guesthouses in Entebbe and titled land for sale in Wakiso.
            </p>
            <div className="flex gap-3 mt-5">
              <a href="https://wa.me/256706289135" aria-label="WhatsApp" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-emerald-600 grid place-items-center transition"><i className="fab fa-whatsapp" /></a>
              <a href="mailto:hello@propertyhub.dpdns.org" aria-label="Email" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-indigo-600 grid place-items-center transition"><i className="fas fa-envelope" /></a>
              <a href="tel:+256706289135" aria-label="Call" className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-indigo-600 grid place-items-center transition"><i className="fas fa-phone" /></a>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Neighbourhood guides</h4>
            <ul className="space-y-1.5 text-slate-400">
              {guides.map(([href, label]) => (
                <li key={href}><a href={href} className="hover:text-indigo-300 transition">{label}</a></li>
              ))}
              <li><a href="/guides/" className="text-indigo-300 font-semibold hover:text-indigo-200">View all guides →</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Areas we cover</h4>
            <p className="text-slate-400 leading-relaxed">Kampala · Wakiso · Entebbe · Mukono · Kira · Naalya · Ntinda · Kololo · Naguru · Muyenga · Bukoto · Kisaasi · Jinja</p>
            <h4 className="text-white font-bold mt-6 mb-3">For brokers</h4>
            <a href="/brokers/" className="text-indigo-300 font-semibold hover:text-indigo-200">List your properties free →</a>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Property Hub Uganda ·{' '}
          <a href="/about.html" className="hover:text-indigo-300">About</a> ·{' '}
          <a href="/contact.html" className="hover:text-indigo-300">Contact</a> ·{' '}
          <a href="/privacy.html" className="hover:text-indigo-300">Privacy</a> ·{' '}
          <a href="/terms.html" className="hover:text-indigo-300">Terms</a> ·{' '}
          <a href="/services/" className="hover:text-indigo-300">Services</a>
        </div>
      </footer>

      <Chatbot />
    </div>
  );
}
// Add this import at the top:


// ... inside the header, replace the old logo span with:

