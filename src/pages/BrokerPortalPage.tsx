import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function BrokerPortalPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bizName, setBizName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
      if (data.session) navigate('/dashboard', { replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s) navigate('/dashboard', { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { business_name: bizName, phone } }
        });
        if (error) throw error;
        setMsg({ kind: 'ok', text: '✅ Account created! Check your email to confirm, then sign in.' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.includes('Email not confirmed')) {
            throw new Error('Please check your email and confirm your account before signing in.');
          }
          throw error;
        }
      }
    } catch (err: any) {
      setMsg({ kind: 'err', text: err.message || 'Something went wrong.' });
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <div className="max-w-md mx-auto my-12 px-4 text-center">Loading...</div>;
  if (session) return null; // Will redirect

  return (
    <>
      <Helmet><title>Broker Portal | Property Hub Uganda</title><meta name="robots" content="noindex, follow" /></Helmet>
      <div className="max-w-md mx-auto my-12 px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          <div className="flex rounded-xl bg-slate-100 p-1 mb-8">
            <button onClick={() => setMode('signin')}
              className={`w-1/2 py-2.5 rounded-lg text-sm font-semibold transition ${mode === 'signin' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
              Sign In
            </button>
            <button onClick={() => setMode('signup')}
              className={`w-1/2 py-2.5 rounded-lg text-sm font-semibold transition ${mode === 'signup' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
              Create Account
            </button>
          </div>

          <h2 className="text-2xl font-bold mb-6">{mode === 'signin' ? 'Welcome Back' : 'Create Hub Space'}</h2>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-bold mb-1">Business Name</label>
                  <input value={bizName} onChange={e => setBizName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">WhatsApp Phone</label>
                  <input value={phone} onChange={e => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-bold mb-1">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Password</label>
              <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" />
            </div>

            {msg && (
              <p className={`text-sm rounded-xl p-3 ${msg.kind === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {msg.text}
              </p>
            )}

            <button disabled={busy}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60 transition">
              {busy ? 'Please wait…' : mode === 'signin' ? 'Access Dashboard' : 'Register Business Hub'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
