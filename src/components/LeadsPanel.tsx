import { useState } from 'react';
import { supabase, sendEmail, sendSms, waLink, SITE_URL } from '../lib/supabase';
import { formatPrice, type Lead } from '../lib/api';

// Keep in sync with FREE_LEADS_MODE in src/lib/api.ts
const FREE_LEADS = true;

interface Props { leads: Lead[]; userId: string; wallet: number; onRefresh: () => void; onClose: () => void }

export function LeadsPanel({ leads, userId, wallet, onRefresh, onClose }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [contact, setContact] = useState<Lead | null>(null);

  const visible = leads.filter(l => l.status !== 'rejected');

  const unlock = async (l: Lead) => {
    const cost = FREE_LEADS ? 0 : Number(l.cost || 0);

    if (!FREE_LEADS && wallet < cost) {
      setError(`You need ${formatPrice(cost)} in your wallet to unlock this lead.`);
      return;
    }
    const msg = FREE_LEADS
      ? 'Unlock this lead for free? You will see the visitor\'s full contact details.'
      : `Unlock this lead for ${formatPrice(cost)}?`;
    if (!confirm(msg)) return;

    setBusyId(l.id); setError(null);
    try {
      if (!FREE_LEADS) {
        const { error: wErr } = await supabase.rpc('deduct_wallet', {
          p_user_id: userId, p_amount: cost, p_type: 'lead_unlock',
          p_reference: l.id, p_description: 'Lead unlock'
        });
        if (wErr) throw new Error(wErr.message || 'Wallet deduction failed');
      }

      const { error: uErr } = await supabase.from('lead_requests').update({
        status: 'approved',
        approved_at: new Date().toISOString(),
        unlocked_at: new Date().toISOString(),
        follow_up_sent: false,
        cost
      }).eq('id', l.id).eq('broker_id', userId);

      if (uErr) {
        if (!FREE_LEADS) {
          await supabase.rpc('add_to_wallet', {
            p_user_id: userId, p_amount: cost, p_type: 'refund',
            p_reference: l.id, p_description: 'Refund — unlock failed'
          });
        }
        throw uErr;
      }

      const { data: me } = await supabase.from('profiles')
        .select('business_name,phone,email').eq('id', userId).maybeSingle();
      const p = l.properties;
      const link = waLink(me?.phone);

      if (l.visitor_email) {
        await sendEmail(l.visitor_email, '🎉 Your request was approved',
          `Hello ${l.visitor_name},\n\nYour request for "${p?.title || 'the property'}" was APPROVED.\n\n` +
          `Broker: ${me?.business_name || 'Your broker'}\nPhone: ${me?.phone || '—'}\n` +
          (link ? `WhatsApp: ${link}\n` : '') +
          `\nNext steps:\n1. Message the broker now.\n2. Agree a viewing time.\n` +
          `3. View the property in person before any payment.\n4. Pay only after a written agreement.\n\n` +
          `— Property Hub\n${SITE_URL}`);
      }
      if (l.visitor_whatsapp) {
        await sendSms(l.visitor_whatsapp, `Approved! Broker: ${me?.business_name || 'Broker'}. ${link ? 'Chat: ' + link : ''}`);
      }

      setContact({ ...l, status: 'approved', cost });
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Could not unlock this lead.');
    } finally { setBusyId(null); }
  };

  const reject = async (l: Lead) => {
    if (!confirm('Reject this lead? The visitor will be told you could not take their request.')) return;
    setBusyId(l.id); setError(null);
    try {
      const { error: rErr } = await supabase.from('lead_requests')
        .update({ status: 'rejected' }).eq('id', l.id).eq('broker_id', userId);
      if (rErr) throw rErr;

      if (l.visitor_email) {
        const area = (l.properties?.address || 'Kampala').split(',')[0].trim();
        await sendEmail(l.visitor_email, 'About your property request',
          `Hello ${l.visitor_name},\n\nThe broker could not take your request for "${l.properties?.title || 'the property'}".\n` +
          `It may already be taken.\n\nSee similar options in ${area}:\n${SITE_URL}/properties?q=${encodeURIComponent(area)}\n\n— Property Hub`);
      }
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Could not reject this lead.');
    } finally { setBusyId(null); }
  };

  const remove = async (l: Lead) => {
    if (!confirm('Remove this lead from your list?')) return;
    setBusyId(l.id);
    const { error: dErr } = await supabase.from('lead_requests')
      .delete().eq('id', l.id).eq('broker_id', userId);
    setBusyId(null);
    if (dErr) { setError(dErr.message); return; }
    onRefresh();
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-slate-900"><i className="fas fa-bolt text-rose-500 mr-2" />My leads</h3>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200"><i className="fas fa-rotate mr-1" />Refresh</button>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close panel"><i className="fas fa-xmark" /></button>
        </div>
      </div>

      {FREE_LEADS && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm">
          <i className="fas fa-gift mr-2" /><strong>Launch offer:</strong> every lead is free to unlock right now — no wallet top-up needed.
        </div>
      )}

      {error && <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">{error}</div>}

      {contact && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-bold text-emerald-900 text-sm mb-1">Contact unlocked</div>
              <div className="text-sm text-emerald-900 space-y-0.5">
                <div><strong>{contact.visitor_name}</strong></div>
                <div>{contact.visitor_email}</div>
                <div className="num">{contact.visitor_whatsapp}</div>
              </div>
              {waLink(contact.visitor_whatsapp) && (
                <a href={waLink(contact.visitor_whatsapp)} target="_blank" rel="noreferrer"
                  className="inline-block mt-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-full">
                  <i className="fab fa-whatsapp mr-1" />Open WhatsApp
                </a>
              )}
            </div>
            <button onClick={() => setContact(null)} className="text-emerald-700 hover:text-emerald-900" aria-label="Dismiss"><i className="fas fa-xmark" /></button>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="text-center py-10 text-slate-500">
          <i className="fas fa-inbox text-3xl text-slate-300 block mb-3" />
          <p className="text-sm">No leads yet. Verified listings with 3+ photos attract the first enquiries fastest.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map(l => {
            const pending = l.status === 'pending';
            const approved = l.status === 'approved';
            const daysLeft = approved && l.approved_at
              ? Math.max(0, 3 - Math.floor((Date.now() - new Date(l.approved_at).getTime()) / 86400000)) : 0;
            return (
              <div key={l.id} className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex-1 min-w-[170px]">
                  <div className="font-semibold text-slate-900 text-sm line-clamp-1">
                    {l.properties?.title || 'Property'}
                    {l.lead_type === 'hot' && <span className="ml-2 text-rose-500 text-xs">🔥 Hot</span>}
                  </div>
                  <div className="text-xs text-slate-500">
                    {pending ? `${l.visitor_name.split(' ')[0]} *** · contact hidden` : l.visitor_name} · {l.lead_type} · {l.total_score}/12
                  </div>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${approved ? 'bg-emerald-100 text-emerald-800' : pending ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                  {approved ? 'Unlocked' : pending ? 'Pending' : 'Expired'}
                </span>
                {approved && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-100 text-violet-800">
                    {l.follow_up_sent ? 'Follow-up sent' : `Follow-up in ${daysLeft}d`}
                  </span>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  {pending && (
                    <>
                      <button onClick={() => unlock(l)} disabled={busyId === l.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-full disabled:opacity-60">
                        <i className="fas fa-unlock mr-1" />{FREE_LEADS ? 'Unlock · Free' : `Unlock · ${formatPrice(l.cost)}`}
                      </button>
                      <button onClick={() => reject(l)} disabled={busyId === l.id}
                        className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-3 py-2 rounded-full disabled:opacity-60">Reject</button>
                    </>
                  )}
                  {approved && (
                    <>
                      <button onClick={() => setContact(l)} className="text-xs font-semibold text-sky-600 hover:underline"><i className="fas fa-address-card mr-1" />Contact</button>
                      <button onClick={() => remove(l)} disabled={busyId === l.id} className="text-xs font-semibold text-rose-500 hover:underline"><i className="fas fa-trash" /></button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default LeadsPanel;
