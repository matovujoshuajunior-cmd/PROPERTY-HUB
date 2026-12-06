import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { updateProfile } from '../lib/api';

interface ProfileFormProps {
  userId: string;
  onClose: () => void;
}

export default function ProfileForm({ userId, onClose }: ProfileFormProps) {
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('profiles').select('business_name, phone').eq('id', userId).single();
      if (data) {
        setBusinessName(data.business_name || '');
        setPhone(data.phone || '');
      }
      setLoading(false);
    })();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await updateProfile(userId, { business_name: businessName, phone });
      setStatus({ type: 'success', text: '✅ Profile updated!' });
    } catch (err: any) {
      setStatus({ type: 'error', text: '❌ ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">Loading...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-lg text-slate-900">⚙️ Edit Profile</h4>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-700">Business Name</label>
          <input type="text" value={businessName} onChange={e => setBusinessName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1 text-slate-700">WhatsApp Phone</label>
          <input type="text" value={phone} onChange={e => setPhone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" />
        </div>

        {status && (
          <div className={`md:col-span-2 text-sm rounded-xl p-3 ${
            status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}>{status.text}</div>
        )}

        <div className="md:col-span-2 flex gap-2">
          <button type="submit" disabled={saving}
            className="bg-indigo-600 text-white py-2.5 px-6 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60">
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm text-slate-600 hover:underline">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
