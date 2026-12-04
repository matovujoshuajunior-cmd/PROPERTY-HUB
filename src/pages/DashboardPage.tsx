import { useEffect, useState } from 'react';
import { SEO } from '../components/SEO';
import { PropertyCard } from '../components/PropertyCard';
import { useAuth } from '../context/AuthContext';
import { fetchMyListings, fetchMyLeads, unlockLead, Property, Lead, formatPrice } from '../lib/api';

export default function DashboardPage() {
  const { user, walletBalance, refreshWallet } = useAuth();
  const [listings, setListings] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'listings' | 'leads'>('listings');

  useEffect(() => {
    if (!user) return;
    Promise.all([fetchMyListings(user.id), fetchMyLeads()])
      .then(([l, ld]) => {
        setListings(l);
        setLeads(ld);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  async function handleUnlock(leadId: string) {
    try {
      const result = await unlockLead(leadId);
      if (result?.success) {
        alert(`Lead unlocked. Visitor: ${result.visitor_name}`);
        await refreshWallet();
        if (user) {
          const fresh = await fetchMyLeads();
          setLeads(fresh);
        }
      }
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown'));
    }
  }

  if (!user) return null;

  return (
    <>
      <SEO title="Broker Dashboard | Property Hub" description="Manage your listings and leads." noindex />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-bold">My Properties</h1>
          <div className="bg-slate-800 text-white px-4 py-2 rounded-full text-sm font-semibold">
            Wallet: <span className="text-emerald-400">{formatPrice(walletBalance)}</span>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('listings')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === 'listings' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200'
            }`}
          >
            Listings ({listings.length})
          </button>
          <button
            onClick={() => setTab('leads')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === 'leads' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200'
            }`}
          >
            Leads ({leads.length})
          </button>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : tab === 'listings' ? (
          listings.length === 0 ? (
            <p className="text-slate-500">No listings yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )
        ) : leads.length === 0 ? (
          <p className="text-slate-500">No leads yet.</p>
        ) : (
          <div className="space-y-3">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 flex-wrap"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800">
                    {lead.lead_type === 'hot' && <span className="text-red-500 mr-1">🔥</span>}
                    Lead · {lead.lead_type}
                  </p>
                  <p className="text-sm text-slate-500">
                    Status: {lead.status} · Score: {lead.total_score}/12
                  </p>
                </div>
                {lead.status === 'pending' ? (
                  <button
                    onClick={() => handleUnlock(lead.id)}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-emerald-700"
                  >
                    Unlock · {formatPrice(lead.cost)}
                  </button>
                ) : (
                  <span className="text-sm text-emerald-600 font-semibold">
                    <i className="fas fa-check-circle mr-1" /> {lead.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
