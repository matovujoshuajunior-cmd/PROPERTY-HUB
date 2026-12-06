import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ubkgovgoifgpazkapaxi.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

export const SITE_URL = 'https://propertyhub.dpdns.org';
export const WEB3FORMS_KEY = '8f68385b-75dc-45ad-9938-b1b0d64571f6';

export const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'%3E%3Crect width='600' height='450' fill='%23eef2ff'/%3E%3Cpath d='M300 148l108 96v146H192V244z' fill='%23c7d2fe'/%3E%3Cpath d='M300 124l130 116-18 20-112-100-112 100-18-20z' fill='%236366f1'/%3E%3Crect x='268' y='300' width='64' height='90' fill='%236366f1' opacity='.55'/%3E%3C/svg%3E";

export async function sendEmail(to: string, subject: string, message: string) {
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) return { ok: false, error: 'Invalid recipient' };
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY, email: to.trim(), subject,
        from_name: 'Property Hub Uganda', message, replyto: to.trim(), botcheck: ''
      })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) return { ok: false, error: data?.message || `HTTP ${res.status}` };
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Network error' };
  }
}

export async function sendSms(phone: string, message: string) {
  if (!phone) return { ok: false, error: 'No phone number' };
  try {
    const { data, error } = await supabase.functions.invoke('send-sms', { body: { phone, message } });
    if (error) return { ok: false, error: error.message };
    return { ok: data?.status === 'success', error: data?.message };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'SMS gateway unreachable' };
  }
}

export function waLink(phone?: string | null) {
  if (!phone) return '';
  let p = String(phone).replace(/\D/g, '');
  if (p.startsWith('0')) p = '256' + p.slice(1);
  if (!p.startsWith('256')) p = '256' + p;
  return 'https://wa.me/' + p;
}
