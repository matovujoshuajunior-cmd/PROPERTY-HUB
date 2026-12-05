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
}

export interface Lead {
  id: string;
  property_id: string;
  broker_id: string;
  visitor_name: string;
  visitor_email: string;
  visitor_whatsapp: string;
  lead_type: 'hot' | 'warm' | 'cold';
  total_score: number;
  cost: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  approved_at?: string | null;
  created_at: string;
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  h1: string;
  meta_description: string;
  content: string;
  page_type: string;
  location?: string;
  is_active: boolean;
}

export async function fetchRankedProperties(limit = 12, offset = 0) {
  const { data, error } = await supabase
    .from('properties')
    .select('*, broker:profiles(*)')
    .eq('is_paused', false)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return (data ?? []) as Property[];
}

export async function fetchPropertyById(id: string) {
  const { data, error } = await supabase
    .from('properties')
    .select('*, broker:profiles(*)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as Property;
}

export async function fetchBrokerById(id: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as Broker;
}

export async function fetchBrokerListings(brokerId: string) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('owner_id', brokerId)
    .eq('is_paused', false);
  if (error) throw error;
  return (data ?? []) as Property[];
}

export async function fetchGuides() {
  const { data, error } = await supabase
    .from('seo_pages')
    .select('*')
    .eq('is_active', true);
  if (error) throw error;
  return (data ?? []) as Guide[];
}

export async function fetchGuideBySlug(slug: string) {
  const { data, error } = await supabase
    .from('seo_pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  return data as Guide | null;
}

export async function fetchMyListings(userId: string) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Property[];
}

export async function fetchMyLeads() {
  const { data, error } = await supabase
    .from('lead_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Lead[];
}

export async function unlockLead(leadId: string) {
  const { data, error } = await supabase.rpc('unlock_lead_atomic', {
    p_lead_id: leadId,
  });
  if (error) throw error;
  return data;
}

export async function submitProperty(payload: {
  title: string;
  price_amount: number;
  property_type: string;
  address: string;
  media_urls: string[];
}) {
  const { data, error } = await supabase.from('properties').insert({
    title: payload.title,
    price_amount: payload.price_amount,
    property_type: payload.property_type,
    address: payload.address,
    media_urls: payload.media_urls,
    verification_status: 'pending',
  }).select().single();
  if (error) throw error;
  return data as Property;
}

// Replace the old formatPrice function with this one
export function formatPrice(price: number | string | null | undefined): string {
  // Convert to number safely. If it's NaN or undefined, return a fallback
  const num = Number(price);
  if (isNaN(num) || num === 0) {
    return 'Price on request';
  }
  return num.toLocaleString() + ' UGX';
}

export function isTrustedBroker(broker: Broker | null | undefined) {
  if (!broker) return false;
  return (
    (broker.average_rating ?? 0) >= 4 &&
    (broker.review_count ?? 0) >= 10 &&
    (broker.lead_score ?? 0) >= 20
  );
}
