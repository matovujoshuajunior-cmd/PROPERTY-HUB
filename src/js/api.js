// src/js/api.js
export const PAGE_SIZE = 12;

export async function fetchRankedProperties(supabase, { filter = 'all', search = '', page = 0 } = {}) {
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from('ranked_properties')
    .select('*', { count: 'exact' })
    .order('rank_score', { ascending: false })
    .range(from, to);

  if (filter && filter !== 'all') {
    query = query.eq('property_type', filter);
  }

  const q = String(search || '').trim();
  if (q) {
    // Price range support (e.g. "300000-700000" or "under 500k")
    const rangeMatch = q.match(/^(\d+(?:\.\d+)?)\s*([kKmM]?)\s*[-–to]+\s*(\d+(?:\.\d+)?)\s*([kKmM]?)$/i);
    const maxMatch = q.match(/^(?:under|below|<)\s*(\d+(?:\.\d+)?)\s*([kKmM]?)$/i);

    const toNum = (n, suffix) => {
      const val = parseFloat(n);
      if (suffix.toLowerCase() === 'm') return val * 1_000_000;
      if (suffix.toLowerCase() === 'k') return val * 1_000;
      return val;
    };

    if (rangeMatch) {
      query = query
        .gte('price_amount', toNum(rangeMatch[1], rangeMatch[2]))
        .lte('price_amount', toNum(rangeMatch[3], rangeMatch[4]));
    } else if (maxMatch) {
      query = query.lte('price_amount', toNum(maxMatch[1], maxMatch[2]));
    } else {
      // Uses the pg_trgm GIN indexes we created in SQL
      query = query.or(`title.ilike.%${q}%,address.ilike.%${q}%,broker_name.ilike.%${q}%`);
    }
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return { properties: data || [], totalCount: count || 0 };
}

// Secure atomic lead unlock (replaces client-side wallet deduction)
export async function unlockLeadSecure(supabase, leadId) {
  const { data, error } = await supabase.rpc('unlock_lead_atomic', { p_lead_id: leadId });
  if (error) throw error;
  return data;
}

// Secure atomic property creation (reads verification_fee directly from DB)
export async function submitPropertySecure(supabase, { title, priceAmount, propertyType, address, mediaUrls }) {
  const { data, error } = await supabase.rpc('submit_property_atomic', {
    p_title: title,
    p_price_amount: priceAmount,
    p_property_type: propertyType,
    p_address: address,
    p_media_urls: mediaUrls
  });
  if (error) throw error;
  return data;
}

// Secure email relay via Supabase Edge Function (hides WEB3FORMS_KEY)
export async function sendEmailSecure(supabase, { to_email, to_name, subject, message }) {
  const { data, error } = await supabase.functions.invoke('send-email', {
    body: { to_email, to_name, subject, message }
  });
  if (error) throw error;
  return data;
}
