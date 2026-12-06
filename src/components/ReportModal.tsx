import { useState } from 'react';
import { submitReport } from '../lib/api';

interface Props { open: boolean; onClose: () => void; brokerId: string; brokerName: string }

const REASONS = [
  { v: 'fraud', l: 'Fraud or scam' }, { v: 'fake_listing', l: 'Fake listing' },
  { v: 'harassment', l: 'Harassment' }, { v: 'spam', l: 'Spam' },
  { v: 'misleading', l: 'Misleading information' }, { v: 'other', l: 'Other' }
];

export function ReportModal({ open, onClose, brokerId, brokerName }: Props) {
  const [form, setForm] = useState({ reason: '', description: '', name: '', email: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.reason || !form.description.trim()) { setError('Choose a reason and describe what happened.'); return; }
    setBusy(true); setError(null);
    try {
      await submitReport({
        broker_id: brokerId, reason: form.reason, description: form.description.trim(),
        reporter_name: form.name.trim() || 'Anonymous', reporter_email: form.email.trim() || undefined
      });
      setOk(true);
    } catch (err: any) {
      setError(err?.message || 'Could not file the report.');
    } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Report {brokerName}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close"><i className="fas fa-xmark" /></button>
        </div>
        {ok ? (
          <div className="p-8 text-center">
            <div className="text-5xl mb-4">🛡️</div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Report filed</h3>
            <p className="text-sm text-slate-600 mb-6">Our team reviews every report. The broker never sees who filed it.</p>
            <button onClick={onClose} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-6 space-y-4">
            <p className="text-sm text-slate-600">Your report is anonymous to the broker.</p>
            {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Reason *</label>
              <select value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500">
                <option value="">Select a reason</option>
                {REASONS.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">What happened? *</label>
              <textarea rows={4} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 resize-y" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Your name (optional)</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Your email (optional)</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
            </div>
            <button type="submit" disabled={busy} className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl disabled:opacity-60">
              {busy ? 'Filing…' : 'Submit report'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ReportModal;
