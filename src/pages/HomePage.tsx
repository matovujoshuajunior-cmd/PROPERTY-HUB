import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { applySearch, fetchProperties, parseSearch, type Property } from '../lib/api';
import { supabase } from '../lib/supabase';

const AREAS = ['Kampala', 'Wakiso', 'Naalya', 'Ntinda', 'Kikoni', 'Wandegeya', 'Bukoto', 'Entebbe'];
const TYPES = [['all', 'All'], ['rental', 'Rentals'], ['property', 'For sale'], ['guesthouse', 'Guesthouses']];

const GUIDES = [
  ['/guides/single-rooms-near-makerere/', 'Single rooms near Makerere University'],
  ['/guides/hostels-near-mulago/', 'Hostels near Mulago Hospital'],
  ['/guides/cheap-rooms-kikoni/', 'Cheap rooms for rent in Kikoni'],
  ['/guides/rooms-wandegeya/', 'Rooms for rent in Wandegeya'],
  ['/guides/student-hostels-katanga/', 'Student hostels in Katanga'],
  ['/guides/apartments-naalya/', '2 bedroom apartments in Naalya'],
  ['/guides/apartments-ntinda/', 'Apartments for rent in Ntinda'],
  ['/guides/rentals-bukoto/', 'Houses and apartments in Bukoto'],
  ['/guides/bungalows-kisaasi/', 'Bungalows for sale in Kisaasi'],
  ['/guides/guesthouses-entebbe-airport/', 'Guesthouses near Entebbe Airport']
];

export default function HomePage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [banner, setBanner] = useState(true);

  const load = useCallback(() => {
    fetchProperties(120).then(r => {
      setRows(r); setFailed(r.length === 0); setLoading(false);
    });
  }, []);

  useEffect(() => {
    load();
    try { if (localStorage.getItem('ph_trust_hidden') === '1') setBanner(false); } catch {}
    const ch = supabase.channel('home-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  const filtered = useMemo(() => {
    const base = type === 'all' ? rows : rows.filter(p => p.property_type === type);
    return applySearch(base, parseSearch(q));
  }, [rows, q, type]);

  // DYNAMIC LOCATION EXTRACTION: Prevents hardcoded mismatches
  const uniqueAreas = useMemo(() => {
    if (loading || rows.length === 0) return ['Uganda'];
    // Adjust 'district' to match your actual Supabase column name if different (e.g., 'area', 'location')
    const areas = rows.map((p: any) => p.district || p.address?.split(',')[0]?.trim() || 'Uganda').filter(Boolean);
    return [...new Set(areas)].slice(0, 3);
  }, [loading, rows]);

  const heroLocationText = uniqueAreas.length > 1 
    ? `across ${uniqueAreas.slice(0, 2).join(', ')} and other areas`
    : `in ${uniqueAreas[0]}`;

  const hideBanner = () => { setBanner(false); try { localStorage.setItem('ph_trust_hidden', '1'); } catch {} };

  return (
    <>
      <Helmet>
        <title>Houses for Rent, Apartments &amp; Land for Sale in Uganda | Property Hub</title>
        <meta name="description" content="Browse verified houses for rent, apartments, guesthouses and titled land for sale. Connect securely with our vetted broker network." />
        <link rel="canonical" href="https://www.propertyhubug.com/" />
      </Helmet>

      <section className="relative bg-slate-900 text-white overflow-hidden">
        <img src="/hero.svg" alt="" aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
          onError={e => { e.currentTarget.style.display = 'none'; }} />
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
              Find Your Next Home in Uganda
            </h1>
            <p className="mt-4 text-slate-200 text-base md:text-lg">
              Connect directly with verified brokers. We ensure a secure experience for renters 
              while helping new brokers build their reputation transparently from day one.
            </p>
            
            <form onSubmit={e => { e.preventDefault(); navigate(`/properties?q=${encodeURIComponent(q)}${type !== 'all' ? `&type=${type}` : ''}`); }}
              className="mt-7 bg-white rounded-2xl p-2.5 shadow-2xl flex flex-col sm:flex-row gap-2.5">
              <div className="flex items-center gap-2 flex-1 px-3">
                <i className="fas fa-magnifying-glass text-slate-400" />
                <input value={q} onChange={e => setQ(e.target.value)}
                  placeholder="Area, price or range — try 400k-1.2M"
                  className="w-full py-3 text-slate-800 placeholder-slate-400 outline-none" />
              </div>
              <select value={type} onChange={e => setType(e.target.value)}
                className="sm:w-40 px-3 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold outline-none">
                {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-7 py-3 rounded-xl transition">Search</button>
            </form>

            <div className="flex flex-wrap gap-2 mt-5">
              {AREAS.map(a => (
                <Link key={a} to={`/properties?q=${a}`} className="text-xs bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-full transition">{a}</Link>
              ))}
            </div>

            {/* POSITIVE TRUST BADGES (Replaces "No scams") */}
            <div className="flex flex-wrap gap-3 mt-6 text-xs text-slate-200">
              {['Identity Vetted', 'New Broker Friendly', 'Trusted Badge'].map((t, i) => (
                <span key={t} className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">
                  <i className={`fas ${['fa-shield-halved', 'fa-seedling', 'fa-star'][i]} text-emerald-400`} />{t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        {banner ? (
          <div className="relative bg-gradient-to-br from-emerald-50 to-sky-50 border border-emerald-200 rounded-2xl p-5 pr-12">
            <button onClick={hideBanner} aria-label="Hide" className="absolute top-3 right-3 w-7 h-7 rounded-full bg-emerald-900/10 text-emerald-800 grid place-items-center hover:bg-emerald-900/20"><i className="fas fa-xmark text-xs" /></button>
            <h2 className="font-bold text-emerald-900 mb-3"><i className="fas fa-shield-halved mr-2" />Our Trust & Verification System</h2>
            <ul className="grid md:grid-cols-2 gap-2 text-sm text-slate-700">
              <li><i className="fas fa-check-circle text-emerald-600 mr-2" /><strong>Verified</strong> — Our team reviews property details for accuracy.</li>
              <li><i className="fas fa-seedling text-sky-600 mr-2" /><strong>New Brokers</strong> — Identity verified, building reputation with their first reviews.</li>
              <li><i className="fas fa-star text-amber-500 mr-2" /><strong>Trusted</strong> — Earned after 5+ positive tenant reviews.</li>
              <li><i className="fas fa-handshake text-indigo-600 mr-2" /><strong>Secure</strong> — Transparent communication and clear viewing processes.</li>
            </ul>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm text-emerald-900">
            <i className="fas fa-shield-halved" />Look for <strong>Verified</strong> and <strong>Trusted</strong> badges.
            <button onClick={() => { setBanner(true); try { localStorage.setItem('ph_trust_hidden', '0'); } catch {} }} className="font-semibold underline">Learn more</button>
          </div>
        )}
      </div>

      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Live listings</h2>
            {/* DYNAMIC COUNT TEXT */}
            <p className="text-slate-500 mt-1 num">
              {loading ? 'Loading…' : `${filtered.length} verified propert${filtered.length === 1 ? 'y' : 'ies'} ${heroLocationText}, ranked by broker reputation`}
            </p>
          </div>
          <Link to="/properties" className="text-indigo-600 font-semibold hover:text-indigo-800">View all <i className="fas fa-arrow-right ml-1" /></Link>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
          {TYPES.map(([v, l]) => (
            <button key={v} onClick={() => setType(v)} className={`filter-pill ${type === v ? 'active' : ''}`}>{l}</button>
          ))}
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="aspect-[4/3] bg-slate-200 animate-pulse" />
                <div className="p-4 space-y-3"><div className="h-4 bg-slate-200 rounded animate-pulse w-3/4" /><div className="h-4 bg-slate-200 rounded animate-pulse w-1/3" /></div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <i className="fas fa-house-circle-exclamation text-4xl text-slate-300 block mb-4" />
            <h3 className="font-bold text-slate-800 text-lg">No properties match right now</h3>
            <p className="text-slate-500 text-sm mt-2">Try a nearby area, a wider budget, or clear the filter.</p>
            <button onClick={() => { setQ(''); setType('all'); }} className="mt-5 text-indigo-600 font-semibold">Clear filters</button>
            {failed && <p className="text-xs text-slate-400 mt-4">If listings never appear, confirm the properties table allows public reads.</p>}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.slice(0, 12).map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}

        <div className="mt-16">
          <h2 className="text-xl font-bold text-slate-900">Popular property guides in Uganda</h2>
          <p className="text-slate-500 text-sm mt-1 mb-4">Prices, safety tips and live listings for the most searched neighbourhoods.</p>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
            {GUIDES.map(([href, label]) => (
              <li key={href}><a href={href} className="text-indigo-600 hover:underline">{label}</a></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
