import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import ReviewModal from '../components/ReviewModal';
import ReportModal from '../components/ReportModal';
import { fetchBrokerById, fetchBrokerListings, isTrustedBroker, type Broker, type Property } from '../lib/api';
import { SITE_URL, waLink } from '../lib/supabase';

export default function BrokerProfilePage() {
  const { id = '' } = useParams();
  const [broker, setBroker] = useState<Broker | null>(null);
  const [rows, setRows] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState(false);
  const [write, setWrite] = useState(false);
  const [report, setReport] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([fetchBrokerById(id), fetchBrokerListings(id)]).then(([b, l]) => {
      if (!alive) return;
      setBroker(b); setRows(l); setLoading(false);
    });
    return () => { alive = false; };
  }, [id]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12"><div className="h-32 rounded-2xl bg-slate-200 animate-pulse" /></div>;

  if (!broker) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <i className="fas fa-user-slash text-5xl text-slate-300 block mb-4" />
      <h1 className="text-2xl font-bold text-slate-900">Broker not found</h1>
      <Link to="/properties" className="inline-block mt-6 text-indigo-600 font-semibold">Browse properties</Link>
    </div>
  );

  const rating = Number(broker.average_rating || 0);
  const count = Number(broker.review_count || 0);

  return (
    <>
      <Helmet>
        <title>{`${broker.business_name} — verified property broker in Uganda | Property Hub`}</title>
        <meta name="description" content={`View verified listings and reviews for ${broker.business_name}. ${rating.toFixed(1)}★ from ${count} reviews on Property Hub Uganda.`} />
        <link rel="canonical" href={`${SITE_URL}/broker/${broker.id}`} />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl border border-slate-200 p-6 mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{broker.business_name}</h1>
                {isTrustedBroker(broker) && <span className="badge-trusted"><i className="fas fa-star" />Trusted</span>}
                {broker.is_verified && <span className="badge-verified"><i className="fas fa-check-circle" />Verified</span>}
              </div>
              <div className="mt-3 flex items-center gap-4 flex-wrap text-sm text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="text-amber-400">{'★'.repeat(Math.round(rating))}<span className="text-slate-300">{'★'.repeat(Math.max(0, 5 - Math.round(rating)))}</span></span>
                  <strong className="text-slate-900 num">{rating.toFixed(1)}</strong>
                  <span className="num">({count} reviews)</span>
                </span>
                <span className="text-slate-300">•</span>
                <span><i className="fas fa-bolt text-emerald-600 mr-1" />Lead score <strong className="num">{Number(broker.lead_score || 0)}</strong></span>
                <span className="text-slate-300">•</span>
                <span><i className="fas fa-house text-indigo-500 mr-1" /><strong className="num">{rows.length}</strong> active listings</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => { setWrite(false); setReviews(true); }} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold transition">
                <i className="fas fa-star mr-2" />View reviews
              </button>
              <button onClick={() => { setWrite(true); setReviews(true); }} className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-semibold transition">
                <i className="fas fa-pen mr-2" />Rate broker
              </button>
              {waLink(broker.phone) && (
                <a href={waLink(broker.phone)} target="_blank" rel="noreferrer" className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-semibold transition">
                  <i className="fab fa-whatsapp mr-2" />WhatsApp
                </a>
              )}
              <button onClick={() => setReport(true)} className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-3 rounded-xl font-semibold transition">
                <i className="fas fa-flag mr-2" />Report
              </button>
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-6">Active listings ({rows.length})</h2>
        {rows.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
            <i className="fas fa-house-circle-xmark text-4xl text-slate-300 block mb-4" />
            <p className="text-slate-500">This broker has no active listings right now.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {rows.map(p => <PropertyCard key={p.id} property={p} showBrokerLink={false} />)}
          </div>
        )}
      </div>

      <ReviewModal open={reviews} onClose={() => setReviews(false)} brokerId={broker.id} brokerName={broker.business_name} startWriting={write} />
      <ReportModal open={report} onClose={() => setReport(false)} brokerId={broker.id} brokerName={broker.business_name} />
    </>
  );
}
