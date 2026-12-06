import { useState } from 'react';
import { fieldsFor, submitVerificationRequest } from '../lib/verification';
import type { Property } from '../lib/api';

interface Props { properties: Property[]; userId: string; onSuccess: () => void; onClose: () => void }

export function VerificationPanel({ properties, userId, onSuccess, onClose }: Props) {
  const [selected, setSelected] = useState<Property | null>(null);
  const [data, setData] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const fields = selected ? fieldsFor(selected.property_type) : [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true); setError(null);
    try {
      await submitVerificationRequest(selected.id, userId, selected.property_type, data);
      setOk(true);
      setTimeout(() => { setOk(false); setSelected(null); setData({}); onSuccess(); }, 1400);
    } catch (err: any) {
      setError(err?.message || 'Could not submit the verification request.');
    } finally { setBusy(false); }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-slate-900"><i className="fas fa-shield-halved text-amber-500 mr-2" />Verification · free</h3>
        <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close panel"><i className="fas fa-xmark" /></button>
      </div>

      {error && <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
      {ok && <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-check mr-2" />Submitted — our team reviews within 24 hours.</div>}

      {!selected ? (
        properties.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">You have no properties yet.</p>
        ) : (
          <div className="space-y-2">
            {properties.map(p => {
              const s = p.verification_status || 'pending';
              const cls = s === 'approved' ? 'bg-emerald-100 text-emerald-800' : s === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800';
              return (
                <div key={p.id} className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex-1 min-w-[160px]">
                    <div className="font-semibold text-slate-900 text-sm line-clamp-1">{p.title}</div>
                    <div className="text-xs text-slate-500">{p.address}</div>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cls}`}>{s}</span>
                  {s !== 'approved' && (
                    <button onClick={() => { setSelected(p); setData({}); setError(null); }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-full transition">
                      Request verification
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-900">
            <strong>{selected.title}</strong> — verification carries no fee.
          </div>
          {fields.map(f => (
            <div key={f.id}>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">{f.label}{f.required && ' *'}</label>
              {f.textarea ? (
                <textarea rows={3} required={f.required} value={data[f.id] || ''}
                  onChange={e => setData({ ...data, [f.id]: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 resize-y" />
              ) : (
                <input required={f.required} value={data[f.id] || ''}
                  onChange={e => setData({ ...data, [f.id]: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
              )}
            </div>
          ))}
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl disabled:opacity-60">{busy ? 'Submitting…' : 'Submit for review'}</button>
            <button type="button" onClick={() => setSelected(null)} disabled={busy} className="px-5 py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Back</button>
          </div>
        </form>
      )}
    </section>
  );
}

export default VerificationPanel;
