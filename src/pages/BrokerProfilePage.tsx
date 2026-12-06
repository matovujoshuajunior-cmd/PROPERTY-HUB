import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PropertyCard from '../components/PropertyCard';
import ReviewModal from '../components/ReviewModal';
import type { Property, Broker } from '../lib/api';

export default function BrokerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [broker, setBroker] = useState<Broker | null>(null);
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    async function loadBroker() {
      if (!id) return;
      const { data: brokerData } = await supabase.from('profiles').select('*').eq('id', id).single();
      if (!brokerData) { setLoading(false); return; }
      setBroker(brokerData);

      const { data: listingsData } = await supabase
        .from('properties')
        .select('*, broker:profiles(*)')
        .eq('owner_id', id)
        .eq('is_paused', false)
        .order('created_at', { ascending: false });

      setListings((listingsData as Property[]) || []);
      setLoading(false);
    }
    loadBroker();
  }, [id]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 text-center">Loading broker profile...</div>;
  if (!broker) return <div className="max-w-7xl mx-auto px-4 py-12 text-center">Broker not found. <Link to="/" className="text-indigo-600">Go Home</Link></div>;

  const isTrusted = (broker.average_rating ?? 0) >= 4 && (broker.review_count ?? 0) >= 10 && (broker.report_count ?? 0) < 3;

  return (
    <>
      <Helmet>
        <title>{broker.business_name} — Verified Property Broker in Uganda | Property Hub</title>
        <meta name="description" content={`View verified properties from ${broker.business_name} in Uganda. ${broker.review_count} reviews, ${(broker.average_rating ?? 0).toFixed(1)}★ rating.`} />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-slate-900">{broker.business_name}</h1>
                {isTrusted && (
                  <span className="bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <i className="fas fa-star" /> Trusted
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-1">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map(star => (
                      <i key={star} className={`fas fa-star ${star <= Math.round(broker.average_rating ?? 0) ? '' : 'text-slate-300'}`}></i>
                    ))}
                  </div>
                  <span className="font-semibold">{(broker.average_rating ?? 0).toFixed(1)}</span>
                  <span>({broker.review_count ?? 0} reviews)</span>
                </div>
                <span className="text-slate-400">•</span>
                <span>⚡ Lead Score: {broker.lead_score ?? 0}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowReviewModal(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center gap-2"
              >
                <i className="fas fa-star"></i> View Reviews
              </button>
              <button
                onClick={() => setShowReviewModal(true)}
                className="bg-amber-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-600 transition flex items-center gap-2"
              >
                <i className="fas fa-pen"></i> Write Review
              </button>
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-6">Active Listings ({listings.length})</h2>

        {listings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <i className="fas fa-house-circle-xmark text-5xl text-slate-300 mb-4"></i>
            <p className="text-slate-500">No active listings from this broker.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map(property => (
              <PropertyCard key={property.id} property={property} showBrokerLink={false} />
            ))}
          </div>
        )}
      </div>

      {showReviewModal && (
        <ReviewModal
          brokerId={broker.id}
          brokerName={broker.business_name}
          onClose={() => setShowReviewModal(false)}
        />
      )}
    </>
  );
}
