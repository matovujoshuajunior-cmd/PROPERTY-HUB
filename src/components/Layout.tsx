import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Chatbot from './Chatbot';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${isActive ? 'text-indigo-700 bg-indigo-50' : 'text-slate-600 hover:text-indigo-700 hover:bg-slate-50'}`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white/90 border-b border-slate-200 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <span className="text-2xl font-bold text-slate-800">🏠 Property<span className="text-indigo-600">Hub</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/broker" className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition">
              <i className="fas fa-user-tie mr-2"></i>Broker Portal
            </Link>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 pb-2 hidden md:flex gap-1">
          <NavLink to="/" className={linkClass} end>Home</NavLink>
          <NavLink to="/properties" className={linkClass}>Properties</NavLink>
          <NavLink to="/guides" className={linkClass}>Guides</NavLink>
        </nav>
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="bg-slate-900 text-slate-300 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h4 className="text-white font-bold text-lg mb-3">🏠 Property Hub Uganda</h4>
            <p className="text-slate-400">Connecting property seekers with verified brokers across Uganda. Find cheap houses for rent in Kampala, apartments in Naalya, guesthouses in Entebbe, and titled land for sale in Wakiso.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Featured Guides</h4>
            <ul className="space-y-1 text-slate-400">
              <li><a href="/guides/single-rooms-near-makerere/" className="hover:text-indigo-300">Single rooms near Makerere</a></li>
              <li><a href="/guides/hostels-near-mulago/" className="hover:text-indigo-300">Hostels near Mulago Hospital</a></li>
              <li><a href="/guides/cheap-rooms-kikoni/" className="hover:text-indigo-300">Cheap rooms in Kikoni</a></li>
              <li><a href="/guides/apartments-naalya/" className="hover:text-indigo-300">Apartments in Naalya</a></li>
              <li><a href="/guides/rentals-bukoto/" className="hover:text-indigo-300">Houses in Bukoto</a></li>
              <li><a href="/guides/" className="hover:text-indigo-300 font-semibold">View all guides →</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Areas We Cover</h4>
            <p className="text-slate-400">Kampala · Wakiso · Entebbe · Mukono · Kira · Naalya · Ntinda · Kololo · Naguru · Muyenga · Bukoto · Jinja</p>
          </div>
        </div>
        <div className="border-t border-slate-800 text-center py-4 text-xs text-slate-500">
          © {new Date().getFullYear()} Property Hub Uganda · All rights reserved.
        </div>
      </footer>

      {/* AI Chatbot */}
      <Chatbot />
    </div>
  );
}
