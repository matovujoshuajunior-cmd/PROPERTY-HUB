import { useState } from 'react';
import { submitProperty } from '../lib/api';
import { uploadMultipleImages } from '../lib/uploads';

interface Props { open: boolean; onClose: () => void; userId: string; onSuccess: () => void }

export function AddPropertyModal({ open, onClose, userId, onSuccess }: Props) {
  const [form, setForm] = useState({ title: '', price: '', type: 'rental', address: '' });
  const [files, setFiles] = useState<FileList | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.price || !form.address.trim()) { setError('Title, price and area are required.'); return; }
    setBusy(true); setError(null); setStatus('Preparing…');
    try {
      let urls: string[] = [];
      if (files && files.length) {
        setStatus(`Compressing and uploading ${files.length} photo(s)…`);
        urls = await uploadMultipleImages(files, userId, (d, t) => setStatus(`Uploaded ${d} of ${t}…`));
      }
      setStatus('Submitting for verification…');
      await submitProperty({
        title: form.title.trim(), price_amount: Number(form.price),
        property_type: form.type, address: form.address.trim(),
        media_urls: urls, owner_id: userId
      });
      setStatus(''); setForm({ title: '', price: '', type: 'rental', address: '' }); setFiles(null);
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Could not save the property.'); setStatus('');
    } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Add a property</h2>
          <button onClick={onClose} disabled={busy} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-40" aria-label="Close"><i className="fas fa-xmark" /></button>
        </div>
        <form onSubmit={submit} className="p-6 grid md:grid-cols-2 gap-4">
          {error && <div className="md:col-span-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Title — be specific *</label>
            <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="2 bedroom apartment for rent in Naalya under 800k"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Price (UGX) *</label>
            <input type="number" required min={0} value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
              placeholder="800000" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Type *</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500">
              <option value="rental">Rental</option>
              <option value="property">For sale</option>
              <option value="guesthouse">Guesthouse</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Area and city *</label>
            <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder="Naalya, Kampala" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Photos — auto-compressed</label>
            <input type="file" accept="image/*" multiple onChange={e => setFiles(e.target.files)}
              className="w-full text-sm file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold" />
          </div>
          <div className="md:col-span-2 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-900 flex gap-2">
            <i className="fas fa-shield-halved mt-0.5" />
            <span><strong>Verification is free.</strong> Your listing shows as Pending until our team reviews it — usually within 24 hours.</span>
          </div>
          {status && <div className="md:col-span-2 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-xl px-4 py-3 text-sm">{status}</div>}
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" disabled={busy} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl disabled:opacity-60">
              {busy ? 'Working…' : 'Submit for verification'}
            </button>
            <button type="button" onClick={onClose} disabled={busy} className="px-5 py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPropertyModal;
