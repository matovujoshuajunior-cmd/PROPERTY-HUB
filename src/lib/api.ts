import { supabase, FALLBACK_IMAGE } from './supabase';

export const FREE_LEADS_MODE = true;
export const DESCRIPTION_MIN_LENGTH = 40;

export interface Broker {
  id: string;
  business_name: string;
  email?: string;
  phone?: string;
  account_type?: string;
  average_rating?: number;
  review_count?: number;
  lead_score?: number;
  wallet_balance?: number;
  report_count?: number;
  is_verified?: boolean;
  is_blocked?: boolean;
  is_admin?: boolean;
  created_at?: string;
}

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  price_amount: number;
  property_type: 'rental' | 'property' | 'guesthouse';
  address: string;
  description?: string;
  media_urls: string[] | null;
  verification_status: 'pending' | 'approved' | 'rejected' | 'unverified';
  is_paused: boolean;
  created_at: string;
  broker?: Broker | null;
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
  expires_at?: string | null;
  follow_up_sent?: boolean;
  follow_up_sent_at?: string | null;
  created_at: string;
  properties?: { title: string; address: string; price_amount: number; property_type: string } | null;
}

export interface Review {
  id: string;
  broker_id: string;
  client_name: string;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  content: string;
  created_at?: string;
}

export const PRICING = {
  verification_fee: 0,
  lead_rate_unit: 150000,
  lead_rate_hot: 5000,
  lead_rate_warm: 3250,
  lead_rate_cold: 1750,
  guesthouse_lead_percent: 0.04
};

let cachedSettings: Record<string, number> | null = null;

export async function loadPricing() {
  if (cachedSettings) return cachedSettings;
  const { data } = await supabase.from('platform_settings').select('key,value');
  const map: Record<string, number> = { ...PRICING };
  (data || []).forEach((r: any) => { if (r.value != null) map[r.key] = Number(r.value); });
  cachedSettings = map;
  return map;
}

export function calculateLeadCost(price: number, leadType: string, propertyType: string, p = PRICING) {
  if (FREE_LEADS_MODE) return 0;
  const v = Number(price) || 0;
  if (propertyType === 'guesthouse') return Math.round(v * p.guesthouse_lead_percent);
  const units = Math.max(1, Math.ceil(v / Math.max(1, p.lead_rate_unit)));
  const rate = leadType === 'hot' ? p.lead_rate_hot : leadType === 'cold' ? p.lead_rate_cold : p.lead_rate_warm;
  return units * rate;
}

export function formatPrice(price: number | string | null | undefined): string {
  const v = Number(price);
  if (!isFinite(v) || v <= 0) return 'Price on request';
  return v.toLocaleString('en-US') + ' UGX';
}

export function typeLabel(t?: string) {
  if (t === 'rental') return 'For Rent';
  if (t === 'guesthouse') return 'Guesthouse';
  return 'For Sale';
}

export function propertyImage(p: any) {
  const m = p?.media_urls;
  if (Array.isArray(m) && m.length && m[0]) return m[0];
  if (typeof m === 'string' && m) return m;
  return FALLBACK_IMAGE;
}

export function isTrustedBroker(b?: Broker | null) {
  if (!b) return false;
  return Number(b.average_rating || 0) >= 4 && Number(b.review_count || 0) >= 10 &&
    Number(b.lead_score || 0) >= 20 && Number(b.report_count || 0) < 3;
}

export function rankScore(p: any, b?: Broker | null) {
  let s = 0;
  if (p.verification_status === 'approved') s += 100;
  else if (p.verification_status === 'pending') s += 30;
  else if (p.verification_status === 'rejected') s -= 50;
  if (b) {
    s += Number(b.average_rating || 0) * 10;
    s += Math.min(Number(b.review_count || 0), 50) * 0.5;
    if (isTrustedBroker(b)) s += 25;
    s += Number(b.lead_score || 0) / 2;
    s -= Number(b.report_count || 0) * 8;
  }
  if (p.created_at) {
    const d = (Date.now() - new Date(p.created_at).getTime()) / 86400000;
    if (d < 7) s += 10; else if (d < 30) s += 5;
  }
  return Math.round(s);
}

export function parsePriceToken(s: string): number | null {
  const t = String(s).trim().toLowerCase().replace(/[,\s]/g, '').replace(/ugx$/, '');
  let m = t.match(/^(\d+(?:\.\d+)?)m$/); if (m) return Math.round(parseFloat(m[1]) * 1e6);
  m = t.match(/^(\d+(?:\.\d+)?)k$/); if (m) return Math.round(parseFloat(m[1]) * 1e3);
  const v = parseInt(t.replace(/[^0-9]/g, ''), 10);
  return isNaN(v) ? null : v;
}

export type SearchPlan =
  | { type: 'all' }
  | { type: 'text'; q: string }
  | { type: 'max'; max: number }
  | { type: 'min'; min: number }
  | { type: 'range'; min: number; max: number };

export function parseSearch(raw: string): SearchPlan {
  const q = String(raw || '').trim();
  if (!q) return { type: 'all' };
  let m = q.match(/^(?:under|below|less than|<)\s*([\d.,]+\s*[kKmM]?)$/i);
  if (m) { const n = parsePriceToken(m[1]); if (n != null) return { type: 'max', max: n }; }
  m = q.match(/^(?:over|above|>)\s*([\d.,]+\s*[kKmM]?)$/i);
  if (m) { const n = parsePriceToken(m[1]); if (n != null) return { type: 'min', min: n }; }
  m = q.match(/^([\d.,]+\s*[kKmM]?)\s*(?:-|–|—|to)\s*([\d.,]+\s*[kKmM]?)$/i);
  if (m) {
    const a = parsePriceToken(m[1]), b = parsePriceToken(m[2]);
    if (a != null && b != null) return { type: 'range', min: Math.min(a, b), max: Math.max(a, b) };
  }
  m = q.match(/^([\d.,]+\s*[kKmM]?)$/);
  if (m) {
    const n = parsePriceToken(m[1]);
    if (n != null && n >= 1000) return { type: 'range', min: Math.round(n * 0.75), max: Math.round(n * 1.25) };
  }
  return { type: 'text', q: q.toLowerCase() };
}

export function applySearch(rows: Property[], plan: SearchPlan) {
  if (plan.type === 'all') return rows;
  if (plan.type === 'text') {
    return rows.filter(p =>
      `${p.title} ${p.address} ${p.description || ''} ${p.broker?.business_name || ''}`.toLowerCase().includes(plan.q)
    );
  }
  if (plan.type === 'max') return rows.filter(p => Number(p.price_amount || 0) <= plan.max);
  if (plan.type === 'min') return rows.filter(p => Number(p.price_amount || 0) >= plan.min);
  return rows.filter(p => {
    const v = Number(p.price_amount || 0);
    return v >= plan.min && v <= plan.max;
  });
}

async function attachBrokers(rows: any[]): Promise<Property[]> {
  const ids = Array.from(new Set(rows.map(r => r.owner_id).filter(Boolean)));
  let map: Record<string, Broker> = {};
  if (ids.length) {
    const { data } = await supabase.from('profiles').select('*').in('id', ids);
    (data || []).forEach((b: any) => { map[b.id] = b; });
    const { data: reps } = await supabase.from('reports').select('broker_id').eq('status', 'pending').in('broker_id', ids);
    const counts: Record<string, number> = {};
    (reps || []).forEach((r: any) => { counts[r.broker_id] = (counts[r.broker_id] || 0) + 1; });
    Object.keys(map).forEach(id => { map[id].report_count = counts[id] || 0; });
  }
  return rows.map(r => ({ ...r, broker: r.broker || map[r.owner_id] || null }));
}

export async function fetchProperties(limit = 200): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties').select('*').eq('is_paused', false)
    .order('created_at', { ascending: false }).limit(limit);
  if (error) return [];
  const rows = await attachBrokers(data || []);
  return rows.sort((a: any, b: any) => rankScore(b, b.broker) - rankScore(a, a.broker));
}

export async function fetchPropertyById(id: string): Promise<Property | null> {
  const { data, error } = await supabase.from('properties').select('*').eq('id', id).maybeSingle();
  if (error || !data) return null;
  const rows = await attachBrokers([data]);
  return rows[0] || null;
}

export async function fetchBrokerById(id: string): Promise<Broker | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  return (data as Broker) || null;
}

export async function fetchBrokerListings(id: string): Promise<Property[]> {
  const { data } = await supabase.from('properties').select('*')
    .eq('owner_id', id).eq('is_paused', false).order('created_at', { ascending: false });
  const rows = await attachBrokers(data || []);
  return rows.sort((a: any, b: any) => rankScore(b, b.broker) - rankScore(a, a.broker));
}

export async function fetchMyListings(userId: string): Promise<Property[]> {
  const { data } = await supabase.from('properties').select('*')
    .eq('owner_id', userId).order('created_at', { ascending: false });
  return (data || []) as Property[];
}

export async function fetchMyLeads(userId: string): Promise<Lead[]> {
  const { data } = await supabase.from('lead_requests').select('*')
    .eq('broker_id', userId).order('created_at', { ascending: false });
  const leads = (data || []) as Lead[];
  const ids = Array.from(new Set(leads.map(l => l.property_id).filter(Boolean)));
  if (ids.length) {
    const { data: props } = await supabase.from('properties')
      .select('id,title,address,price_amount,property_type').in('id', ids);
    const map: Record<string, any> = {};
    (props || []).forEach((p: any) => { map[p.id] = p; });
    leads.forEach(l => { l.properties = map[l.property_id] || null; });
  }
  return leads;
}

export async function fetchReviews(brokerId: string): Promise<Review[]> {
  const { data } = await supabase.from('reviews').select('*')
    .eq('broker_id', brokerId).order('created_at', { ascending: false });
  return (data || []) as Review[];
}

export async function getWalletBalance(userId: string) {
  const { data } = await supabase.from('profiles').select('wallet_balance').eq('id', userId).maybeSingle();
  return Number(data?.wallet_balance || 0);
}

export async function updateProfile(userId: string, patch: { business_name?: string; phone?: string }) {
  const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
  if (error) throw error;
}

export async function submitProperty(p: {
  title: string; price_amount: number; property_type: string;
  address: string; media_urls: string[]; owner_id: string;
  description?: string;
}) {
  const description = (p.description || '').trim();
  if (description.length < DESCRIPTION_MIN_LENGTH) {
    throw new Error(
      `Please write at least ${DESCRIPTION_MIN_LENGTH} characters describing the property ` +
      `(currently ${description.length}). Mention the rooms, water, power and security.`
    );
  }
  const { data, error } = await supabase.from('properties').insert({
    ...p, description, verification_status: 'pending', is_paused: false
  }).select().single();
  if (error) throw error;
  await supabase.from('property_verification_requests').insert({
    property_id: data.id, broker_id: p.owner_id, submitted_data: {},
    fee_amount: 0, fee_paid: true, status: 'pending'
  });
  return data as Property;
}

export async function updateProperty(id: string, patch: Partial<Property>) {
  const { error } = await supabase.from('properties').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteProperty(id: string) {
  const { error } = await supabase.from('properties').delete().eq('id', id);
  if (error) throw error;
}

export async function setPaused(id: string, paused: boolean) {
  const { error } = await supabase.from('properties').update({ is_paused: paused }).eq('id', id);
  if (error) throw error;
}

export async function boostBroker(brokerId: string) {
  const { error } = await supabase.rpc('increment_lead_score', { broker_id: brokerId, amount: 5 });
  if (error) throw error;
}

export async function submitReport(p: {
  broker_id: string; reason: string; description: string;
  reporter_name?: string; reporter_email?: string; reporter_id?: string | null;
}) {
  const { error } = await supabase.from('reports').insert({ ...p, status: 'pending' });
  if (error) throw error;
}

export async function fetchGuideBySlug(slug: string): Promise<Guide | null> {
  try {
    const { data, error } = await supabase
      .from('guides').select('*').eq('slug', slug).maybeSingle();
    if (error || !data) return null;
    return data as Guide;
  } catch {
    return null;
  }
}

function describeError(error: any, fallback: string) {
  const code = error?.code ? `[${error.code}] ` : '';
  const hint = error?.hint ? ` — ${error.hint}` : '';
  return `${code}${error?.message || fallback}${hint}`;
}

export async function approveProperty(propertyId: string) {
  const { data, error } = await supabase
    .from('properties')
    .update({ verification_status: 'approved' })
    .eq('id', propertyId)
    .select('id, verification_status');

  if (error) {
    console.error('approveProperty failed:', error);
    if (error.code === '23514') {
      throw new Error(
        'This listing breaks a database rule (usually a description that is too short). ' +
        'Ask the broker to expand the description, then approve again. ' +
        describeError(error, '')
      );
    }
    throw new Error(describeError(error, 'Verification failed.'));
  }

  if (!data || data.length === 0) {
    throw new Error('Nothing was updated. Check that you are signed in as an admin and the listing still exists.');
  }

  const { error: reqErr } = await supabase
    .from('property_verification_requests')
    .update({ status: 'approved' })
    .eq('property_id', propertyId);
  if (reqErr) console.warn('Verification request not updated:', reqErr.message);

  return data[0];
}

export async function rejectProperty(propertyId: string, reason?: string) {
  const { data, error } = await supabase
    .from('properties')
    .update({ verification_status: 'rejected' })
    .eq('id', propertyId)
    .select('id, verification_status');
  if (error) throw new Error(describeError(error, 'Could not reject this listing.'));
  if (!data || data.length === 0) throw new Error('Nothing was updated. Check your admin session.');

  const { error: reqErr } = await supabase
    .from('property_verification_requests')
    .update({ status: 'rejected' })
    .eq('property_id', propertyId);
  if (reqErr) console.warn('Verification request not updated:', reqErr.message);
  if (reason) console.info('Rejection reason:', reason);
  return data[0];
}

export async function unlockLead(leadId: string, brokerId: string) {
  if (FREE_LEADS_MODE) {
    const { data, error } = await supabase
      .from('lead_requests')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString(),
        unlocked_at: new Date().toISOString(),
        cost: 0
      })
      .eq('id', leadId)
      .eq('broker_id', brokerId)
      .select('id, status');
    if (error) throw new Error(describeError(error, 'Could not unlock this lead.'));
    if (!data || data.length === 0) throw new Error('Nothing was updated. Check that you are signed in as the lead owner.');
    return { success: true, message: 'Lead unlocked (Free Mode)' };
  }
  throw new Error('Paid lead unlocking is disabled until the payment gateway is configured.');
}
