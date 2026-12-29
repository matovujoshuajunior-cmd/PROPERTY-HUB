import { createClient } from '@supabase/supabase-js';

// Replace these with your actual environment variables or hardcoded values if you prefer
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ubkgovgoifgpazkapaxi.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVia2dvdmdvaWZncGF6a2FwYXhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3MTExOTEsImV4cCI6MjEwMzI4NzE5MX0.upcDE6ucde7lsrPfPssWhoK54PNRDW701tkt2H4hP0A';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// THIS IS THE MISSING EXPORT THAT WAS CAUSING THE BUILD ERROR
export const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%2364748b'%3ENo Image Available%3C/text%3E%3C/svg%3E";
