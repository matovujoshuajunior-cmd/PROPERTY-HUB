import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { fetchProperties, type SafeProperty } from '../lib/properties';
import { useRealtimeProperties } from '../hooks/useRealtimeProperties';

export default function HomePage() {
  const [items, setItems] = useState<SafeProperty[]>([]);
  
  const refreshData = useCallback(() => {
    fetchProperties(12).then(({ data }) => setItems(data));
  }, []);

  useRealtimeProperties(refreshData);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

 
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProperties(12).then(({ data }) => { 
      setItems(data); 
      setLoading(false); 
    });
  }, []);

  const filtered = filter === 'all' ? items : items.filter(p => p.property_type === filter);

  return (
    <>
      <Helmet>
        <title>Houses for Rent, Apartments & Land for Sale in Uganda | Property Hub</title>
      </Helmet>

      {/* HERO */}
      <section className="relative bg-slate-900 text-white overflow-hidden" style={{ minHeight: '400px' }}>
        <img src="/hero.svg" alt="Property Hub Uganda" className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 hero-gradient"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-20">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
              Houses for Rent, Apartments & Land for Sale in Uganda
            </h1>
            <p className="mt-3 text-slate-200 text-base md:text-lg">
              Browse verified houses for rent in Kampala, apartments in Naalya, guesthouses in Entebbe, and titled land for sale in Wakiso. Direct broker contact, no scams.
            </p>
            <div className="mt-6 relative max-w-lg">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
              <Link to="/properties" className="block w-full pl-12 pr-4 py-3 rounded-xl text-slate-800 bg-white font-medium hover:bg-slate-50 transition">
                Search by area, price, or broker…
              </Link>
            </div>
            <div className="flex flex-wrap gap-2 mt-6">
              {['Verified brokers', 'Direct contact', 'No scams'].map((t, i) => (
                <span key={i} className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-slate-200 px-3 py-1.5 rounded-full text-sm backdrop-blur">
                  <i className={`fas ${i===0?'fa-check-circle':i===1?'fa-bolt':'fa-shield-alt'} text-emerald-400`}></i> {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BANNER */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="relative bg-emerald-50 border border-emerald-200 rounded-2xl p-6 md:p-8">
          <h3 className="font-bold text-emerald-800 text-lg mb-4 flex items-center gap-2">
            <i className="fas fa-shield-alt"></i> How to find a trustworthy broker
          </h3>
          <ul className="grid md:grid-cols-2 gap-3 text-sm text-emerald-900">
            <li><i className="fas fa-check-circle text-emerald-600 mr-2"></i><strong>Verified</strong> — property reviewed and confirmed by our team.</li>
            <li><i className="fas fa-star text-amber-500 mr-2"></i><strong>Trusted</strong> — broker with 4★+, 10+ reviews.</li>
            <li><i className="fas fa-comment-dots text-indigo-600 mr-2"></i><strong>Read reviews</strong> before contacting.</li>
            <li><i className="fas fa-hand-holding-usd text-red-500 mr-2"></i><strong>Never pay before viewing</strong> the property in person.</li>
          </ul>
        </div>
      </div>

      {/* LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6">
          {['all', 'rental', 'sale', 'guesthouse'].map(f => (
            <button 
              key={f} 
              onClick={() => setFilter(f)} 
              className={`filter-pill ${filter === f ? 'active' : ''}`}
            >
              {f === 'all' ? 'All' : f === 'sale' ? 'Properties' : f === 'rental' ? 'Rentals' : 'Guesthouses'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500">No properties found for this filter.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}

        {/* GUIDES TEASER */}
        <div className="mt-16 mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-1">Popular Property Guides in Uganda</h2>
          <p className="text-slate-500 text-sm mb-4">In-depth guides to help you find a place in Uganda's most searched neighborhoods.</p>
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
            {['Single rooms near Makerere University', 'Hostels near Mulago Hospital', 'Cheap rooms for rent in Kikoni', 'Rooms for rent in Wandegeya', 'Student hostels in Katanga', '2 bedroom apartments in Naalya'].map(g => (
              <li key={g}><Link to="/guides" className="text-indigo-600 hover:underline">{g}</Link></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
