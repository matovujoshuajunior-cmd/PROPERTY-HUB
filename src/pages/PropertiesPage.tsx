import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { fetchProperties, type SafeProperty } from '../lib/properties';

export default function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const type = params.get('type') || '';
  
  const [all, setAll] = useState<SafeProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState(q);

  useEffect(() => {
    fetchProperties(200).then(({ data }) => { setAll(data); setLoading(false); });
  }, []);

  const results = all.filter(p => {
    const matchType = type ? p.property_type === type : true;
    const matchSearch = term ? `${p.title} ${p.address}`.toLowerCase().includes(term.toLowerCase()) : true;
    return matchType && matchSearch;
  });

  return (
    <>
      <Helmet><title>Browse Properties | Property Hub Uganda</title></Helmet>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900">Browse all properties</h1>
        <p className="text-slate-500 mt-2">{loading ? 'Loading…' : `${results.length} properties found`}</p>

        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-4 grid gap-3 md:grid-cols-[1fr_auto]">
          <form onSubmit={(e) => { e.preventDefault(); setParams({ q: term, type }); }} className="flex items-center gap-2 px-3 rounded-xl bg-slate-100">
            <i className="fas fa-magnifying-glass text-slate-400"></i>
            <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search area or title" className="w-full py-3 bg-transparent outline-none text-slate-800" />
          </form>
          <select value={type} onChange={(e) => setParams({ q: term, type: e.target.value })} className="px-4 py-3 rounded-xl bg-slate-100 font-medium text-slate-700 outline-none">
            <option value="">Any type</option>
            <option value="rental">Rentals</option>
            <option value="sale">Properties (Sale)</option>
            <option value="guesthouse">Guesthouses</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse" />)}
          </div>
        ) : results.length === 0 ? (
          <div className="mt-10 text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
            <i className="fas fa-magnifying-glass text-4xl text-slate-300"></i>
            <p className="mt-4 font-semibold text-slate-700">No properties match your search</p>
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </>
  );
}
