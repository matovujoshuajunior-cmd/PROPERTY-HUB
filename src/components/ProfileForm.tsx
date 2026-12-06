import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { updateProfile } from '../lib/api';

interface Props { userId: string; onClose: () => void }

export function ProfileForm({ userId, onClose }: Props) {
  const [form, setForm] = useState({ business_name: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase.from('profiles').select('business_name,phone').eq('id', userId).maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        setForm({ business_name: data?.business_name || '', phone: data?.phone || '' });
        setLoading(false);
      });
    return () => { alive = false; };
  }, [userId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null); setOk(false);
    try {
      await updateProfile(userId, { business_name: form.business_name.trim(), phone: form.phone.trim() });
      setOk(true);
    } catch (err: any) {
      setError(err?.message || 'Could not save your profile.');
    } finally { setBusy(false); }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-slate-900"><i className="fas fa-user-pen text-indigo-500 mr-2" />Edit profile</h3>
        <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close panel"><i className="fas fa-xmark" /></button>
      </div>
      {loading ? <div className="h-24 rounded-xl bg-slate-100 animate-pulse" /> : (
        <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
          {error && <div className="md:col-span-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
          {ok && <div className="md:col-span-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-check mr-2" />Profile saved.</div>}
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Business name</label>
            <input value={form.business_name} onChange={e => setForm({ ...form, business_name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp phone</label>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="0771234567"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={busy} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl disabled:opacity-60">{busy ? 'Saving…' : 'Save profile'}</button>
          </div>
        </form>
      )}
    </section>
  );
}

export default ProfileForm;
