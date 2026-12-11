import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { applySearch, fetchProperties, parseSearch, type Property } from '../lib/api';

export default function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const type = params.get('type') || '';
  const sort = params.get('sort') || 'rank';

  const [rows, setRows] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState(q);

  useEffect(() => { setTerm(q); }, [q]);
  useEffect(() => { fetchProperties(300).then(r => { setRows(r); setLoading(false); }); }, []);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    let base = type ? rows.filter(p => p.property_type === type) : rows.slice();
    base = applySearch(base, parseSearch(q));
    if (sort === 'asc') base.sort((a, b) => Number(a.price_amount) - Number(b.price_amount));
    if (sort === 'desc') base.sort((a, b) => Number(b.price_amount) - Number(a.price_amount));
    if (sort === 'new') base.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return base;
  }, [rows, q, type, sort]);

  return (
    <>
      <Helmet>
        <title>{q ? `Properties in ${q}` : 'Browse verified properties'} | Property Hub Uganda</title>
        <meta name="description" content="Search verified houses for rent, land for sale, guesthouses and apartments across Uganda." />
        <link rel="canonical" href="https://www.propertyhubug.com/properties" />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900">{q ? `Properties matching “${q}”` : 'Browse all properties'}</h1>
        <p className="text-slate-500 mt-2 num">{loading ? 'Loading listings…' : `${results.length} propert${results.length === 1 ? 'y' : 'ies'} found`}</p>

        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-4 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <form onSubmit={e => { e.preventDefault(); setParam('q', term); }} className="flex items-center gap-2 px-3 rounded-xl bg-slate-100">
            <i className="fas fa-magnifying-glass text-slate-400" />
            <input value={term} onChange={e => setTerm(e.target.value)} placeholder="Area, price or range — 400k-1.2M"
              className="w-full py-3 bg-transparent outline-none text-slate-800" />
            <button type="submit" className="text-indigo-600 font-semibold text-sm shrink-0">Search</button>
          </form>
          <select value={type} onChange={e => setParam('type', e.target.value)} className="px-4 py-3 rounded-xl bg-slate-100 font-semibold text-slate-700 outline-none">
            <option value="">Any type</option><option value="rental">Rentals</option>
            <option value="property">For sale</option><option value="guesthouse">Guesthouses</option>
          </select>
          <select value={sort} onChange={e => setParam('sort', e.target.value)} className="px-4 py-3 rounded-xl bg-slate-100 font-semibold text-slate-700 outline-none">
            <option value="rank">Best match</option><option value="new">Newest</option>
            <option value="asc">Price: low to high</option><option value="desc">Price: high to low</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse" />)}
          </div>
        ) : results.length === 0 ? (
          <div className="mt-10 bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
            <i className="fas fa-magnifying-glass text-4xl text-slate-300 block mb-4" />
            <h2 className="font-bold text-slate-800 text-lg">Nothing matches this search</h2>
            <p className="text-slate-500 text-sm mt-2">Widen the budget or try a neighbouring area.</p>
            <button onClick={() => setParams({}, { replace: true })} className="mt-5 text-indigo-600 font-semibold">Clear all filters</button>
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {results.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </>
  );
}
