import { supabase } from './supabase';

// Pricing configuration - matches your original
const LEAD_RATE_PER_150K = { hot: 5000, warm: 3250, cold: 1750 };
const GUESTHOUSE_LEAD_PERCENT = 0.04;
const LEAD_RATE_UNIT = 150000;

export function calculateLeadCost(price: number, leadType: 'hot' | 'warm' | 'cold', propertyType: string): number {
  price = Number(price) || 0;
  if (propertyType === 'guesthouse') {
    return Math.round(price * GUESTHOUSE_LEAD_PERCENT);
  }
  const units = Math.max(1, Math.ceil(price / LEAD_RATE_UNIT));
  return units * (LEAD_RATE_PER_150K[leadType] || LEAD_RATE_PER_150K.warm);
}

export async function getWalletBalance(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from('profiles')
    .select('wallet_balance')
    .eq('id', userId)
    .single();
  
  if (error) return 0;
  return data?.wallet_balance || 0;
}
export async function checkAndExpireOldLeads() {
  const now = new Date();
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const { error } = await supabase
    .from('lead_requests')
    .update({ status: 'expired' })
    .eq('status', 'pending')
    .lt('created_at', twentyFourHoursAgo.toISOString());

  if (error) {
    console.error('Failed to expire old leads:', error);
  }
}

export async function submitLeadRequest(data: {
  property_id: string;
  broker_id: string;
  visitor_name: string;
  visitor_email: string;
  visitor_whatsapp: string;
  quiz_answers: Record<string, number>;
  total_score: number;
  lead_type: 'hot' | 'warm' | 'cold';
  property_price: number;
  property_type: string;
}) {
  // Check for duplicate (1-hour cooldown)
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { data: existing } = await supabase
    .from('lead_requests')
    .select('id')
    .eq('property_id', data.property_id)
    .eq('visitor_email', data.visitor_email)
    .gte('created_at', oneHourAgo)
    .limit(1);
  
  if (existing && existing.length > 0) {
    throw new Error('You already requested this property less than an hour ago. Please wait for the broker\'s response.');
  }
  
  const cost = calculateLeadCost(data.property_price, data.lead_type, data.property_type);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  
  const { data: lead, error } = await supabase
    .from('lead_requests')
    .insert({
      property_id: data.property_id,
      broker_id: data.broker_id,
      visitor_name: data.visitor_name,
      visitor_email: data.visitor_email,
      visitor_whatsapp: data.visitor_whatsapp,
      quiz_answers: data.quiz_answers,
      total_score: data.total_score,
      lead_type: data.lead_type,
      cost: cost,
      status: 'pending',
      expires_at: expiresAt
    })
    .select()
    .single();
  
  if (error) throw error;
  return lead;
}

export async function unlockLead(leadId: string, userId: string) {
  // Get lead details
  const { data: lead, error: leadError } = await supabase
    .from('lead_requests')
    .select('*')
    .eq('id', leadId)
    .eq('broker_id', userId)
    .single();
  
  if (leadError || !lead) throw new Error('Lead not found');
  if (lead.status !== 'pending') throw new Error('Lead is not pending');
  
  // Deduct wallet
  const { error: walletError } = await supabase.rpc('deduct_wallet', {
    p_user_id: userId,
    p_amount: lead.cost,
    p_type: 'lead_unlock',
    p_reference: leadId,
    p_description: 'Lead unlock'
  });
  
  if (walletError) throw new Error(walletError.message || 'Insufficient wallet balance');
  
  // Update lead status
  const { data: updated, error: updateError } = await supabase
    .from('lead_requests')
    .update({
      status: 'approved',
      approved_at: new Date().toISOString(),
      unlocked_at: new Date().toISOString(),
      follow_up_sent: false
    })
    .eq('id', leadId)
    .select()
    .single();
  
  if (updateError) throw updateError;
  return updated;
}

export async function getMyLeads(userId: string) {
  const { data, error } = await supabase
    .from('lead_requests')
    .select('*, properties(title, address, price_amount, property_type)')
    .eq('broker_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}
