import { Link } from 'react-router-dom';
import { formatPrice, isTrustedBroker, propertyImage, typeLabel, type Property } from '../lib/api';
import { FALLBACK_IMAGE } from '../lib/supabase';

interface Props {
  property: Property;
  dashboard?: boolean;
  showBrokerLink?: boolean;
  onEdit?: () => void;
  onPause?: () => void;
  onDelete?: () => void;
  onVerify?: () => void;
  onBoost?: () => void;
  onConnect?: () => void;
}

export function PropertyCard({
  property: p, dashboard = false, showBrokerLink = true,
  onEdit, onPause, onDelete, onVerify, onBoost, onConnect
}: Props) {
  const src = propertyImage(p);
  const status = p.verification_status || 'pending';
  const badge =
    status === 'approved' ? { t: 'Verified', c: 'bg-emerald-100 text-emerald-800' } :
    status === 'rejected' ? { t: 'Rejected', c: 'bg-rose-100 text-rose-800' } :
    { t: 'Pending', c: 'bg-amber-100 text-amber-800' };

  return (
    <article className="property-card bg-white rounded-2xl overflow-hidden border border-slate-200 flex flex-col shadow-sm">
      <Link to={`/property/${p.id}`} className="relative block aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={src} alt={`${p.title} — ${typeLabel(p.property_type)} in ${p.address}`}
          loading="lazy" decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={e => { const el = e.currentTarget; if (el.src !== FALLBACK_IMAGE) el.src = FALLBACK_IMAGE; }}
        />
        <span className="absolute bottom-3 left-3 bg-black/65 text-white text-[11px] font-semibold px-3 py-1 rounded-full">
          {typeLabel(p.property_type)}
        </span>
        {status === 'approved' && !dashboard && (
          <span className="absolute top-3 right-3 badge-verified"><i className="fas fa-check-circle" /> VERIFIED</span>
        )}
        {p.is_paused && (
          <span className="absolute top-3 left-3 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            <i className="fas fa-pause mr-1" /> PAUSED
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 text-base line-clamp-1 flex-1">
            <Link to={`/property/${p.id}`} className="hover:text-indigo-700">{p.title}</Link>
          </h3>
          
          {/* DYNAMIC BROKER BADGE: Shows "Trusted" or "New" */}
          {dashboard ? (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badge.c}`}>{badge.t}</span>
          ) : p.broker ? (
            isTrustedBroker(p.broker) ? (
              <span className="badge-trusted shrink-0" title="Trusted Broker with 5+ positive reviews">
                <i className="fas fa-star" /> Trusted
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0" title="Identity verified. New to the platform and building their reputation.">
                <i className="fas fa-seedling" /> New
              </span>
            )
          ) : null}
        </div>

        <p className="text-indigo-700 font-extrabold text-lg mt-1 num">
          {formatPrice(p.price_amount)}
          {p.property_type === 'rental' && <span className="text-xs font-medium text-slate-400"> /month</span>}
        </p>
        <p className="text-slate-500 text-xs mt-1 line-clamp-1">
          <i className="fas fa-map-pin mr-1 text-slate-400" />{p.address}
        </p>

        {dashboard ? (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-2">
            {onEdit && <button onClick={onEdit} className="text-xs font-semibold text-indigo-600 hover:underline"><i className="fas fa-pen mr-1" />Edit</button>}
            {onPause && <button onClick={onPause} className="text-xs font-semibold text-sky-600 hover:underline"><i className={`fas ${p.is_paused ? 'fa-play' : 'fa-pause'} mr-1`} />{p.is_paused ? 'Resume' : 'Pause'}</button>}
            {onBoost && <button onClick={onBoost} className="text-xs font-semibold text-emerald-600 hover:underline"><i className="fas fa-rocket mr-1" />Boost</button>}
            {onVerify && status !== 'approved' && <button onClick={onVerify} className="text-xs font-semibold text-amber-600 hover:underline"><i className="fas fa-shield-halved mr-1" />Verify</button>}
            {onDelete && <button onClick={onDelete} className="text-xs font-semibold text-rose-500 hover:underline ml-auto"><i className="fas fa-trash mr-1" />Remove</button>}
          </div>
        ) : (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            {showBrokerLink && p.broker ? (
              <Link to={`/broker/${p.broker.id}`} className="text-xs font-semibold text-indigo-600 hover:underline line-clamp-1">
                <i className="fas fa-user-circle mr-1 text-slate-400" />{p.broker.business_name}
              </Link>
            ) : <span className="text-xs text-slate-400">Property partner</span>}
            {onConnect
              ? <button onClick={onConnect} className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-full transition"><i className="fas fa-handshake mr-1" />Connect</button>
              : <Link to={`/property/${p.id}`} className="shrink-0 text-xs font-bold text-slate-900 hover:text-indigo-700">Details <i className="fas fa-arrow-right ml-1" /></Link>}
          </div>
        )}
      </div>
    </article>
  );
}

export default PropertyCard;
