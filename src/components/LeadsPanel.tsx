import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatPrice, type Lead } from '../lib/api';

interface LeadsPanelProps {
  leads: Lead[];
  loading: boolean;
  walletBalance: number;
  onRefresh: () => void;
  onUnlock: () => void;
  onClose: () => void;
}

export default function LeadsPanel({ leads, loading, walletBalance, onRefresh, onUnlock, onClose }: LeadsPanelProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const visibleLeads = leads.filter(l => l.status !== 'rejected');

  const handleUnlock = async (lead: Lead) => {
    if (!confirm(`Unlock this lead for ${lead.cost.toLocaleString()} UGX?`)) return;
    setActionLoading(lead.id);
    try {
      // Deduct wallet
      const { error: walletError } = await supabase.rpc('deduct_wallet', {
        p_user_id: lead.broker_id,
        p_amount: lead.cost,
        p_type: 'lead_unlock',
        p_reference: lead.id,
        p_description: 'Lead unlock'
      });
      if (walletError) throw new Error(walletError.message || 'Insufficient wallet balance');

      // Update lead
      const { error } = await supabase.from('lead_requests').update({
        status: 'approved',
        approved_at: new Date().toISOString(),
        unlocked_at: new Date().toISOString(),
        follow_up_sent: false
      }).eq('id', lead.id);
      if (error) throw error;

      alert(`✅ Lead unlocked!\nVisitor: ${lead.visitor_name}`);
      await onUnlock();
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (lead: Lead) => {
    if (!confirm('Reject this lead?')) return;
    setActionLoading(lead.id);
    try {
      await supabase.from('lead_requests').update({ status: 'rejected' }).eq('id', lead.id);
      onRefresh();
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewContact = async (lead: Lead) => {
    alert(`Contact Details:\n\nName: ${lead.visitor_name}\nEmail: ${lead.visitor_email}\nWhatsApp: ${lead.visitor_whatsapp}\nUnlocked: ${lead.unlocked_at ? new Date(lead.unlocked_at).toLocaleString() : '—'}`);
  };

  const handleRemove = async (lead: Lead) => {
    if (!confirm('Remove this lead permanently?')) return;
    setActionLoading(lead.id);
    try {
      await supabase.from('lead_requests').delete().eq('id', lead.id);
      onRefresh();
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const getFollowUpBadge = (lead: Lead) => {
    if (lead.status !== 'approved' || !lead.approved_at) return null;
    if (lead.follow_up_sent) {
      return <span className="bg-violet-100 text-violet-800 text-[10px] font-bold px-2 py-0.5 rounded-full"><i className="fas fa-check mr-1" />Follow-up sent</span>;
    }
    const daysLeft = Math.max(0, 3 - Math.floor((Date.now() - new Date(lead.approved_at).getTime()) / 86400000));
    return <span className="bg-violet-100 text-violet-800 text-[10px] font-bold px-2 py-0.5 rounded-full"><i className="fas fa-clock mr-1" />Follow-up in {daysLeft}d</span>;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-lg text-slate-900">📨 My Leads</h4>
        <div className="flex gap-2">
          <button onClick={onRefresh} className="text-xs bg-slate-100 px-3 py-1 rounded-full hover:bg-slate-200">
            <i className="fas fa-sync-alt mr-1" />Refresh
          </button>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : visibleLeads.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-500">No leads yet.</div>
      ) : (
        <div className="space-y-2">
          {visibleLeads.map(lead => {
            const isPending = lead.status === 'pending';
            const isApproved = lead.status === 'approved';
            const statusLabel = isApproved ? '✅ Unlocked' : isPending ? '⏳ Pending' : '⏰ Expired';
            const statusCls = isApproved ? 'bg-emerald-100 text-emerald-800' :
                             isPending ? 'bg-amber-100 text-amber-800' :
                             'bg-slate-100 text-slate-600';

            return (
              <div key={lead.id} className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {lead.properties?.title || 'Unknown property'}
                    {lead.lead_type === 'hot' && <span className="text-red-500 text-xs ml-2">🔥 Hot</span>}
                    <span className="text-xs text-slate-400 ml-2">({lead.lead_type})</span>
                  </p>
                  {getFollowUpBadge(lead)}
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusCls}`}>{statusLabel}</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {isPending && (
                    <>
                      <button onClick={() => handleUnlock(lead)} disabled={actionLoading === lead.id}
                        className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full hover:bg-emerald-600 disabled:opacity-60">
                        <i className="fas fa-unlock mr-1" />Unlock · {lead.cost.toLocaleString()} UGX
                      </button>
                      <button onClick={() => handleReject(lead)} disabled={actionLoading === lead.id}
                        className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-full hover:bg-red-600 disabled:opacity-60">
                        Reject
                      </button>
                    </>
                  )}
                  {isApproved && (
                    <>
                      <button onClick={() => handleViewContact(lead)} className="text-xs text-blue-600 font-medium hover:underline">
                        <i className="fas fa-eye mr-1" />View Contact
                      </button>
                      <button onClick={() => handleRemove(lead)} disabled={actionLoading === lead.id}
                        className="text-xs text-red-500 font-medium hover:underline disabled:opacity-60">
                        <i className="fas fa-trash mr-1" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
