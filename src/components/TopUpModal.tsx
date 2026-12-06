import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface Props { open: boolean; onClose: () => void; userId: string; onSuccess: () => void }

export function TopUpModal({ open, onClose, userId, onSuccess }: Props) {
  const [amount, setAmount] = useState('20000');
  const [phone, setPhone] = useState('');
  const [provider, setProvider] = useState('iotec');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = Number(amount);
    if (!v || v < 1000) { setError('Minimum top-up is 1,000 UGX.'); return; }
    let p = phone.replace(/\D/g, '');
    if (p.startsWith('0')) p = '256' + p.slice(1);
    if (!p.startsWith('256')) p = '256' + p;
    if (p.length < 11) { setError('Enter the mobile money number, e.g. 0771234567.'); return; }

    setBusy(true); setError(null); setStatus('Sending the payment prompt to your phone…');
    try {
      const { error: fnErr } = await supabase.functions.invoke('initiate-deposit', {
        body: { profile_id: userId, amount: v, phone: p, provider }
      });
      if (fnErr) throw fnErr;
      setStatus('Approve the prompt on your phone. Balance updates automatically.');
      let tries = 0;
      const poll = setInterval(async () => {
        tries++;
        const { data } = await supabase.from('profiles').select('wallet_balance').eq('id', userId).maybeSingle();
        if (data && Number(data.wallet_balance) > 0 && tries > 1) {
          clearInterval(poll); setBusy(false); setStatus(''); onSuccess();
        }
        if (tries > 30) { clearInterval(poll); setBusy(false); setStatus('Still waiting. Refresh your balance in a moment.'); }
      }, 4000);
    } catch (err: any) {
      setError(err?.message || 'Could not start the deposit.'); setStatus(''); setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Top up wallet</h2>
          <button onClick={onClose} disabled={busy} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close"><i className="fas fa-xmark" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
          {status && <div className="bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-xl px-4 py-3 text-sm">{status}</div>}
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Amount (UGX)</label>
            <input type="number" min={1000} step={500} required value={amount} onChange={e => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Mobile money number</label>
            <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="0771234567"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Provider</label>
            <select value={provider} onChange={e => setProvider(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500">
              <option value="iotec">MTN MoMo</option><option value="relworx">Airtel Money</option>
            </select>
          </div>
          <button type="submit" disabled={busy} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl disabled:opacity-60">
            {busy ? 'Waiting for approval…' : 'Deposit'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default TopUpModal;
