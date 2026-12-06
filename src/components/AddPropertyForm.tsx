import { useState } from 'react';
import { submitProperty } from '../lib/api';
import { uploadMultipleImages } from '../lib/uploads';
import { VERIFICATION_FEE } from '../lib/verification';

interface AddPropertyFormProps {
  userId: string;
  walletBalance: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function AddPropertyForm({ userId, walletBalance, onSuccess, onClose }: AddPropertyFormProps) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState('Rentals');
  const [address, setAddress] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !address) {
      setStatus({ type: 'error', text: 'Please fill all required fields.' });
      return;
    }
    if (walletBalance < VERIFICATION_FEE) {
      setStatus({ type: 'error', text: `Verification costs ${VERIFICATION_FEE.toLocaleString()} UGX. Please top up your wallet first.` });
      return;
    }
    if (!confirm(`⚠️ Verification Required\nA ${VERIFICATION_FEE.toLocaleString()} UGX fee will be deducted from your wallet.\nDo you approve?`)) return;

    setSubmitting(true);
    setStatus({ type: 'info', text: 'Starting upload...' });

    try {
      let mediaUrls: string[] = [];
      if (files && files.length > 0) {
        setStatus({ type: 'info', text: `Compressing and uploading ${files.length} image(s)...` });
        mediaUrls = await uploadMultipleImages(files, userId, (current, total) => {
          setStatus({ type: 'info', text: `Uploading ${current} of ${total}...` });
        });
      }

      const dbType = type === 'Rentals' ? 'rental' : type === 'Guesthouses' ? 'guesthouse' : 'property';

      await submitProperty({
        title,
        price_amount: parseFloat(price),
        property_type: dbType,
        address,
        media_urls: mediaUrls,
        owner_id: userId
      });

      // Deduct verification fee
      const { error: walletError } = await (await import('../lib/supabase')).supabase.rpc('deduct_wallet', {
        p_user_id: userId,
        p_amount: VERIFICATION_FEE,
        p_type: 'verification_fee',
        p_reference: 'new-property',
        p_description: 'Compulsory property verification fee'
      });

      if (walletError) console.warn('Wallet deduction warning:', walletError);

      setStatus({ type: 'success', text: '✅ Property submitted for verification!' });
      setTimeout(() => {
        onSuccess();
        setTitle(''); setPrice(''); setAddress(''); setFiles(null);
      }, 1500);
    } catch (err: any) {
      setStatus({ type: 'error', text: '❌ ' + (err.message || 'Failed to submit') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-lg text-slate-900">➕ Add Property</h4>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-700">Title * (be specific for SEO)</label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
            placeholder="e.g. Cheap 2 Bedroom Apartment for Rent in Naalya under 800k"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-700">Price (UGX) *</label>
          <input
            type="number"
            required
            value={price}
            onChange={e => setPrice(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
            placeholder="800000"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-700">Property Type *</label>
          <select
            required
            value={type}
            onChange={e => setType(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
          >
            <option value="Rentals">Rentals</option>
            <option value="Properties">Properties (Sale)</option>
            <option value="Guesthouses">Guesthouses</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-700">Address * (area, city)</label>
          <input
            type="text"
            required
            value={address}
            onChange={e => setAddress(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
            placeholder="e.g. Naalya, Kampala"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold mb-1 text-slate-700">Images (auto-compressed)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={e => setFiles(e.target.files)}
            className="w-full text-sm"
          />
        </div>

        <div className="md:col-span-2 bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 flex items-start gap-2">
          <i className="fas fa-shield-alt mt-0.5"></i>
          <span>
            <strong>Verification required.</strong> A <strong>{VERIFICATION_FEE.toLocaleString()} UGX</strong> fee is deducted from your wallet. Your listing will show as "Pending" until approved.
          </span>
        </div>

        {status && (
          <div className={`md:col-span-2 text-sm rounded-xl p-3 ${
            status.type === 'error' ? 'bg-red-50 text-red-700' :
            status.type === 'success' ? 'bg-emerald-50 text-emerald-700' :
            'bg-indigo-50 text-indigo-700'
          }`}>
            {status.text}
          </div>
        )}

        <div className="md:col-span-2 flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            {submitting ? 'Submitting...' : 'Add & Submit for Verification'}
          </button>
          <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
