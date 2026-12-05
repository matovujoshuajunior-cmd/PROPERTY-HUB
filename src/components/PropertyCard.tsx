import { Link } from 'react-router-dom';
import { Property, formatPrice, isTrustedBroker } from '../lib/api';

export function PropertyCard({ property }: { property: Property }) {
  // SAFE FALLBACKS: Prevents crashes from missing data
  const safeTitle = property.title || 'Untitled Property';
  const safeAddress = property.address || 'Uganda';
  const safeType = property.property_type || 'rental';
  const safePrice = property.price_amount ?? 0; // Fallback to 0 if undefined
  const safeId = property.id || 'unknown';
  
  const img = property.media_urls?.[0] || '/og-cover.jpg';
  const broker = property.broker ?? null;
  const isVerified = property.verification_status === 'approved';
  const trusted = isTrustedBroker(broker);
  
  const typeLabel =
    safeType === 'rental' ? 'for Rent'
    : safeType === 'guesthouse' ? 'Guesthouse'
    : 'for Sale';
    
  const altText = `${safeTitle} ${typeLabel} in ${safeAddress} — ${formatPrice(safePrice)} on Property Hub`;

  return (
    <article className="property-card bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-slate-200 overflow-hidden">
        <img
          src={img}
          alt={altText}
          loading="lazy"
          decoding="async"
          width={600}
          height={450}
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = '/og-cover.jpg'; }}
        />
        {isVerified && (
          <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            <i className="fas fa-check-circle mr-1" /> VERIFIED
          </span>
        )}
        <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
          {safeType}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800 text-base line-clamp-1">
            {safeTitle}
          </h3>
          {trusted && (
            <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
              <i className="fas fa-star" /> Trusted
            </span>
          )}
        </div>

        {/* This is now 100% crash-proof */}
        <p className="text-indigo-700 font-bold text-sm mt-1">
          {formatPrice(safePrice)}
        </p>

        <p className="text-slate-500 text-xs mt-1">
          <i className="fas fa-map-pin mr-1" /> {safeAddress}
        </p>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          {broker ? (
            <Link
              to={`/broker/${broker.id}`}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              <i className="fas fa-user-circle mr-1" /> {broker.business_name}
            </Link>
          ) : (
            <span className="text-xs text-slate-500">Verified Property Partner</span>
          )}

          {isVerified && (
            <span className="text-xs text-emerald-600 font-medium">
              <i className="fas fa-shield-alt mr-1" /> Verified
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
