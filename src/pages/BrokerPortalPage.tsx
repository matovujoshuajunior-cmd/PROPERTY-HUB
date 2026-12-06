import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { supabase, SITE_URL } from '../lib/supabase';

export default function BrokerPortalPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [form, setForm] = useState({ email: '', password: '', business_name: '', phone: '', account_type: 'broker' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data.session) { setSignedIn(true); navigate('/dashboard', { replace: true }); }
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) { setSignedIn(true); navigate('/dashboard', { replace: true }); }
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null); setNotice(null);
    try {
      if (mode === 'signup') {
        if (!form.business_name.trim()) throw new Error('Enter your business name.');
        const { data, error: upErr } = await supabase.auth.signUp({
          email: form.email.trim(), password: form.password,
          options: {
            data: { business_name: form.business_name.trim(), phone: form.phone.trim(), account_type: form.account_type },
            emailRedirectTo: `${SITE_URL}/dashboard`
          }
        });
        if (upErr) throw upErr;
        if (data.session) { navigate('/dashboard', { replace: true }); return; }
        setNotice('Account created. Check your email to confirm, then sign in.');
        setMode('signin');
      } else {
        const { error: inErr } = await supabase.auth.signInWithPassword({
          email: form.email.trim(), password: form.password
        });
        if (inErr) {
          if (/confirm/i.test(inErr.message)) throw new Error('Confirm your email address first — check your inbox and spam folder.');
          if (/invalid/i.test(inErr.message)) throw new Error('Wrong email or password. Try again or reset your password.');
          throw inErr;
        }
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong.');
    } finally { setBusy(false); }
  };

  const reset = async () => {
    if (!form.email.trim()) { setError('Enter your email above first, then press reset.'); return; }
    setBusy(true); setError(null); setNotice(null);
    const { error: rErr } = await supabase.auth.resetPasswordForEmail(form.email.trim(), { redirectTo: `${SITE_URL}/broker` });
    setBusy(false);
    if (rErr) setError(rErr.message);
    else setNotice(`Password reset link sent to ${form.email.trim()}.`);
  };

  if (!ready || signedIn) return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="text-center">
        <div className="w-10 h-10 mx-auto rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin" />
        <p className="text-slate-500 text-sm mt-4">Opening your portal…</p>
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Broker Portal | Property Hub Uganda</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="max-w-md mx-auto my-12 px-4">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
          <div className="flex rounded-xl bg-slate-100 p-1 mb-7">
            {(['signin', 'signup'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(null); setNotice(null); }}
                className={`w-1/2 py-2.5 rounded-lg text-sm font-bold transition ${mode === m ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
                {m === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-1">{mode === 'signin' ? 'Welcome back' : 'Create your broker space'}</h1>
          <p className="text-sm text-slate-500 mb-6">
            {mode === 'signin' ? 'Manage listings, leads and your wallet.' : 'Listing and verification are free. You only pay to unlock leads.'}
          </p>

          {error && <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-exclamation mr-2" />{error}</div>}
          {notice && <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-check mr-2" />{notice}</div>}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Business name *</label>
                  <input required value={form.business_name} onChange={e => setForm({ ...form, business_name: e.target.value })}
                    placeholder="Sarah's Property Services"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Account category</label>
                  <select value={form.account_type} onChange={e => setForm({ ...form, account_type: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500">
                    <option value="broker">Independent broker</option>
                    <option value="property_owner">Property owner / investor</option>
                    <option value="guesthouse_owner">Guesthouse operator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="0771234567"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </div>
              </>
            )}
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Email *</label>
              <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                autoComplete="email" placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Password *</label>
              <input type="password" required minLength={6} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </div>
            <button type="submit" disabled={busy}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-60">
              {busy ? 'Please wait…' : mode === 'signin' ? 'Open my dashboard' : 'Create free account'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs">
            {mode === 'signin'
              ? <button onClick={reset} disabled={busy} className="text-indigo-600 font-semibold hover:underline disabled:opacity-50">Forgot password?</button>
              : <span className="text-slate-400">By registering you accept our <a href="/terms.html" className="underline">terms</a>.</span>}
            <a href="/brokers/" className="text-slate-500 hover:text-indigo-600 font-semibold">Why list here? →</a>
          </div>
        </div>
      </div>
    </>
  );
}
