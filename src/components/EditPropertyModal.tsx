import { useState } from 'react';
import { updateProperty, type Property } from '../lib/api';

interface Props { property: Property | null; onClose: () => void; onSuccess: () => void }

export function EditPropertyModal({ property, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    title: property?.title || '', price: String(property?.price_amount ?? ''),
    type: property?.property_type || 'rental', address: property?.address || ''
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!property) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.price || !form.address.trim()) { setError('All fields are required.'); return; }
    setBusy(true); setError(null);
    try {
      await updateProperty(property.id, {
        title: form.title.trim(), price_amount: Number(form.price),
        property_type: form.type as Property['property_type'], address: form.address.trim()
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Could not update the property.');
    } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Edit property</h2>
          <button onClick={onClose} disabled={busy} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close"><i className="fas fa-xmark" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Title *</label>
            <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Price (UGX) *</label>
            <input type="number" required min={0} value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Type *</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500">
              <option value="rental">Rental</option><option value="property">For sale</option><option value="guesthouse">Guesthouse</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Area and city *</label>
            <input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl disabled:opacity-60">{busy ? 'Saving…' : 'Save changes'}</button>
            <button type="button" onClick={onClose} disabled={busy} className="px-5 py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPropertyModal;
