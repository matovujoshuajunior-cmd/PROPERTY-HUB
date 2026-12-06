import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { fetchReviews, type Review } from '../lib/api';

interface Props { open: boolean; onClose: () => void; brokerId: string; brokerName: string; startWriting?: boolean }

export function ReviewModal({ open, onClose, brokerId, brokerName, startWriting = false }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(startWriting);
  const [rating, setRating] = useState(5);
  const [form, setForm] = useState({ name: '', email: '', comment: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setLoading(true); setWriting(startWriting); setOk(false); setError(null);
    fetchReviews(brokerId).then(r => { if (alive) { setReviews(r); setLoading(false); } });
    return () => { alive = false; };
  }, [open, brokerId, startWriting]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required.'); return; }
    setBusy(true); setError(null);
    try {
      const { error: rpcErr } = await supabase.rpc('submit_review', {
        p_broker_id: brokerId, p_name: form.name.trim(), p_email: form.email.trim(),
        p_rating: rating, p_comment: form.comment.trim() || null, p_followup_token: null
      });
      if (rpcErr) throw rpcErr;
      setOk(true); setWriting(false);
      setForm({ name: '', email: '', comment: '' }); setRating(5);
      setReviews(await fetchReviews(brokerId));
    } catch (err: any) {
      setError(err?.message || 'Could not submit your review.');
    } finally { setBusy(false); }
  };

  const avg = reviews.length ? reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length : 0;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 truncate">Reviews · {brokerName}</h2>
            <p className="text-xs text-slate-500 num">{avg.toFixed(1)} average from {reviews.length} review{reviews.length === 1 ? '' : 's'}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 shrink-0" aria-label="Close"><i className="fas fa-xmark" /></button>
        </div>

        <div className="p-6">
          {ok && <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-check mr-2" />Thank you — your review is live.</div>}
          {error && <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-exclamation mr-2" />{error}</div>}

          {!writing ? (
            <button onClick={() => { setWriting(true); setOk(false); }} className="w-full mb-5 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition">
              <i className="fas fa-pen mr-2" />Write a review
            </button>
          ) : (
            <form onSubmit={submit} className="mb-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Your name *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Email used on your lead *</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
                <p className="text-[11px] text-slate-500 mt-1">We match this against an approved lead so reviews stay genuine.</p>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button key={s} type="button" onClick={() => setRating(s)} aria-label={`${s} star`}
                      className={`text-3xl leading-none transition ${s <= rating ? 'text-amber-400 scale-110' : 'text-slate-300 hover:text-amber-300'}`}>★</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Your review</label>
                <textarea rows={3} maxLength={500} value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })}
                  placeholder="Was the property as described? How did the broker behave?"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 resize-y" />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={busy} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl disabled:opacity-60">{busy ? 'Submitting…' : 'Submit review'}</button>
                <button type="button" onClick={() => setWriting(false)} className="px-4 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-white">Cancel</button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="space-y-3">{[0, 1, 2].map(i => <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />)}</div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <i className="fas fa-star text-3xl text-slate-300 block mb-3" />
              <p className="text-sm">No reviews yet. Be the first to help other renters.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-slate-900 text-sm">{r.client_name || 'Guest'}</span>
                    <span className="text-amber-400 text-sm">{'★'.repeat(Number(r.rating) || 0)}<span className="text-slate-300">{'★'.repeat(Math.max(0, 5 - (Number(r.rating) || 0)))}</span></span>
                  </div>
                  {r.comment && <p className="text-sm text-slate-600 leading-relaxed">{r.comment}</p>}
                  <p className="text-[11px] text-slate-400 mt-2">{new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReviewModal;
