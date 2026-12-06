import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { fetchPropertyById, formatPrice, isTrustedBroker, propertyImage, typeLabel, type Property } from '../lib/api';
import { FALLBACK_IMAGE, SITE_URL } from '../lib/supabase';
import QuizModal from '../components/QuizModal';
import ReviewModal from '../components/ReviewModal';

export default function PropertyDetailsPage() {
  const { id = '' } = useParams();
  const [p, setP] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [quiz, setQuiz] = useState(false);
  const [reviews, setReviews] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchPropertyById(id).then(r => { if (alive) { setP(r); setActive(0); setLoading(false); } });
    return () => { alive = false; };
  }, [id]);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12"><div className="h-96 rounded-2xl bg-slate-200 animate-pulse" /></div>;

  if (!p) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <i className="fas fa-house-circle-xmark text-5xl text-slate-300 block mb-4" />
      <h1 className="text-2xl font-bold text-slate-900">Listing not found</h1>
      <p className="text-slate-500 mt-2">It may already be rented, sold or removed.</p>
      <Link to="/properties" className="inline-block mt-6 bg-indigo-600 text-white font-bold px-6 py-3 rounded-xl">Browse properties</Link>
    </div>
  );

  const gallery = Array.isArray(p.media_urls) && p.media_urls.length ? p.media_urls : [FALLBACK_IMAGE];
  const locality = (p.address || 'Uganda').split(',')[0].trim();

  return (
    <>
      <Helmet>
        <title>{`${p.title} in ${locality} — ${formatPrice(p.price_amount)} ${typeLabel(p.property_type)} | Property Hub`}</title>
        <meta name="description" content={`${p.title} in ${p.address}. ${formatPrice(p.price_amount)}. Verified broker, real photos, transparent pricing.`} />
        <link rel="canonical" href={`${SITE_URL}/property/${p.id}`} />
        <meta property="og:title" content={`${p.title} — ${p.address}`} />
        <meta property="og:image" content={propertyImage(p)} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org', '@type': 'RealEstateListing',
          name: p.title, url: `${SITE_URL}/property/${p.id}`, image: gallery.slice(0, 3),
          address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: locality, addressCountry: 'UG' },
          offers: { '@type': 'Offer', price: p.price_amount, priceCurrency: 'UGX', availability: 'https://schema.org/InStock' }
        })}</script>
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <nav className="text-sm text-slate-500 mb-5">
          <Link to="/" className="hover:text-indigo-600">Home</Link> <span className="mx-2">›</span>
          <Link to="/properties" className="hover:text-indigo-600">Properties</Link> <span className="mx-2">›</span>
          <span className="text-slate-700">{locality}</span>
        </nav>

        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-8">
          <div>
            <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3]">
              <img src={gallery[active]} alt={`${p.title} in ${p.address}`} className="w-full h-full object-cover"
                onError={e => { const el = e.currentTarget; if (el.src !== FALLBACK_IMAGE) el.src = FALLBACK_IMAGE; }} />
            </div>
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {gallery.map((src, i) => (
                  <button key={i} onClick={() => setActive(i)} aria-label={`View ${i + 1}`}
                    className={`w-24 h-20 shrink-0 rounded-lg overflow-hidden border-2 transition ${i === active ? 'border-indigo-600' : 'border-transparent hover:border-slate-300'}`}>
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            <h1 className="mt-7 text-2xl md:text-3xl font-bold text-slate-900">{p.title}</h1>
            <p className="text-slate-500 mt-2"><i className="fas fa-map-pin mr-2" />{p.address}</p>
            <div className="mt-6 pt-6 border-t border-slate-200">
              <h2 className="font-bold text-lg text-slate-900">About this property</h2>
              <p className="mt-3 text-slate-600 leading-relaxed whitespace-pre-line">
                {p.description || 'Contact the broker for full details, viewing arrangements and tenancy terms.'}
              </p>
            </div>
            <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-sm text-emerald-900">
              <h2 className="font-bold mb-2"><i className="fas fa-shield-halved mr-2" />Before you pay anything</h2>
              <ol className="list-decimal ml-5 space-y-1">
                <li>View the property in person, in daylight.</li>
                <li>Meet the landlord or broker at the property itself.</li>
                <li>Test the water, the meter and the locks yourself.</li>
                <li>Only pay after a written agreement is signed.</li>
              </ol>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 h-fit space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <span className="inline-block text-[11px] font-bold uppercase bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{typeLabel(p.property_type)}</span>
              <p className="mt-4 text-3xl font-extrabold text-indigo-700 num">{formatPrice(p.price_amount)}</p>
              {p.property_type === 'rental' && <p className="text-sm text-slate-400">per month</p>}
              {p.verification_status === 'approved' && (
                <p className="mt-4 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <i className="fas fa-shield-halved mr-2" />Verified listing — reviewed by our team
                </p>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="font-bold text-slate-900">Interested in this property?</h2>
              {p.broker ? (
                <>
                  <Link to={`/broker/${p.broker.id}`} className="mt-3 flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition">
                    <span className="w-11 h-11 grid place-items-center rounded-full bg-indigo-50 text-indigo-600 shrink-0"><i className="fas fa-user-tie" /></span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-slate-900 line-clamp-1">{p.broker.business_name}</span>
                      <span className="block text-xs text-slate-500 num">
                        {Number(p.broker.average_rating || 0).toFixed(1)}★ · {Number(p.broker.review_count || 0)} reviews
                        {isTrustedBroker(p.broker) && <span className="ml-2 text-amber-600 font-bold">Trusted</span>}
                      </span>
                    </span>
                  </Link>
                  <button onClick={() => setQuiz(true)} className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition">
                    <i className="fas fa-handshake mr-2" />Connect with this broker
                  </button>
                  <button onClick={() => setReviews(true)} className="mt-2 w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-2.5 rounded-xl transition">
                    <i className="fas fa-star text-amber-500 mr-2" />Read broker reviews
                  </button>
                </>
              ) : <p className="text-sm text-slate-500 mt-3">Contact details are not available for this listing.</p>}
              <p className="mt-4 text-[11px] text-slate-400 leading-relaxed text-center">
                Your details stay hidden until the broker approves. Never pay before viewing.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <QuizModal open={quiz} onClose={() => setQuiz(false)} property={p} />
      {p.broker && <ReviewModal open={reviews} onClose={() => setReviews(false)} brokerId={p.broker.id} brokerName={p.broker.business_name} />}
    </>
  );
}
