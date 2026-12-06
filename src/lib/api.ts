import { supabase } from './supabase';

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  price_amount: number;
  property_type: 'rental' | 'property' | 'guesthouse';
  address: string;
  media_urls: string[] | null;
  verification_status: 'pending' | 'approved' | 'rejected';
  is_paused: boolean;
  created_at: string;
  description?: string;
  broker?: Broker | null;
}

export interface Broker {
  id: string;
  business_name: string;
  average_rating: number;
  review_count: number;
  lead_score: number;
  phone?: string;
  email?: string;
  is_admin?: boolean;
  report_count?: number;
}

export interface Lead {
  id: string;
  property_id: string;
  broker_id: string;
  visitor_name: string;
  visitor_email: string;
  visitor_whatsapp: string;
  quiz_answers?: Record<string, number>;
  lead_type: 'hot' | 'warm' | 'cold';
  total_score: number;
  cost: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  approved_at?: string | null;
  unlocked_at?: string | null;
  follow_up_sent?: boolean;
  created_at: string;
  properties?: { title: string; address: string; price_amount: number; property_type: string };
}

export function formatPrice(price: number | string | null | undefined): string {
  const num = Number(price);
  if (isNaN(num) || num === 0) return 'Price on request';
  return num.toLocaleString() + ' UGX';
}

export function isTrustedBroker(broker: Broker | null | undefined) {
  if (!broker) return false;
  return (
    (broker.average_rating ?? 0) >= 4 &&
    (broker.review_count ?? 0) >= 10 &&
    (broker.lead_score ?? 0) >= 20 &&
    (broker.report_count ?? 0) < 3
  );
}

// ✅ ADDED: This was missing and caused the build error
export async function fetchPropertyById(id: string): Promise<Property | null> {
  const { data, error } = await supabase
    .from('properties')
    .select('*, broker:profiles(*)')
    .eq('id', id)
    .single();
  
  if (error) return null;
  return data as Property;
}

export async function fetchBrokerById(id: string): Promise<Broker | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (error) return null;
  return data as Broker;
}

export async function fetchBrokerListings(brokerId: string): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*, broker:profiles(*)')
    .eq('owner_id', brokerId)
    .eq('is_paused', false)
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data ?? []) as Property[];
}

export async function fetchMyListings(userId: string): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*, broker:profiles(*)')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });
  if (error) { console.error(error); return []; }
  return (data ?? []) as Property[];
}

export async function fetchMyLeads(): Promise<Lead[]> {
  const { data, error } = await supabase.rpc('get_my_broker_leads');
  if (error) { console.error(error); return []; }
  return (data ?? []) as Lead[];
}

export async function unlockLead(leadId: string) {
  const { data, error } = await supabase.rpc('unlock_lead_atomic', { p_lead_id: leadId });
  if (error) throw error;
  return data;
}

export async function rejectLead(leadId: string) {
  const { error } = await supabase.from('lead_requests').update({ status: 'rejected' }).eq('id', leadId);
  if (error) throw error;
}

export async function removeLead(leadId: string) {
  const { error } = await supabase.from('lead_requests').delete().eq('id', leadId);
  if (error) throw error;
}

export async function pauseProperty(propertyId: string, pause: boolean) {
  const { error } = await supabase.from('properties').update({ is_paused: pause }).eq('id', propertyId);
  if (error) throw error;
}

export async function deleteProperty(propertyId: string) {
  const { error } = await supabase.from('properties').delete().eq('id', propertyId);
  if (error) throw error;
}

export async function updateProperty(propertyId: string, updates: Partial<Property>) {
  const { error } = await supabase.from('properties').update(updates).eq('id', propertyId);
  if (error) throw error;
}

export async function boostBroker(brokerId: string) {
  const { error } = await supabase.rpc('increment_lead_score', { broker_id: brokerId, amount: 5 });
  if (error) throw error;
}

export async function updateProfile(userId: string, updates: { business_name?: string; phone?: string }) {
  const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
  if (error) throw error;
}

export async function getWalletBalance(userId: string): Promise<number> {
  const { data, error } = await supabase.from('profiles').select('wallet_balance').eq('id', userId).single();
  if (error) return 0;
  return data?.wallet_balance || 0;
}

export async function submitProperty(payload: {
  title: string;
  price_amount: number;
  property_type: string;
  address: string;
  media_urls: string[];
  owner_id: string;
}) {
  const { data, error } = await supabase.from('properties').insert({
    title: payload.title,
    price_amount: payload.price_amount,
    property_type: payload.property_type,
    address: payload.address,
    media_urls: payload.media_urls,
    owner_id: payload.owner_id,
    verification_status: 'pending',
    is_paused: false,
  }).select().single();
  if (error) throw error;
  return data as Property;
}
