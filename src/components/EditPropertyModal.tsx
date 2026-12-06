import { useState } from 'react';
import { updateProperty, type Property } from '../lib/api';

interface EditPropertyModalProps {
  property: Property;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditPropertyModal({ property, onClose, onSuccess }: EditPropertyModalProps) {
  const [title, setTitle] = useState(property.title || '');
  const [price, setPrice] = useState(String(property.price_amount || ''));
  const [type, setType] = useState(
    property.property_type === 'rental' ? 'Rentals' :
    property.property_type === 'guesthouse' ? 'Guesthouses' : 'Properties'
  );
  const [address, setAddress] = useState(property.address || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !address) {
      setError('Please fill all fields.');
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const dbType = type === 'Rentals' ? 'rental' : type === 'Guesthouses' ? 'guesthouse' : 'property';
      await updateProperty(property.id, {
        title,
        price_amount: parseFloat(price),
        property_type: dbType as any,
        address
      });
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to update');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">✏️ Edit Property</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1 text-slate-700">Title *</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-slate-700">Price (UGX) *</label>
            <input type="number" required value={price} onChange={e => setPrice(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-slate-700">Property Type *</label>
            <select required value={type} onChange={e => setType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none">
              <option value="Rentals">Rentals</option>
              <option value="Properties">Properties (Sale)</option>
              <option value="Guesthouses">Guesthouses</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-slate-700">Address *</label>
            <input type="text" required value={address} onChange={e => setAddress(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" />
          </div>

          {error && <div className="bg-red-50 text-red-700 text-sm rounded-xl p-3">{error}</div>}

          <div className="flex gap-2">
            <button type="submit" disabled={submitting}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60">
              {submitting ? 'Saving...' : 'Update Property'}
            </button>
            <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
