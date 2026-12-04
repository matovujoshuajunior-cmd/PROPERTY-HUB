import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { PropertyCard } from '../components/PropertyCard';
import { fetchBrokerById, fetchBrokerListings, Broker, Property, isTrustedBroker } from '../lib/api';

export default function BrokerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [broker, setBroker] = useState<Broker | null>(null);
  const [listings, setListings] = useState<Property[]>([]);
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

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8">Loading broker…</div>;
  if (!broker) return <div className="max-w-5xl mx-auto px-4 py-8">Broker not found.</div>;

  const trusted = isTrustedBroker(broker);

  return (
    <>
      <SEO
        title={`${broker.business_name} — Property Hub`}
        description={`Listings from ${broker.business_name} on Property Hub Uganda.`}
        canonical={`https://propertyhub.dpdns.org/broker/${broker.id}`}
      />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{broker.business_name}</h1>
            {trusted && (
              <span className="bg-amber-500 text-slate-900 text-xs font-bold px-2 py-1 rounded-full">
                <i className="fas fa-star mr-1" /> Trusted
              </span>
            )}
          </div>
          <div className="mt-3 text-sm text-slate-600 flex gap-4 flex-wrap">
            <span>
              <i className="fas fa-star text-amber-500 mr-1" />
              {(broker.average_rating ?? 0).toFixed(1)} ({broker.review_count ?? 0} reviews)
            </span>
            <span>
              <i className="fas fa-bolt text-emerald-600 mr-1" />
              Lead score {broker.lead_score ?? 0}
            </span>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-4">Listings ({listings.length})</h2>
        {listings.length === 0 ? (
          <p className="text-slate-500">No active listings.</p>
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
