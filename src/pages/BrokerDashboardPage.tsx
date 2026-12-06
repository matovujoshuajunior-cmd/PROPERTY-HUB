import { useEffect, useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { fetchMyListings, fetchMyLeads, getWalletBalance, type Property, type Lead } from '../lib/api';
import DashboardToolbar from '../components/DashboardToolbar';
import PropertyCard from '../components/PropertyCard';
import AddPropertyForm from '../components/AddPropertyForm';
import EditPropertyModal from '../components/EditPropertyModal';
import VerificationPanel from '../components/VerificationPanel';
import LeadsPanel from '../components/LeadsPanel';
import ProfileForm from '../components/ProfileForm';
import OnboardingView from '../components/OnboardingView';

export default function BrokerDashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [myLeads, setMyLeads] = useState<Lead[]>([]);
  const [loadingProps, setLoadingProps] = useState(true);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // Panel visibility
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [showLeads, setShowLeads] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Modals
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
      if (!data.session) navigate('/broker');
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) navigate('/broker');
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const loadWallet = useCallback(async () => {
    if (!session?.user?.id) return;
    const balance = await getWalletBalance(session.user.id);
    setWalletBalance(balance);
  }, [session]);

  const loadProperties = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoadingProps(true);
    const props = await fetchMyListings(session.user.id);
    setMyProperties(props);
    setLoadingProps(false);
  }, [session]);

  const loadLeads = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoadingLeads(true);
    const leads = await fetchMyLeads();
    setMyLeads(leads);
    setLoadingLeads(false);
  }, [session]);

  useEffect(() => {
    if (session?.user?.id) {
      loadWallet();
      loadProperties();
      loadLeads();
      // Check if onboarding seen
      const seen = localStorage.getItem('ph_onboarding_seen_' + session.user.id);
      if (!seen) setShowOnboarding(true);
    }
  }, [session, loadWallet, loadProperties, loadLeads]);

  // Real-time updates
  useEffect(() => {
    if (!session?.user?.id) return;
    const channel = supabase
      .channel('dashboard-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, () => {
        loadProperties();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lead_requests' }, () => {
        loadLeads();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session, loadProperties, loadLeads]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/broker');
  };

  const handlePause = async (propertyId: string, currentPaused: boolean) => {
    if (!confirm(currentPaused ? 'Resume this property?' : 'Pause this property?')) return;
    try {
      const { error } = await supabase.from('properties').update({ is_paused: !currentPaused }).eq('id', propertyId);
      if (error) throw error;
      await loadProperties();
    } catch (e: any) { alert('Error: ' + e.message); }
  };

  const handleDelete = async (propertyId: string) => {
    if (!confirm('Delete this property permanently?')) return;
    try {
      const { error } = await supabase.from('properties').delete().eq('id', propertyId);
      if (error) throw error;
      await loadProperties();
    } catch (e: any) { alert('Error: ' + e.message); }
  };

  const handleBoost = async () => {
    if (!session?.user?.id) return;
    try {
      const { error } = await supabase.rpc('increment_lead_score', { broker_id: session.user.id, amount: 5 });
      if (error) throw error;
      alert('🚀 Boosted! Your listings will rank higher.');
    } catch (e: any) { alert('Error: ' + e.message); }
  };

  const handleOnboardingDone = () => {
    if (session?.user?.id) {
      localStorage.setItem('ph_onboarding_seen_' + session.user.id, '1');
    }
    setShowOnboarding(false);
  };

  if (!ready) {
    return <div className="max-w-5xl mx-auto px-4 py-12 text-center">Loading dashboard...</div>;
  }

  if (!session) return null;

  if (showOnboarding) {
    return <OnboardingView onDone={handleOnboardingDone} onSkip={handleOnboardingDone} />;
  }

  return (
    <>
      <Helmet><title>Broker Dashboard | Property Hub Uganda</title></Helmet>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">📋 My Properties</h2>
          <button onClick={handleSignOut} className="text-sm text-red-500 font-medium hover:underline">
            <i className="fas fa-sign-out-alt mr-1" />Sign Out
          </button>
        </div>

        <DashboardToolbar
          walletBalance={walletBalance}
          onRefreshWallet={loadWallet}
          onEditProfile={() => { setShowProfile(!showProfile); setShowAddProperty(false); setShowVerification(false); setShowLeads(false); }}
          onAddProperty={() => { setShowAddProperty(!showAddProperty); setShowProfile(false); setShowVerification(false); setShowLeads(false); }}
          onVerification={() => { setShowVerification(!showVerification); setShowProfile(false); setShowAddProperty(false); setShowLeads(false); }}
          onLeads={() => { setShowLeads(!showLeads); setShowProfile(false); setShowAddProperty(false); setShowVerification(false); }}
          onHelp={() => setShowOnboarding(true)}
          onTopUp={() => document.getElementById('topup-modal-trigger')?.click()}
        />

        {showProfile && (
          <ProfileForm
            userId={session.user.id}
            onClose={() => setShowProfile(false)}
          />
        )}

        {showAddProperty && (
          <AddPropertyForm
            userId={session.user.id}
            walletBalance={walletBalance}
            onSuccess={() => { setShowAddProperty(false); loadProperties(); loadWallet(); }}
            onClose={() => setShowAddProperty(false)}
          />
        )}

        {showVerification && (
          <VerificationPanel
            properties={myProperties}
            walletBalance={walletBalance}
            onSuccess={() => { loadProperties(); loadWallet(); }}
            onClose={() => setShowVerification(false)}
          />
        )}

        {showLeads && (
          <LeadsPanel
            leads={myLeads}
            loading={loadingLeads}
            walletBalance={walletBalance}
            onRefresh={loadLeads}
            onUnlock={async () => { await loadLeads(); await loadWallet(); }}
            onClose={() => setShowLeads(false)}
          />
        )}

        <h3 className="font-semibold text-slate-800 mb-4 mt-6">Your Listings ({myProperties.length})</h3>

        {loadingProps ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-2xl border border-slate-200 h-80 animate-pulse" />)}
          </div>
        ) : myProperties.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <i className="fas fa-house-circle-xmark text-5xl text-slate-300 mb-4"></i>
            <h3 className="font-semibold text-slate-800 text-lg">No properties yet</h3>
            <p className="text-slate-500 text-sm mt-2">Click "Add Property" above to list your first space.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myProperties.map(p => (
              <PropertyCard
                key={p.id}
                property={p}
                showDashboardMode={true}
                onEdit={() => setEditingProperty(p)}
                onBoost={handleBoost}
                onPause={() => handlePause(p.id, p.is_paused)}
                onDelete={() => handleDelete(p.id)}
                onRequestVerification={() => {
                  setShowVerification(true);
                  setShowAddProperty(false);
                  setShowProfile(false);
                  setShowLeads(false);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {editingProperty && (
        <EditPropertyModal
          property={editingProperty}
          onClose={() => setEditingProperty(null)}
          onSuccess={() => { setEditingProperty(null); loadProperties(); }}
        />
      )}
    </>
  );
}
