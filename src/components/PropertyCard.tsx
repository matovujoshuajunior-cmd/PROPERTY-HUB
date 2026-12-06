import { Link } from 'react-router-dom';
import { formatPrice, isTrustedBroker, type Property } from '../lib/api';

interface PropertyCardProps {
  property: Property;
  showDashboardMode?: boolean;
  onEdit?: () => void;
  onBoost?: () => void;
  onPause?: () => void;
  onDelete?: () => void;
  onRequestVerification?: () => void;
}

export default function PropertyCard({
  property,
  showDashboardMode = false,
  onEdit,
  onBoost,
  onPause,
  onDelete,
  onRequestVerification
}: PropertyCardProps) {
  const img = property.media_urls?.[0] || '/og-cover.jpg';
  const typeLabel = property.property_type === 'rental' ? 'For Rent'
    : property.property_type === 'guesthouse' ? 'Guesthouse' : 'For Sale';

  const vStatus = property.verification_status || 'pending';
  const statusBadge = vStatus === 'approved'
    ? { label: '✅ Approved', cls: 'bg-emerald-100 text-emerald-800' }
    : vStatus === 'pending'
    ? { label: '⏳ Pending', cls: 'bg-amber-100 text-amber-800' }
    : vStatus === 'rejected'
    ? { label: '❌ Rejected', cls: 'bg-red-100 text-red-800' }
    : { label: '⚪ Unverified', cls: 'bg-slate-100 text-slate-600' };

  return (
    <article className="property-card bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/property/${property.id}`} className="relative block aspect-[4/3] bg-slate-200 overflow-hidden">
        <img src={img} alt={property.title} loading="lazy" className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = '/og-cover.jpg'; }} />
        {vStatus === 'approved' && (
          <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            <i className="fas fa-check-circle mr-1" /> VERIFIED
          </span>
        )}
        <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full capitalize">
          {property.property_type}
        </span>
        {property.is_paused && (
          <span className="absolute top-3 left-3 bg-slate-700 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            <i className="fas fa-pause mr-1" /> PAUSED
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800 text-base line-clamp-1">
            <Link to={`/property/${property.id}`} className="hover:text-indigo-700">{property.title}</Link>
          </h3>
          {showDashboardMode && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${statusBadge.cls}`}>
              {statusBadge.label}
            </span>
          )}
        </div>

        <p className="text-indigo-700 font-bold text-sm mt-1">{formatPrice(property.price_amount)}</p>
        <p className="text-slate-500 text-xs mt-1">
          <i className="fas fa-map-pin mr-1" /> {property.address}
        </p>

        {showDashboardMode ? (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <button onClick={onEdit} className="text-xs text-indigo-600 font-medium hover:underline">
              <i className="fas fa-edit mr-1" />Edit
            </button>
            <button onClick={onBoost} className="text-xs text-emerald-600 font-medium hover:underline">
              <i className="fas fa-rocket mr-1" />Boost
            </button>
            <button onClick={onPause} className="text-xs text-blue-600 font-medium hover:underline">
              <i className={`fas ${property.is_paused ? 'fa-play' : 'fa-pause'} mr-1`} />
              {property.is_paused ? 'Resume' : 'Pause'}
            </button>
            {(vStatus === 'rejected' || vStatus === 'pending') && onRequestVerification && (
              <button onClick={onRequestVerification} className="text-xs text-amber-600 font-medium hover:underline">
                <i className="fas fa-shield-alt mr-1" />Verify
              </button>
            )}
            <button onClick={onDelete} className="text-xs text-red-500 font-medium hover:underline ml-auto">
              <i className="fas fa-trash mr-1" />Remove
            </button>
          </div>
        ) : (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            {property.broker ? (
              <Link to={`/broker/${property.broker.id}`} className="text-xs font-medium text-indigo-600 hover:underline">
                <i className="fas fa-user-circle mr-1" /> {property.broker.business_name}
              </Link>
            ) : (
              <span className="text-xs text-slate-500">Verified Property Partner</span>
            )}
            {isTrustedBroker(property.broker) && (
              <span className="text-xs bg-amber-400 text-slate-900 font-bold px-2 py-0.5 rounded-full">
                <i className="fas fa-star mr-1" />Trusted
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
