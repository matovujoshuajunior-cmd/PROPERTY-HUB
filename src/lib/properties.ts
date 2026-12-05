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
  if (t === 'land' || t === 'property') return 'For Sale';
  return 'For Sale';
}

// Smart search parser - matches your original logic
export function parseSearchQuery(raw: string): { type: string; q?: string; min?: number; max?: number } {
  const q = String(raw || '').trim();
  if (!q) return { type: 'all' };
  
  // Parse "under 500k", "below 1M"
  let m = q.match(/^(?:under|below|<)\s*([\d.,]+\s*[kKmM]?)$/i);
  if (m) {
    const n = parseNumberToken(m[1]);
    if (n !== null) return { type: 'max', max: n };
  }
  
  // Parse "over 1M", "above 500k"
  m = q.match(/^(?:over|above|>)\s*([\d.,]+\s*[kKmM]?)$/i);
  if (m) {
    const n = parseNumberToken(m[1]);
    if (n !== null) return { type: 'min', min: n };
  }
  
  // Parse "500k-1M", "1M to 2M"
  m = q.match(/^([\d.,]+\s*[kKmM]?)\s*[-–to]+\s*([\d.,]+\s*[kKmM]?)$/i);
  if (m) {
    const a = parseNumberToken(m[1]);
    const b = parseNumberToken(m[2]);
    if (a !== null && b !== null) return { type: 'range', min: Math.min(a, b), max: Math.max(a, b) };
  }
  
  // Parse standalone number like "800k"
  m = q.match(/^([\d.,]+\s*[kKmM]?)$/);
  if (m) {
    const n = parseNumberToken(m[1]);
    if (n !== null && n >= 1000) return { type: 'range', min: Math.round(n * 0.75), max: Math.round(n * 1.25) };
  }
  
  return { type: 'text', q: q.toLowerCase() };
}

function parseNumberToken(s: string): number | null {
  s = String(s).trim().toLowerCase().replace(/[, ]/g, '');
  const mMatch = s.match(/^(\d+(?:\.\d+)?)m$/);
  if (mMatch) return Math.round(parseFloat(mMatch[1]) * 1000000);
  const kMatch = s.match(/^(\d+(?:\.\d+)?)k$/);
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000);
  const n = parseInt(s.replace(/[^0-9]/g, ''), 10);
  return isNaN(n) ? null : n;
}

// Ranking algorithm - matches your original logic
export function calculateRankScore(property: any, broker: any, reportCount = 0): number {
  let score = 0;
  
  // Verification status
  if (property.verification_status === 'approved') score += 100;
  else if (property.verification_status === 'pending') score += 30;
  else if (property.verification_status === 'rejected') score -= 50;
  
  // Broker quality
  if (broker) {
    score += (broker.average_rating || 0) * 10;
    score += Math.min(broker.review_count || 0, 50) * 0.5;
    if (isTrustedBroker(broker)) score += 25;
    score += (broker.lead_score || 0) / 2;
    score -= reportCount * 8;
  }
  
  // Freshness
  if (property.created_at) {
    const daysOld = (Date.now() - new Date(property.created_at).getTime()) / 86400000;
    if (daysOld < 7) score += 10;
    else if (daysOld < 30) score += 5;
  }
  
  return Math.round(score);
}

export function isTrustedBroker(broker: any): boolean {
  if (!broker) return false;
  return (
    (broker.average_rating ?? 0) >= 4 &&
    (broker.review_count ?? 0) >= 10 &&
    (broker.lead_score ?? 0) >= 20 &&
    (broker.report_count ?? 0) < 3
  );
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
      report_count: broker.report_count ?? 0,
    } : null,
  };
}

export type SafeProperty = ReturnType<typeof normalizeProperty>;

export async function fetchProperties(limit = 60): Promise<{ data: SafeProperty[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*, broker:profiles(*)')
      .eq('is_paused', false)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return { data: [], error: error.message };
    
    // Fetch report counts
    const ownerIds = [...new Set((data || []).map(p => p.owner_id).filter(Boolean))];
    let reportCounts: Record<string, number> = {};
    if (ownerIds.length > 0) {
      const { data: reports } = await supabase
        .from('reports')
        .select('broker_id')
        .eq('status', 'pending')
        .in('broker_id', ownerIds);
      
      if (reports) {
        reports.forEach(r => {
          reportCounts[r.broker_id] = (reportCounts[r.broker_id] || 0) + 1;
        });
      }
    }
    
    // Enrich and rank
    const enriched = (data || []).map(p => {
      const broker = p.broker || null;
      if (broker) broker.report_count = reportCounts[broker.id] || 0;
      return {
        ...normalizeProperty(p),
        rankScore: calculateRankScore(p, broker, reportCounts[broker?.id || ''] || 0)
      };
    });
    
    // Sort by rank score
    enriched.sort((a, b) => b.rankScore - a.rankScore);
    
    return { data: enriched, error: null };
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
