import { Link } from 'react-router-dom';
import { formatPrice, isTrustedBroker, type Property } from '../lib/api';

export default function PropertyCard({ property }: { property: Property }) {
  const img = property.media_urls?.[0] || '/og-cover.jpg';
  const typeLabel = property.property_type === 'rental' ? 'For Rent' : property.property_type === 'guesthouse' ? 'Guesthouse' : 'For Sale';
  const altText = `${property.title} ${typeLabel} in ${property.address} — ${formatPrice(property.price_amount)} on Property Hub`;

  return (
    <article className="property-card bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/property/${property.id}`} className="relative block aspect-[4/3] bg-slate-200 overflow-hidden">
        <img
          src={img}
          alt={altText}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = '/og-cover.jpg'; }}
        />
        {property.verification_status === 'approved' && (
          <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            <i className="fas fa-check-circle mr-1" /> VERIFIED
          </span>
        )}
        <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full capitalize">
          {property.property_type}
        </span>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800 text-base line-clamp-1">
            <Link to={`/property/${property.id}`} className="hover:text-indigo-700">
              {property.title}
            </Link>
          </h3>
          {property.broker && isTrustedBroker(property.broker) && (
            <span className="bg-amber-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
              <i className="fas fa-star" /> Trusted
            </span>
          )}
        </div>

        <p className="text-indigo-700 font-bold text-sm mt-1">
          {formatPrice(property.price_amount)}
        </p>

        <p className="text-slate-500 text-xs mt-1">
          <i className="fas fa-map-pin mr-1" /> {property.address}
        </p>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          {property.broker ? (
            <Link
              to={`/broker/${property.broker.id}`}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              <i className="fas fa-user-circle mr-1" /> {property.broker.business_name}
            </Link>
          ) : (
            <span className="text-xs text-slate-500">Verified Property Partner</span>
          )}

          {property.verification_status === 'approved' && (
            <span className="text-xs text-emerald-600 font-medium">
              <i className="fas fa-shield-alt mr-1" /> Verified
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
