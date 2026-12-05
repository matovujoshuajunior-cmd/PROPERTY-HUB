import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PropertyCard from '../components/PropertyCard'; // NO CURLY BRACES HERE
import { fetchBrokerById, fetchBrokerListings, Broker, isTrustedBroker } from '../lib/api';

export default function BrokerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [broker, setBroker] = useState<Broker | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchBrokerById(id), fetchBrokerListings(id)])
      .then(([b, l]) => {
        setBroker(b);
        setListings(l);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8 text-center">Loading broker profile…</div>;
  if (!broker) return <div className="max-w-5xl mx-auto px-4 py-8 text-center">Broker not found.</div>;

  const trusted = isTrustedBroker(broker);

  return (
    <>
      <Helmet>
        <title>{`${broker.business_name} — Property Hub Uganda`}</title>
        <meta name="description" content={`View verified listings and reviews for ${broker.business_name} on Property Hub Uganda.`} />
      </Helmet>
      
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{broker.business_name}</h1>
            {trusted && (
              <span className="bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <i className="fas fa-star" /> Trusted
              </span>
            )}
          </div>
          <div className="mt-4 text-sm text-slate-600 flex gap-6 flex-wrap">
            <span className="flex items-center gap-1">
              <i className="fas fa-star text-amber-500" />
              <strong className="text-slate-900">{(broker.average_rating ?? 0).toFixed(1)}</strong> 
              <span className="text-slate-400">({broker.review_count ?? 0} reviews)</span>
            </span>
            <span className="flex items-center gap-1">
              <i className="fas fa-bolt text-emerald-600" />
              <strong className="text-slate-900">Lead Score:</strong> {broker.lead_score ?? 0}
            </span>
         3>
        </div>

        <h2 className="text-xl font-bold mb-4 text-slate-900">Active Listings ({listings.length})</h2>
        {listings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
            <i className="fas fa-house-circle-xmark text-3xl mb-2"></i>
            <p>No active verified listings at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
