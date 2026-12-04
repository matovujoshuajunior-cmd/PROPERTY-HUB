import { supabase } from './supabase';

export interface Property {
  id: string;
  title: string;
  price_amount: number;
  property_type: 'rental' | 'property' | 'guesthouse';
  address: string;
  media_urls: string[];
  verification_status: 'pending' | 'approved' | 'rejected';
  is_paused: boolean;
  created_at: string;
  owner_id: string;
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
}

export async function fetchRankedProperties(limit = 12, offset = 0) {
  const { data, error } = await supabase
    .from('ranked_properties')
    .select('*')
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return data as Property[];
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

export async function fetchGuides() {
  const { data, error } = await supabase
    .from('seo_pages')
    .select('*')
    .eq('is_active', true)
    .eq('page_type', 'guide');

  if (error) throw error;
  return data;
}

export async function fetchGuideBySlug(slug: string) {
  const { data, error } = await supabase
    .from('seo_pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data;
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
  const { data, error } = await supabase.rpc('submit_property_atomic', {
    p_title: payload.title,
    p_price: payload.price_amount,
    p_type: payload.property_type,
    p_address: payload.address,
    p_media: payload.media_urls,
  });

  if (error) throw error;
  return data;
}
