import { Link } from 'react-router-dom';
import { FALLBACK_IMAGE, formatUGX, typeLabel, type SafeProperty } from '../lib/properties';

export default function PropertyCard({ property }: { property: any }) {
  const p = property as SafeProperty;
  const alt = `${p.title} — ${typeLabel(p.property_type)} in ${p.address}, ${formatUGX(p.price_amount)}`;

  return (
    <article className="property-card bg-white rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
      <Link to={`/property/${p.id}`} className="relative block aspect-[4/3] bg-slate-100 overflow-hidden">
        <img 
          src={p.image} 
          alt={alt} 
          loading="lazy" 
          className="w-full h-full object-cover"
          onError={(e) => { 
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE; 
            } 
          }} 
        />
        {p.isVerified && (
          <span className="absolute top-3 right-3 badge-verified">
            <i className="fas fa-check-circle"></i> VERIFIED
          </span>
        )}
        <span className="absolute bottom-3 left-3 bg-black/65 text-white text-xs font-semibold px-3 py-1 rounded-full">
          {typeLabel(p.property_type)}
        </span>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800 text-base line-clamp-1">
            <Link to={`/property/${p.id}`} className="hover:text-indigo-700">{p.title}</Link>
          </h3>
          {p.broker?.is_trusted && (
            <span className="badge-trusted">
              <i className="fas fa-star"></i> Trusted
            </span>
          )}
        </div>

        <p className="text-indigo-700 font-bold text-lg mt-1">{formatUGX(p.price_amount)}</p>
        <p className="text-slate-500 text-xs mt-1 line-clamp-1">
          <i className="fas fa-map-pin mr-1"></i>{p.address}
        </p>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          {p.broker ? (
            <Link to={`/broker/${p.broker.id}`} className="text-xs font-medium text-indigo-600 hover:underline line-clamp-1">
              <i className="fas fa-user-circle mr-1"></i>{p.broker.business_name}
            </Link>
          ) : (
            <span className="text-xs text-slate-400">Property Partner</span>
          )}
          <Link to={`/property/${p.id}`} className="text-xs font-semibold text-slate-900 hover:text-indigo-700 shrink-0">
            Details <i className="fas fa-arrow-right ml-1"></i>
          </Link>
        </div>
      </div>
    </article>
  );
}
