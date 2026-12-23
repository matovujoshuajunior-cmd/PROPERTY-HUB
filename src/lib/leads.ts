import { supabase } from './supabase';

export type UnlockResult = {
  cost: number;
  used_free_credit: boolean;
  visitor_name: string;
  visitor_email: string;
  visitor_whatsapp: string;
  property_id: string;
  balance: number;
};

function raise(e: any): never {
  const msg = e?.message || 'Something went wrong.';
  if (e?.code === 'PGRST202' || e?.code === '42883' || /function .* does not exist/i.test(msg)) {
    throw new Error('Backend function missing — run the security-core SQL migration in Supabase.');
  }
  if (e?.status === 401 || e?.code === 'PGRST301' || /jwt|token expired/i.test(msg)) {
    supabase.auth.signOut({ scope: 'local' });
    throw new Error('Your session expired. Please sign in again.');
  }
  throw new Error(msg);
}

/** Every helper below works with OR without a userId — it resolves the session itself. */
export async function resolveUserId(userId?: string): Promise<string> {
  if (userId) return userId;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) throw new Error('Sign in first.');
  return data.user.id;
}

export async function unlockLead(leadId: string): Promise<UnlockResult> {
  if (!leadId) throw new Error('Lead id is required.');
  const { data, error } = await supabase.rpc('unlock_lead', { p_lead_id: leadId });
  if (error) raise(error);
  return data as UnlockResult;
}

export async function rejectLead(leadId: string): Promise<void> {
  if (!leadId) throw new Error('Lead id is required.');
  const { error } = await supabase.rpc('reject_lead', { p_lead_id: leadId });
  if (error) raise(error);
}

export async function fetchMyLeads(userId?: string) {
  const uid = await resolveUserId(userId);
  const { data, error } = await supabase.rpc('get_my_broker_leads', {});
  if (error) raise(error);
  const leads = (data || []) as any[];
  const ids = [...new Set(leads.map((l) => l.property_id).filter(Boolean))];
  let map: Record<string, any> = {};
  if (ids.length) {
    const { data: ps } = await supabase
      .from('properties')
      .select('id,title,address,price_amount,property_type')
      .in('id', ids);
    (ps || []).forEach((p: any) => { map[p.id] = p; });
  }
  return leads
    .filter((l) => !l.broker_id || l.broker_id === uid)
    .map((l) => ({ ...l, property: map[l.property_id] || null }));
}

export async function fetchMyProperties(userId?: string) {
  const uid = await resolveUserId(userId);
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('owner_id', uid)
    .order('created_at', { ascending: false });
  if (error) raise(error);
  return data || [];
}

export async function fetchWallet(userId?: string) {
  const uid = await resolveUserId(userId);
  const { data, error } = await supabase
    .from('profiles')
    .select('wallet_balance, free_verifications, free_lead_unlocks')
    .eq('id', uid)
    .single();
  if (error) raise(error);
  return {
    wallet_balance: Number(data?.wallet_balance) || 0,
    free_verifications: Number(data?.free_verifications) || 0,
    free_lead_unlocks: Number(data?.free_lead_unlocks) || 0,
  };
}

export async function removeLead(leadId: string, userId?: string) {
  const uid = await resolveUserId(userId);
  const { error } = await supabase
    .from('lead_requests').delete().eq('id', leadId).eq('broker_id', uid);
  if (error) raise(error);
}
