import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string) || 'https://ubkgovgoifgpazkapaxi.supabase.co';

// ⚠️ REPLACE with your real anon key: Supabase → Project Settings → API Keys
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

export const SITE_URL = 'https://www.propertyhubug.com';

// Flip to true once your send-email / send-sms edge functions are deployed
export const NOTIFICATIONS_ENABLED = false;

export const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3Crect width='800' height='600' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%2364748b'%3ENo Image Available%3C/text%3E%3C/svg%3E";

/** Ugandan phone → wa.me link. Returns '' when unusable. */
export function waLink(phone?: string | null): string {
  if (!phone) return '';
  let d = String(phone).replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('256')) {
    // already international
  } else if (d.startsWith('0')) {
    d = '256' + d.slice(1);
  } else if (d.length === 9) {
    d = '256' + d;
  }
  if (d.length < 11 || d.length > 15) return '';
  return `https://wa.me/${d}`;
}

/** Never throws — a failed notification must not lose a submitted lead. */
export async function sendEmail(to: string, subject: string, body: string) {
  if (!to) return { ok: false, skipped: true };
  if (!NOTIFICATIONS_ENABLED) {
    console.info('[notify] email skipped (disabled):', to, subject);
    return { ok: false, skipped: true };
  }
  try {
    const { error } = await supabase.functions.invoke('send-email', {
      body: { to, subject, text: body }
    });
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}

export async function sendSms(to: string, message: string) {
  if (!to) return { ok: false, skipped: true };
  if (!NOTIFICATIONS_ENABLED) {
    console.info('[notify] sms skipped (disabled):', to);
    return { ok: false, skipped: true };
  }
  try {
    const { error } = await supabase.functions.invoke('send-sms', {
      body: { to, message }
    });
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}
