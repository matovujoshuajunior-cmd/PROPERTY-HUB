import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { fetchPropertyById, formatUGX, typeLabel, FALLBACK_IMAGE, type SafeProperty } from '../lib/properties';

export default function PropertyDetailsPage() {
  const { id = '' } = useParams();
  const [p, setP] = useState<SafeProperty | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPropertyById(id).then(({ data }) => { setP(data); setLoading(false); });
  }, [id]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-12"><div className="h-96 rounded-2xl bg-slate-200 animate-pulse" /></div>;
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="text-2xl font-bold">Listing not found</h1><Link to="/properties" className="text-indigo-600 mt-4 inline-block">Browse properties</Link></div>;

  const phone = p.broker?.phone?.replace(/[^\d+]/g, '') || '';

  return (
    <>
      <Helmet>
        <title>{`${p.title} — ${p.address} | Property Hub Uganda`}</title>
        <meta name="description" content={`${p.title} in ${p.address}. ${formatUGX(p.price_amount)}. Verified listing.`} />
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <nav className="text-sm text-slate-500 mb-4">
          <Link to="/" className="hover:text-indigo-600">Home</Link> <span className="mx-2">/</span>
          <Link to="/properties" className="hover:text-indigo-600">Properties</Link> <span className="mx-2">/</span>
          <span className="text-slate-700">{p.title}</span>
        </nav>

        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-8">
          <div>
            <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3]">
              <img src={p.image} alt={p.title} className="w-full h-full object-cover" onError={(e) => { if (e.currentTarget.src !== FALLBACK_IMAGE) e.currentTarget.src = FALLBACK_IMAGE; }} />
            </div>
            <h1 className="mt-6 text-2xl md:text-3xl font-bold text-slate-900">{p.title}</h1>
            <p className="text-slate-500 mt-2"><i className="fas fa-map-pin mr-2"></i>{p.address}</p>
            <div className="mt-6 border-t border-slate-200 pt-6">
              <h2 className="font-semibold text-lg text-slate-900">Description</h2>
              <p className="mt-3 text-slate-600 leading-relaxed whitespace-pre-line">{p.description || 'Contact the broker for full details about this property.'}</p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 h-fit space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <span className="inline-block text-xs font-bold uppercase bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{typeLabel(p.property_type)}</span>
              <p className="mt-4 text-3xl font-extrabold text-indigo-700">{formatUGX(p.price_amount)}</p>
              {p.isVerified && <p className="mt-4 text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3"><i className="fas fa-shield-halved mr-2"></i>Verified listing</p>}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-900">Contact the broker</h2>
              {p.broker ? (
                <>
                  <Link to={`/broker/${p.broker.id}`} className="mt-3 flex items-center gap-3 group">
                    <span className="w-11 h-11 grid place-items-center rounded-full bg-indigo-50 text-indigo-600"><i className="fas fa-user-tie"></i></span>
                    <span className="font-medium text-slate-800 group-hover:text-indigo-700">{p.broker.business_name}</span>
                  </Link>
                  {phone && (
                    <div className="mt-5 grid gap-2">
                      <a href={`tel:${phone}`} className="text-center bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700"><i className="fas fa-phone mr-2"></i>Call broker</a>
                      <a href={`https://wa.me/${phone.replace('+', '')}`} className="text-center bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-700"><i className="fab fa-whatsapp mr-2"></i>WhatsApp</a>
                    </div>
                  )}
                </>
              ) : <p className="text-sm text-slate-500 mt-3">Contact details not available.</p>}
              <p className="mt-5 text-xs text-slate-400 leading-relaxed">Never pay before viewing the property and verifying ownership documents.</p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
