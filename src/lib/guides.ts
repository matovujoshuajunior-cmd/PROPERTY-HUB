import { supabase } from './supabase';

export type Guide = {
  slug: string;
  title: string;
  h1: string;
  meta_description: string;
  area: string;
  price_from: number;
  intro: string;
  tips: string[];
  related: string[];
};

export const GUIDES: Guide[] = [
  { slug: 'single-rooms-near-makerere', title: 'Single Rooms Near Makerere University | Property Hub', h1: 'Single rooms near Makerere University', meta_description: 'Verified single rooms within walking distance of Makerere University, from 150,000 UGX per month.', area: 'Makerere', price_from: 150000, intro: 'Rooms around Makerere go fast at the start of each semester. Most are a 5–15 minute walk to the main gate, with prepaid meters and shared showers.', tips: ['Confirm whether power is prepaid or shared before you pay.', 'Ask if water is on a tank — campus areas ration supply.', 'View in daylight and check the lock and window bars.'], related: ['cheap-rooms-kikoni', 'rooms-wandegeya', 'student-hostels-katanga'] },
  { slug: 'hostels-near-mulago', title: 'Hostels Near Mulago Hospital | Property Hub', h1: 'Hostels near Mulago Hospital', meta_description: 'Verified hostels and rooms near Mulago Hospital, ideal for interns and hospital staff. From 200,000 UGX.', area: 'Mulago', price_from: 200000, intro: 'Kafeero Zone and the streets behind Mulago are the practical choice for interns and night-shift staff — quiet, close and affordable.', tips: ['Ask about night access if you work shifts.', 'Check noise levels — some hostels face the main road.', 'Confirm the landlord name with the LC1 before paying.'], related: ['rooms-wandegeya', 'cheap-rooms-kikoni', 'single-rooms-near-makerere'] },
  { slug: 'cheap-rooms-kikoni', title: 'Cheap Rooms for Rent in Kikoni | Property Hub', h1: 'Cheap rooms for rent in Kikoni', meta_description: "Kikoni is Kampala's most affordable student neighbourhood. Verified single rooms from 100,000 UGX per month.", area: 'Kikoni', price_from: 100000, intro: 'Kikoni is the cheapest student accommodation in Kampala — a 10–15 minute walk to Makerere, surrounded by food stalls, shops and hostels.', tips: ['Never pay a viewing fee — it is always a scam.', 'Visit with a friend, especially after dark.', 'Check the meter and water pressure yourself.'], related: ['single-rooms-near-makerere', 'rooms-wandegeya', 'student-hostels-katanga'] },
  { slug: 'rooms-wandegeya', title: 'Rooms for Rent in Wandegeya | Property Hub', h1: 'Rooms for rent in Wandegeya', meta_description: 'Verified rooms in Wandegeya right by the Makerere main gate. From 250,000 UGX per month.', area: 'Wandegeya', price_from: 250000, intro: 'Wandegeya sits at the main gate — the most convenient, and slightly pricier, student area. Tiled floors and own meters are common here.', tips: ['Confirm the gate lock-up time if you study late.', 'Ask whether the room is self-contained or shared.', 'Get a written agreement before any payment.'], related: ['cheap-rooms-kikoni', 'single-rooms-near-makerere', 'hostels-near-mulago'] },
  { slug: 'student-hostels-katanga', title: 'Student Hostels in Katanga | Property Hub', h1: 'Student hostels in Katanga', meta_description: 'Shared and private student hostel rooms in Katanga, Makerere. Verified listings from 180,000 UGX.', area: 'Katanga', price_from: 180000, intro: 'Katanga is the classic Makerere hostel belt — shared rooms are cheapest, private rooms cost a little more but give you your own key.', tips: ['Ask how many people share the bathroom.', 'Check whether rent covers water and power.', 'Confirm the hostel has a night guard.'], related: ['single-rooms-near-makerere', 'cheap-rooms-kikoni', 'rooms-wandegeya'] },
  { slug: 'apartments-naalya', title: '2 Bedroom Apartments in Naalya | Property Hub', h1: '2 bedroom apartments in Naalya', meta_description: 'Verified 2 bedroom apartments in Naalya, Kampala from 700,000 UGX. Gated estates with parking and backup water.', area: 'Naalya', price_from: 700000, intro: 'Naalya is the value pick for young families — gated estates, supermarket access and the Northern Bypass into town.', tips: ['Confirm the estate service charge is included in the rent.', 'Test the water tank — Naalya supply can be intermittent.', 'Check parking is allocated, not first-come.'], related: ['apartments-ntinda', 'rentals-bukoto', 'bungalows-kisaasi'] },
  { slug: 'apartments-ntinda', title: 'Apartments for Rent in Ntinda | Property Hub', h1: 'Apartments for rent in Ntinda', meta_description: 'Verified apartments and self-contained rooms in Ntinda, Kampala from 600,000 UGX per month.', area: 'Ntinda', price_from: 600000, intro: 'Ntinda mixes quiet residential closes with shops and restaurants — self-contained units with private entrances are the sweet spot here.', tips: ['Ask if the entrance is truly private or shared.', 'Check mobile network strength inside the unit.', 'Confirm who pays the estate security fee.'], related: ['apartments-naalya', 'rentals-bukoto', 'bungalows-kisaasi'] },
  { slug: 'rentals-bukoto', title: 'Houses & Apartments in Bukoto | Property Hub', h1: 'Houses and apartments in Bukoto', meta_description: 'Verified houses and apartments in Bukoto, Kampala from 800,000 UGX. Central, serviced and well connected.', area: 'Bukoto', price_from: 800000, intro: 'Bukoto is central and serviced — expect higher rents but shorter commutes and better road access than the outer suburbs.', tips: ['Confirm whether the unit is serviced and what that covers.', 'Ask about generator or inverter backup.', 'Check traffic noise if the unit faces Bukoto hill road.'], related: ['apartments-ntinda', 'apartments-naalya', 'bungalows-kisaasi'] },
  { slug: 'bungalows-kisaasi', title: 'Bungalows for Sale in Kisaasi | Property Hub', h1: 'Bungalows for sale in Kisaasi', meta_description: 'Titled bungalows and plots for sale in Kisaasi, Kampala. Verified titles from 250M UGX.', area: 'Kisaasi', price_from: 250000000, intro: 'Kisaasi suits buyers who want land with the house. Titles here are usually mailo — always verify the certificate and survey number independently.', tips: ['Search the title at the lands registry yourself.', 'Confirm the survey number matches the physical plot.', 'Ask the LC1 chairperson to confirm the seller.'], related: ['apartments-naalya', 'apartments-ntinda', 'rentals-bukoto'] },
  { slug: 'guesthouses-entebbe-airport', title: 'Guesthouses Near Entebbe Airport | Property Hub', h1: 'Guesthouses near Entebbe Airport', meta_description: 'Verified guesthouses near Entebbe International Airport from 80,000 UGX per night, with airport pickup.', area: 'Entebbe', price_from: 80000, intro: 'Entebbe guesthouses cater to transit and early flights — many include airport pickup and breakfast, and hold a tourism licence.', tips: ['Confirm airport pickup is included, not extra.', 'Ask for the tourism licence number.', 'Check 24-hour reception if you land at night.'], related: ['apartments-naalya', 'rentals-bukoto', 'apartments-ntinda'] },
];

export async function fetchGuides(): Promise<Guide[]> {
  try {
    const { data, error } = await supabase
      .from('guides').select('*').eq('is_active', true).order('title');
    if (!error && data?.length) return data as Guide[];
  } catch { /* table may not exist yet */ }
  return GUIDES;
}

export async function fetchGuideBySlug(slug: string): Promise<Guide | null> {
  if (!slug) return null;
  let clean = String(slug);
  try { clean = decodeURIComponent(clean); } catch { /* keep raw */ }
  clean = clean.replace(/^\/+|\/+$/g, '');

  try {
    const { data, error } = await supabase.from('guides').select('*').eq('slug', clean).maybeSingle();
    if (!error && data) return data as Guide;
  } catch { /* fall through */ }

  try {
    const { data, error } = await supabase
      .from('seo_pages').select('*').eq('slug', clean).eq('is_active', true).maybeSingle();
    if (!error && data) {
      const d: any = data;
      return {
        slug: clean,
        title: d.title || clean,
        h1: d.h1 || d.title || clean,
        meta_description: d.meta_description || '',
        area: d.location || 'Uganda',
        price_from: Number(d.min_price) || 0,
        intro: d.intro || d.meta_description || '',
        tips: [],
        related: [],
      };
    }
  } catch { /* fall through */ }

  return GUIDES.find((g) => g.slug === clean) || null;
}
