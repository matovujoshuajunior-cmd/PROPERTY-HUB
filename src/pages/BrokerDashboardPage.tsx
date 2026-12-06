import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  boostBroker, deleteProperty, fetchMyLeads, fetchMyListings,
  getWalletBalance, setPaused, type Lead, type Property
} from '../lib/api';
import PropertyCard from '../components/PropertyCard';
import DashboardToolbar from '../components/DashboardToolbar';
import AddPropertyModal from '../components/AddPropertyModal';
import EditPropertyModal from '../components/EditPropertyModal';
import VerificationPanel from '../components/VerificationPanel';
import LeadsPanel from '../components/LeadsPanel';
import ProfileForm from '../components/ProfileForm';
import TopUpModal from '../components/TopUpModal';
import OnboardingView from '../components/OnboardingView';

export default function BrokerDashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [wallet, setWallet] = useState(0);
  const [loading, setLoading] = useState(true);
  const [panel, setPanel] = useState<string | null>(null);
  const [editing, setEditing] = useState<Property | null>(null);
  const [adding, setAdding] = useState(false);
  const [topUp, setTopUp] = useState(false);
  const [onboarding, setOnboarding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (!data.session) { navigate('/broker', { replace: true }); return; }
      setUser(data.session.user); setReady(true);
      try { if (!localStorage.getItem('ph_onboarding_seen_' + data.session.user.id)) setOnboarding(true); } catch {}
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (!s) navigate('/broker', { replace: true });
      else setUser(s.user);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [navigate]);

  const load = useCallback(async () => {
    if (!user?.id) return;
    const [p, l, w] = await Promise.all([fetchMyListings(user.id), fetchMyLeads(user.id), getWalletBalance(user.id)]);
    setRows(p); setLeads(l); setWallet(w); setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    load();
    const ch = supabase.channel('dash-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lead_requests' }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, load]);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 3200); };

  const pause = async (p: Property) => {
    setError(null);
    const { } = {} as any;
    try { await setPaused(p.id, !p.is_paused); flash(p.is_paused ? 'Listing resumed' : 'Listing paused'); load(); }
    catch (err: any) { setError(err?.message || 'Could not change the listing state.'); }
  };

  const remove = async (p: Property) => {
    if (!confirm(`Delete "${p.title}" permanently?`)) return;
    setError(null);
    try { await deleteProperty(p.id); flash('Listing deleted'); load(); }
    catch (err: any) { setError(err?.message || 'Could not delete the listing.'); }
  };

  const boost = async () => {
    setError(null);
    try { await boostBroker(user.id); flash('Boosted — your listings now rank higher'); load(); }
    catch (err: any) { setError(err?.message || 'Could not boost right now.'); }
  };

  const finishOnboarding = () => {
    try { localStorage.setItem('ph_onboarding_seen_' + user.id, '1'); } catch {}
    setOnboarding(false);
  };

  if (!ready || !user) return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="w-10 h-10 rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin" />
    </div>
  );

  if (onboarding) return <OnboardingView onDone={finishOnboarding} onSkip={finishOnboarding} />;

  const pending = leads.filter(l => l.status === 'pending').length;

  return (
    <>
      <Helmet><title>Broker dashboard | Property Hub Uganda</title><meta name="robots" content="noindex, nofollow" /></Helmet>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My properties</h1>
            <p className="text-sm text-slate-500 num">{rows.length} listing{rows.length === 1 ? '' : 's'} · {pending} lead{pending === 1 ? '' : 's'} awaiting your decision</p>
          </div>
          <button onClick={async () => { await supabase.auth.signOut(); navigate('/broker'); }}
            className="text-sm font-semibold text-rose-500 hover:underline"><i className="fas fa-power-off mr-1" />Sign out</button>
        </div>

        {error && <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-exclamation mr-2" />{error}</div>}
        {toast && <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm"><i className="fas fa-circle-check mr-2" />{toast}</div>}

        <DashboardToolbar
          wallet={wallet} active={panel}
          onPanel={p => setPanel(cur => cur === p ? null : p)}
          onRefresh={load} onHelp={() => setOnboarding(true)} onTopUp={() => setTopUp(true)}
        />

        {panel === 'profile' && <ProfileForm userId={user.id} onClose={() => setPanel(null)} />}
        {panel === 'verify' && <VerificationPanel properties={rows} userId={user.id} onSuccess={() => { load(); flash('Verification submitted'); }} onClose={() => setPanel(null)} />}
        {panel === 'leads' && <LeadsPanel leads={leads} userId={user.id} wallet={wallet} onRefresh={load} onClose={() => setPanel(null)} />}
        {panel === 'add' && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 mb-6 flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-indigo-900 font-semibold">Add a listing with a specific title, the price, the area and 2–3 photos.</p>
            <button onClick={() => { setAdding(true); setPanel(null); }} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl">Open the form</button>
          </div>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map(i => <div key={i} className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse" />)}
          </div>
        ) : rows.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
            <i className="fas fa-house-circle-plus text-4xl text-slate-300 block mb-4" />
            <h2 className="font-bold text-slate-800 text-lg">No listings yet</h2>
            <p className="text-slate-500 text-sm mt-2 mb-6">Brokers with two or more listings receive four times more serious enquiries.</p>
            <button onClick={() => setAdding(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl">Add your first property</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rows.map(p => (
              <PropertyCard key={p.id} property={p} dashboard
                onEdit={() => setEditing(p)}
                onPause={() => pause(p)}
                onDelete={() => remove(p)}
                onBoost={boost}
                onVerify={() => setPanel('verify')}
              />
            ))}
          </div>
        )}
      </div>

      <AddPropertyModal open={adding} onClose={() => setAdding(false)} userId={user.id}
        onSuccess={() => { setAdding(false); load(); flash('Submitted for free verification'); }} />
      <EditPropertyModal property={editing} onClose={() => setEditing(null)}
        onSuccess={() => { setEditing(null); load(); flash('Listing updated'); }} />
      <TopUpModal open={topUp} onClose={() => setTopUp(false)} userId={user.id}
        onSuccess={() => { setTopUp(false); load(); flash('Wallet topped up'); }} />
    </>
  );
}
