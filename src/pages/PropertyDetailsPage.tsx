import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { fetchPropertyById, formatPrice, type Property } from '../lib/api';
import QuizModal from '../components/QuizModal';
import BrokerReviews from '../components/BrokerReviews';

export default function PropertyDetailsPage() {
  const { id = '' } = useParams();
  const [p, setP] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchPropertyById(id)
      .then((data) => { setP(data); setLoading(false); })
      .catch((err) => { console.error(err); setLoading(false); });
  }, [id]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-12"><div className="h-96 rounded-2xl bg-slate-200 animate-pulse" /></div>;
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="text-2xl font-bold">Listing not found</h1><Link to="/properties" className="text-indigo-600 mt-4 inline-block">Browse properties</Link></div>;

  return (
    <>
      <Helmet>
        <title>{`${p.title} — ${p.address} | Property Hub Uganda`}</title>
        <meta name="description" content={`${p.title} in ${p.address}. ${formatPrice(p.price_amount)}. Verified listing.`} />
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
              <img 
                src={p.media_urls?.[0] || '/og-cover.jpg'} 
                alt={p.title} 
                className="w-full h-full object-cover" 
                onError={(e) => { (e.target as HTMLImageElement).src = '/og-cover.jpg'; }} 
              />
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
              <span className="inline-block text-xs font-bold uppercase bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full capitalize">{p.property_type}</span>
              <p className="mt-4 text-3xl font-extrabold text-indigo-700">{formatPrice(p.price_amount)}</p>
              {p.verification_status === 'approved' && <p className="mt-4 text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3"><i className="fas fa-shield-halved mr-2"></i>Verified listing</p>}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-900">Interested in this property?</h2>
              {p.broker ? (
                <>
                  <Link to={`/broker/${p.broker.id}`} className="mt-3 flex items-center gap-3 group p-3 rounded-xl hover:bg-slate-50 transition">
                    <span className="w-11 h-11 grid place-items-center rounded-full bg-indigo-50 text-indigo-600"><i className="fas fa-user-tie"></i></span>
                    <div>
                      <p className="font-medium text-slate-800 group-hover:text-indigo-700">{p.broker.business_name}</p>
                    </div>
                  </Link>
                  
                  <button 
                    onClick={() => setIsQuizOpen(true)}
                    className="mt-4 w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-paper-plane"></i> Request Broker Contact
                  </button>
                  
                  <p className="mt-4 text-xs text-slate-400 leading-relaxed text-center">
                    <i className="fas fa-shield-alt mr-1"></i> Your details are only shared with verified brokers. Never pay before viewing.
                  </p>
                </>
              ) : <p className="text-sm text-slate-500 mt-3">Contact details not available.</p>}
            </div>
          </aside>
        </div>
      </div>
      {p.broker && (
  <div className="bg-white rounded-2xl border border-slate-200 p-6">
    <BrokerReviews brokerId={p.broker.id} />
  </div>
)}

      {p.broker && (
        <QuizModal 
          isOpen={isQuizOpen} 
          onClose={() => setIsQuizOpen(false)} 
          propertyId={p.id}
          propertyTitle={p.title}
          brokerId={p.broker.id}
        />
      )}
    </>
  );
}
