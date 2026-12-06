import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '../lib/supabase';

export default function BrokerPortalPage() {
  const [session, setSession] = useState<any>(null);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bizName, setBizName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

async function submit(e: React.FormEvent) {
  e.preventDefault();
  setBusy(true); 
  setMsg(null);
  
  try {
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password, 
        options: { 
          data: { business_name: bizName, phone },
          emailRedirectTo: window.location.origin + '/broker'
        } 
      });
      
      if (error) throw error;
      
      if (data.session) {
        setMsg({ kind: 'ok', text: '✅ Account created! Welcome!' });
      } else {
        setMsg({ kind: 'ok', text: '✅ Account created! Check your email to confirm, then sign in.' });
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        if (error.message.includes('Email not confirmed')) {
          throw new Error('Please check your email and confirm your account before signing in.');
        } else if (error.message.includes('Invalid login credentials')) {
          throw new Error('Wrong email or password. Please try again.');
        } else {
          throw error;
        }
      }
      
      setMsg({ kind: 'ok', text: '✅ Welcome back!' });
    }
  } catch (err: any) {
    console.error('Auth error:', err);
    setMsg({ kind: 'err', text: err.message || 'Something went wrong.' });
  } finally {
    setBusy(false);
  }
}

  if (session) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Helmet>
          <title>Dashboard | Property Hub Uganda</title>
        </Helmet>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">📋 My Properties</h2>
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-red-500 font-medium">
            Sign Out
          </button>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
            <i className="fas fa-wallet"></i> Wallet: <span className="text-emerald-400">0</span> UGX
          </div>
          <div className="flex gap-2">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700">
              <i className="fas fa-plus-circle mr-2"></i>Add Property
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <i className="fas fa-house-circle-check text-4xl text-slate-300 mb-4"></i>
          <h3 className="font-semibold text-slate-800">Welcome to your dashboard</h3>
          <p className="text-slate-500 text-sm mt-2">
            Your properties will appear here. Use the "Add Property" button to list your first space.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Broker Portal | Property Hub Uganda</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="max-w-md mx-auto my-12 px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
          <div className="flex rounded-xl bg-slate-100 p-1 mb-8">
            <button 
              onClick={() => setMode('signin')} 
              className={`w-1/2 py-2.5 rounded-lg text-sm font-semibold transition ${mode === 'signin' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setMode('signup')} 
              className={`w-1/2 py-2.5 rounded-lg text-sm font-semibold transition ${mode === 'signup' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
            >
              Create Account
            </button>
          </div>
          
          <h2 className="text-2xl font-bold mb-6">
            {mode === 'signin' ? 'Welcome Back' : 'Create Hub Space'}
          </h2>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-bold mb-1">Business Name</label>
                  <input 
                    value={bizName} 
                    onChange={e => setBizName(e.target.value)} 
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">WhatsApp Phone</label>
                  <input 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" 
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-bold mb-1">Email</label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Password</label>
              <input 
                type="password" 
                required 
                minLength={6} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500" 
              />
            </div>
            
            {msg && (
              <p className={`text-sm rounded-xl p-3 ${msg.kind === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {msg.text}
              </p>
            )}
            
            <button 
              disabled={busy} 
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              {busy ? 'Please wait…' : mode === 'signin' ? 'Access Dashboard' : 'Register Business Hub'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
