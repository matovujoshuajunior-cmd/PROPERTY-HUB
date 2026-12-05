import { supabase } from './supabase';

export const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'%3E%3Crect width='600' height='450' fill='%23eef2ff'/%3E%3Cpath d='M300 150l90 80v120H210V230z' fill='%23c7d2fe'/%3E%3Cpath d='M300 130l110 95-15 17-95-82-95 82-15-17z' fill='%236366f1'/%3E%3C/svg%3E";

export function formatUGX(value: unknown): string {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 'Price on request';
  return `${n.toLocaleString('en-US')} UGX`;
}

export function typeLabel(t?: string): string {
  if (t === 'rental') return 'For Rent';
  if (t === 'guesthouse') return 'Guesthouse';
  if (t === 'land') return 'Land';
  return 'For Sale';
}

export function normalizeProperty(raw: any) {
  const media = Array.isArray(raw?.media_urls) ? raw.media_urls.filter(Boolean) : [];
  const broker = raw?.broker ?? null;
  
  return {
    ...raw,
    id: String(raw?.id ?? Math.random().toString(36).slice(2)),
    title: raw?.title || 'Untitled property',
    address: raw?.address || raw?.location || 'Uganda',
    description: raw?.description || '',
    price_amount: Number(raw?.price_amount ?? raw?.price ?? 0) || 0,
    property_type: raw?.property_type || 'rental',
    media_urls: media,
    image: media[0] || FALLBACK_IMAGE,
    verification_status: raw?.verification_status || 'pending',
    isVerified: raw?.verification_status === 'approved',
    broker: broker ? {
      id: broker.id ?? '',
      business_name: broker.business_name || broker.name || 'Property Partner',
      phone: broker.phone || broker.contact_phone || '',
      is_trusted: Boolean(broker.is_trusted ?? broker.trusted ?? false),
      average_rating: broker.average_rating ?? 0,
      review_count: broker.review_count ?? 0,
      lead_score: broker.lead_score ?? 0,
    } : null,
  };
}

export type SafeProperty = ReturnType<typeof normalizeProperty>;

export async function fetchProperties(limit = 60): Promise<{ data: SafeProperty[]; error: string | null }> {
  try {
    // FIXED: Changed 'brokers' to 'profiles' to match your database schema
    const { data, error } = await supabase
      .from('properties')
      .select('*, broker:profiles(*)')
      .eq('is_paused', false)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return { data: [], error: error.message };
    return { data: (data || []).map(normalizeProperty), error: null };
  } catch (e: any) {
    return { data: [], error: e?.message || 'Could not reach the database.' };
  }
}

export async function fetchPropertyById(id: string): Promise<{ data: SafeProperty | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*, broker:profiles(*)')
      .eq('id', id)
      .single();

    if (error) return { data: null, error: error.message };
    return { data: data ? normalizeProperty(data) : null, error: null };
  } catch (e: any) {
    return { data: null, error: e?.message || 'Could not load this listing.' };
  }
}
