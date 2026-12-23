import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST = path.resolve('dist');
const SITE = (process.env.VITE_SITE_URL || 'https://www.propertyhubug.com').replace(/\/+$/, '');
const BASE = (process.env.VITE_BASE || '/').startsWith('/') ? (process.env.VITE_BASE || '/') : '/';
const SB_URL = (process.env.VITE_SUPABASE_URL || 'https://ubkgovgoifgpazkapaxi.supabase.co').replace(/\/+$/, '');
const SB_KEY = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_PUBLIC_SUPABASE_ANON_KEY || '';
const TODAY = new Date().toISOString().slice(0, 10);

const report = { generated_at: new Date().toISOString(), site: SITE, base: BASE, source: 'seed', properties: 0, brokers: 0, guides: 0, urls: 0, warnings: [] };
const warn = (m) => { report.warnings.push(m); console.warn('  ⚠ ' + m); };
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Number(n || 0).toLocaleString('en-UG') + ' UGX';
const locality = (a) => String(a || 'Uganda').split(',')[0].trim().replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
const typeLabel = (t) => (t === 'rental' ? 'For Rent' : t === 'guesthouse' ? 'Guesthouse' : 'For Sale');
const suffix = (t) => (t === 'rental' ? '/month' : t === 'guesthouse' ? '/night' : '');
const abs = (p) => SITE + (p.startsWith('/') ? p : '/' + p);
const write = (rel, html) => {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};

/* ---------------- seed fallback ---------------- */
const SEED_BROKERS = [
  { id: 'broker-sunshine', business_name: 'Sunshine Properties', average_rating: 4.6, review_count: 23, lead_score: 48 },
  { id: 'broker-emmanuel', business_name: 'Emmanuel Property Broker', average_rating: 4.2, review_count: 12, lead_score: 26 },
  { id: 'broker-mulago', business_name: 'Mulago Home Finders', average_rating: 3.9, review_count: 7, lead_score: 14 },
];
const seedProp = (id, owner_id, title, price_amount, address, property_type, verification_status, description) =>
  ({ id, owner_id, title, price_amount, address, property_type, verification_status, description, created_at: new Date().toISOString(), amenities: [] });
const SEED_PROPERTIES = [
  seedProp('p-kyebando', 'broker-sunshine', 'Affordable single room in Kyebando', 180000, 'Kyebando, Kampala', 'rental', 'approved', 'Clean single room in a fenced compound, five minutes from the main road. Prepaid meter and water tank on site.'),
  seedProp('p-wandegeya', 'broker-sunshine', 'Single room in Wandegeya near Makerere', 300000, 'Wandegeya, Kampala', 'rental', 'pending', 'Walking distance to the Makerere main gate. Tiled floor, own meter, secure gate.'),
  seedProp('p-kikoni', 'broker-sunshine', 'Cheap rental room in Kikoni', 200000, 'Kikoni, Kampala', 'rental', 'pending', 'The most affordable student neighbourhood in Kampala, ten minutes walk to campus.'),
  seedProp('p-crystal', 'broker-emmanuel', 'Crystal Apartments — 2 bedroom', 1400000, 'Nankulabye, Kampala', 'rental', 'unverified', 'Road-side apartments with easy access to town. Viewing is completely free.'),
  seedProp('p-mulago', 'broker-mulago', 'Cheap single room in Mulago, Kafeero Zone', 350000, 'Kafeero Zone, Mulago', 'rental', 'pending', 'Quiet zone behind Mulago Hospital. Suitable for hospital staff and interns.'),
  seedProp('p-naalya', 'broker-emmanuel', '2 bedroom apartment in Naalya under 900k', 850000, 'Naalya, Kampala', 'rental', 'approved', 'Modern apartment in a gated estate with parking, backup water tank and prepaid power.'),
  seedProp('p-ntinda', 'broker-emmanuel', 'Self-contained room in Ntinda', 600000, 'Ntinda, Kampala', 'rental', 'approved', 'Own kitchen and bathroom, private entrance, quiet residential close.'),
  seedProp('p-kisaasi', 'broker-mulago', 'Bungalow for sale in Kisaasi — titled', 380000000, 'Kisaasi, Kampala', 'property', 'approved', 'Four bedroom bungalow on 12 decimals with a clean mailo title.'),
  seedProp('p-entebbe', 'broker-mulago', 'Guesthouse near Entebbe Airport', 120000, 'Entebbe, Wakiso', 'guesthouse', 'approved', 'Eight clean en-suite rooms, airport pickup available, breakfast included.'),
  seedProp('p-wakiso', 'broker-sunshine', 'Titled land for sale in Wakiso — 20 decimals', 95000000, 'Wakiso', 'property', 'pending', 'Flat, ready-to-build plot with a freehold title and murram road access.'),
];
const GUIDES = [
  { slug: 'single-rooms-near-makerere', h1: 'Single rooms near Makerere University', area: 'Makerere', price_from: 150000, meta_description: 'Verified single rooms within walking distance of Makerere University, from 150,000 UGX per month.', intro: 'Rooms around Makerere go fast at the start of each semester. Most are a 5–15 minute walk to the main gate, with prepaid meters and shared showers.', tips: ['Confirm whether power is prepaid or shared before you pay.', 'Ask if water is on a tank — campus areas ration supply.', 'View in daylight and check the lock and window bars.'] },
  { slug: 'hostels-near-mulago', h1: 'Hostels near Mulago Hospital', area: 'Mulago', price_from: 200000, meta_description: 'Verified hostels and rooms near Mulago Hospital, ideal for interns and hospital staff. From 200,000 UGX.', intro: 'Kafeero Zone and the streets behind Mulago are the practical choice for interns and night-shift staff — quiet, close and affordable.', tips: ['Ask about night access if you work shifts.', 'Check noise levels — some hostels face the main road.', 'Confirm the landlord name with the LC1 before paying.'] },
  { slug: 'cheap-rooms-kikoni', h1: 'Cheap rooms for rent in Kikoni', area: 'Kikoni', price_from: 100000, meta_description: "Kikoni is Kampala's most affordable student neighbourhood. Verified single rooms from 100,000 UGX per month.", intro: 'Kikoni is the cheapest student accommodation in Kampala — a 10–15 minute walk to Makerere, surrounded by food stalls, shops and hostels.', tips: ['Never pay a viewing fee — it is always a scam.', 'Visit with a friend, especially after dark.', 'Check the meter and water pressure yourself.'] },
  { slug: 'rooms-wandegeya', h1: 'Rooms for rent in Wandegeya', area: 'Wandegeya', price_from: 250000, meta_description: 'Verified rooms in Wandegeya right by the Makerere main gate. From 250,000 UGX per month.', intro: 'Wandegeya sits at the main gate — the most convenient, and slightly pricier, student area. Tiled floors and own meters are common here.', tips: ['Confirm the gate lock-up time if you study late.', 'Ask whether the room is self-contained or shared.', 'Get a written agreement before any payment.'] },
  { slug: 'student-hostels-katanga', h1: 'Student hostels in Katanga', area: 'Katanga', price_from: 180000, meta_description: 'Shared and private student hostel rooms in Katanga, Makerere. Verified listings from 180,000 UGX.', intro: 'Katanga is the classic Makerere hostel belt — shared rooms are cheapest, private rooms give you your own key.', tips: ['Ask how many people share the bathroom.', 'Check whether rent covers water and power.', 'Confirm the hostel has a night guard.'] },
  { slug: 'apartments-naalya', h1: '2 bedroom apartments in Naalya', area: 'Naalya', price_from: 700000, meta_description: 'Verified 2 bedroom apartments in Naalya, Kampala from 700,000 UGX. Gated estates with parking and backup water.', intro: 'Naalya is the value pick for young families — gated estates, supermarket access and the Northern Bypass into town.', tips: ['Confirm the estate service charge is included in the rent.', 'Test the water tank — supply can be intermittent.', 'Check parking is allocated, not first-come.'] },
  { slug: 'apartments-ntinda', h1: 'Apartments for rent in Ntinda', area: 'Ntinda', price_from: 600000, meta_description: 'Verified apartments and self-contained rooms in Ntinda, Kampala from 600,000 UGX per month.', intro: 'Ntinda mixes quiet residential closes with shops and restaurants — self-contained units with private entrances are the sweet spot.', tips: ['Ask if the entrance is truly private or shared.', 'Check mobile network strength inside the unit.', 'Confirm who pays the estate security fee.'] },
  { slug: 'rentals-bukoto', h1: 'Houses and apartments in Bukoto', area: 'Bukoto', price_from: 800000, meta_description: 'Verified houses and apartments in Bukoto, Kampala from 800,000 UGX. Central, serviced and well connected.', intro: 'Bukoto is central and serviced — higher rents but shorter commutes and better road access than the outer suburbs.', tips: ['Confirm whether the unit is serviced and what that covers.', 'Ask about generator or inverter backup.', 'Check traffic noise if the unit faces the hill road.'] },
  { slug: 'bungalows-kisaasi', h1: 'Bungalows for sale in Kisaasi', area: 'Kisaasi', price_from: 250000000, meta_description: 'Titled bungalows and plots for sale in Kisaasi, Kampala. Verified titles from 250M UGX.', intro: 'Kisaasi suits buyers who want land with the house. Titles are usually mailo — verify the certificate and survey number independently.', tips: ['Search the title at the lands registry yourself.', 'Confirm the survey number matches the physical plot.', 'Ask the LC1 chairperson to confirm the seller.'] },
  { slug: 'guesthouses-entebbe-airport', h1: 'Guesthouses near Entebbe Airport', area: 'Entebbe', price_from: 80000, meta_description: 'Verified guesthouses near Entebbe International Airport from 80,000 UGX per night, with airport pickup.', intro: 'Entebbe guesthouses cater to transit and early flights — many include airport pickup and breakfast, and hold a tourism licence.', tips: ['Confirm airport pickup is included, not extra.', 'Ask for the tourism licence number.', 'Check 24-hour reception if you land at night.'] },
];

/* ---------------- data ---------------- */
async function sb(pathname) {
  if (!SB_KEY) throw new Error('no anon key');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(SB_URL + pathname, { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, Accept: 'application/json' }, signal: ctrl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function loadData() {
  let properties = SEED_PROPERTIES, brokers = SEED_BROKERS;
  try {
    const rows = await sb('/rest/v1/properties?select=*&is_paused=eq.false&order=created_at.desc&limit=500');
    if (Array.isArray(rows) && rows.length) {
      properties = rows;
      const ids = [...new Set(rows.map((r) => r.owner_id).filter(Boolean))];
      if (ids.length) {
        const inList = ids.map((i) => `"${i}"`).join(',');
        let ps = [];
        try { ps = await sb(`/rest/v1/public_profiles?select=id,business_name,average_rating,review_count,lead_score&id=in.(${inList})`); } catch {}
        if (!Array.isArray(ps) || !ps.length) {
          try { ps = await sb(`/rest/v1/profiles?select=id,business_name,average_rating,review_count,lead_score&id=in.(${inList})`); } catch {}
        }
        if (Array.isArray(ps) && ps.length) brokers = ps;
      }
      report.source = 'supabase';
    } else warn('Supabase returned 0 properties — used seed data.');
  } catch (e) {
    warn('Supabase fetch failed (' + e.message + ') — used seed data. Set VITE_SUPABASE_ANON_KEY in repo secrets for live prerendering.');
  }
  const map = new Map(brokers.map((b) => [b.id, b]));
  properties.forEach((p) => { p.broker = map.get(p.owner_id) || null; });
  return { properties, brokers };
}

/* ---------------- html ---------------- */
const SHELL_STYLE = `
<style>
.prerender{max-width:1000px;margin:0 auto;padding:32px 20px;font-family:Inter,system-ui,-apple-system,sans-serif;color:#14100D;line-height:1.6}
.prerender h1{font-size:clamp(1.9rem,4vw,2.8rem);line-height:1.12;margin:0 0 12px;letter-spacing:-.02em}
.prerender h2{font-size:1.35rem;margin:32px 0 10px}
.prerender .crumb{font-size:.78rem;color:#7A6E64;margin-bottom:14px}
.prerender .crumb a{color:#0E4F5C}
.prerender .price{font-size:2rem;font-weight:800;color:#C2410C;margin:8px 0}
.prerender .muted{color:#7A6E64}
.prerender .badge{display:inline-block;background:#E4F5EA;color:#1F9D55;border-radius:99px;padding:4px 12px;font-size:.72rem;font-weight:800;margin-right:6px}
.prerender .badge.pending{background:#FDF4D9;color:#8A6A00}
.prerender .card{border:1px solid #E5D9C8;border-radius:18px;padding:18px;margin:10px 0;background:#fff}
.prerender ul{padding-left:20px}
.prerender a{color:#0E4F5C;font-weight:600}
.prerender .grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.prerender .safe{background:#E4F5EA;border:1px solid #1F9D5533;border-radius:18px;padding:18px;margin-top:24px}
.prerender .cta{display:inline-block;background:#E2571F;color:#fff;padding:14px 26px;border-radius:14px;font-weight:800;text-decoration:none;margin-top:18px}
</style>`;

function head({ title, description, canonical, jsonLd, image }) {
  const img = image || `${SITE}/og-cover.png`;
  const ld = jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : '';
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${esc(canonical)}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${esc(canonical)}" />
<meta property="og:image" content="${esc(img)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${esc(img)}" />
${SHELL_STYLE}${ld}`;
}

function render(shell, { title, description, canonical, jsonLd, body, image }) {
  let out = shell.replace(/<title>[\s\S]*?<\/title>/i, '');
  out = out.replace('<!--PRERENDER_HEAD-->', head({ title, description, canonical, jsonLd, image }));
  out = out.replace('<!--PRERENDER-->', `<div class="prerender">${body}</div>`);
  return out;
}

const safety = `<div class="safe"><h2 style="margin-top:0">🛡️ Before you pay anything</h2><ol>
<li>View the property in person — take a friend.</li>
<li>Never pay a “viewing fee”. That is a scam.</li>
<li>Check the meter and water pressure yourself.</li>
<li>Ask for the landlord's name and the LC1 contact.</li>
<li>Only pay after you sign a written agreement.</li></ol></div>`;

function propertyPage(p) {
  const loc = locality(p.address);
  const clean = String(p.title || 'Property').replace(/for rent|for sale/gi, '').trim();
  const title = `${clean} in ${loc} — ${money(p.price_amount)} ${typeLabel(p.property_type)} | Property Hub`;
  const description = `${p.description ? String(p.description).slice(0, 150) : `Find this ${p.property_type === 'rental' ? 'rental' : p.property_type === 'guesthouse' ? 'guesthouse' : 'property for sale'} in ${loc}, Uganda at ${money(p.price_amount)}.`} Verified broker, real photos, transparent pricing.`;
  const url = abs(`/property/${p.id}/`);
  const b = p.broker;
  const badge = p.verification_status === 'approved'
    ? '<span class="badge">✓ Verified listing</span>'
    : p.verification_status === 'pending' ? '<span class="badge pending">◷ Verification pending</span>' : '';
  const body = `
<nav class="crumb"><a href="/">Home</a> › <a href="/properties/">${esc(loc)}</a> › ${esc(p.title)}</nav>
<div>${badge}<span class="badge" style="background:#FCEBE1;color:#C2410C">${esc(typeLabel(p.property_type))}</span></div>
<h1>${esc(p.title)}</h1>
<p class="muted">◉ ${esc(p.address)} · listed ${esc(String(p.created_at || TODAY).slice(0, 10))}</p>
<p class="price">${money(p.price_amount)}<span style="font-size:1rem;color:#7A6E64">${esc(suffix(p.property_type))}</span></p>
<p>${esc(p.description || `A ${typeLabel(p.property_type).toLowerCase()} listing in ${p.address}. Contact the broker to arrange a free viewing.`)}</p>
${Array.isArray(p.amenities) && p.amenities.length ? `<h2>What's included</h2><ul>${p.amenities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
${b ? `<div class="card"><p class="muted" style="margin:0;font-size:.75rem;text-transform:uppercase;letter-spacing:.1em">Listed by</p>
<p style="margin:4px 0;font-size:1.15rem"><a href="/broker/${esc(b.id)}/">${esc(b.business_name)}</a></p>
<p class="muted" style="margin:0">${Number(b.average_rating || 0).toFixed(1)}★ · ${Number(b.review_count || 0)} reviews</p></div>` : ''}
<a class="cta" href="/property/${esc(p.id)}">Connect with the broker →</a>
${safety}
<h2>More properties in Uganda</h2>
<ul><li><a href="/">Browse all live listings</a></li><li><a href="/guides/">Neighbourhood guides</a></li><li><a href="/services/">Services &amp; pricing for brokers</a></li></ul>`;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'RealEstateListing',
    name: p.title, description: p.description || `Property in ${loc}`, url,
    datePosted: String(p.created_at || TODAY).slice(0, 10),
    address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: loc, addressCountry: 'UG' },
    offers: { '@type': 'Offer', price: Number(p.price_amount) || 0, priceCurrency: 'UGX', availability: 'https://schema.org/InStock', url },
  };
  return { title, description, canonical: url, jsonLd, body };
}

function brokerPage(b, props) {
  const mine = props.filter((p) => p.owner_id === b.id);
  const title = `${b.business_name} — verified property broker in Uganda | Property Hub`;
  const description = `Browse ${mine.length} listings from ${b.business_name} on Property Hub Uganda. ${Number(b.review_count || 0)} reviews, ${Number(b.average_rating || 0).toFixed(1)}★ average rating.`;
  const url = abs(`/broker/${b.id}/`);
  const body = `
<nav class="crumb"><a href="/">Home</a> › Brokers › ${esc(b.business_name)}</nav>
<h1>${esc(b.business_name)}</h1>
<p class="muted">${Number(b.average_rating || 0).toFixed(1)}★ · ${Number(b.review_count || 0)} reviews · ⚡ ${Number(b.lead_score || 0)} lead score</p>
<h2>Listings from ${esc(b.business_name)} (${mine.length})</h2>
${mine.length ? `<div class="grid">${mine.map((p) => `<div class="card">
<p style="margin:0 0 6px"><a href="/property/${esc(p.id)}/">${esc(p.title)}</a></p>
<p class="muted" style="margin:0;font-size:.85rem">${esc(p.address)}</p>
<p style="margin:8px 0 0;font-weight:800;color:#C2410C">${money(p.price_amount)}</p>
${p.verification_status === 'approved' ? '<span class="badge" style="margin-top:8px">✓ Verified</span>' : ''}</div>`).join('')}</div>`
    : '<p class="muted">This broker has no active listings right now.</p>'}
${safety}
<h2>Find your next place</h2>
<ul><li><a href="/">Browse all live listings</a></li><li><a href="/guides/">Neighbourhood guides</a></li></ul>`;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: b.business_name, url,
    ...(Number(b.review_count) > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(b.average_rating) || 0, reviewCount: Number(b.review_count) } } : {}),
  };
  return { title, description, canonical: url, jsonLd, body };
}

function guidePage(g, props) {
  const nearby = props.filter((p) => String(p.address || '').toLowerCase().includes(g.area.toLowerCase())).slice(0, 6);
  const title = `${g.h1} | Property Hub Uganda`;
  const url = abs(`/guides/${g.slug}/`);
  const body = `
<nav class="crumb"><a href="/">Home</a> › <a href="/guides/">Guides</a> › ${esc(g.h1)}</nav>
<h1>${esc(g.h1)}</h1>
<p class="muted">From <strong>${money(g.price_from)}</strong> · ${esc(g.area)}, Uganda</p>
<p>${esc(g.intro)}</p>
<h2>Live listings in ${esc(g.area)}</h2>
${nearby.length ? `<div class="grid">${nearby.map((p) => `<div class="card">
<p style="margin:0 0 6px"><a href="/property/${esc(p.id)}/">${esc(p.title)}</a></p>
<p class="muted" style="margin:0;font-size:.85rem">${esc(p.address)}</p>
<p style="margin:8px 0 0;font-weight:800;color:#C2410C">${money(p.price_amount)}</p></div>`).join('')}</div>`
    : `<p class="muted">No live listings in ${esc(g.area)} right now — <a href="/">browse all listings</a>.</p>`}
<h2>How to stay safe in ${esc(g.area)}</h2>
<ul>${g.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
${safety}
<h2>Related guides</h2>
<ul>${GUIDES.filter((x) => x.slug !== g.slug).slice(0, 5).map((x) => `<li><a href="/guides/${esc(x.slug)}/">${esc(x.h1)}</a></li>`).join('')}</ul>`;
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.meta_description, url, datePublished: TODAY, author: { '@type': 'Organization', name: 'Property Hub Uganda' } };
  return { title, description: g.meta_description, canonical: url, jsonLd, body };
}

/* ---------------- PNG (pure node, no deps) ---------------- */
const FONT = {
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,19,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],' ':[0,0,0,0,0,0,0],'-':[0,0,0,31,0,0,0],
};
const CRC = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}
function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
function ogCover() {
  const W = 1200, H = 630, buf = Buffer.alloc(W * H * 4);
  const put = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    const ia = a / 255;
    buf[i] = Math.round(buf[i] * (1 - ia) + r * ia);
    buf[i + 1] = Math.round(buf[i + 1] * (1 - ia) + g * ia);
    buf[i + 2] = Math.round(buf[i + 2] * (1 - ia) + b * ia);
    buf[i + 3] = 255;
  };
  const rect = (x0, y0, w, h, c, a = 255) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(x, y, c[0], c[1], c[2], a); };
  const disc = (cx, cy, r, c, a = 255) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) put(x, y, c[0], c[1], c[2], a); };
  // diagonal gradient: lake → teal → clay
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = (x / W * 0.6 + y / H * 0.4);
    let r, g, b;
    if (t < 0.55) { const k = t / 0.55; r = 11 + (14 - 11) * k; g = 59 + (79 - 59) * k; b = 68 + (92 - 68) * k; }
    else { const k = (t - 0.55) / 0.45; r = 14 + (194 - 14) * k; g = 79 + (65 - 79) * k; b = 92 + (12 - 92) * k; }
    const i = (y * W + x) * 4; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255;
  }
  disc(1010, 150, 120, [242, 183, 5], 40);
  disc(1010, 150, 74, [242, 183, 5], 235);
  // skyline
  let x = -20, seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  while (x < W + 40) {
    const bw = 60 + Math.floor(rnd() * 90), bh = 90 + Math.floor(rnd() * 150);
    rect(x, H - bh, bw, bh, [11, 45, 52], 150);
    for (let wy = H - bh + 18; wy < H - 24; wy += 34)
      for (let wx = x + 12; wx < x + bw - 16; wx += 30)
        if (rnd() > 0.55) rect(wx, wy, 13, 18, [242, 183, 5], 90 + Math.floor(rnd() * 120));
    x += bw + 12;
  }
  // house glyph
  const hx = 88, hy = 150;
  for (let i = 0; i < 78; i++) rect(hx - i, hy + i, 156 + i * 2, 1, [242, 183, 5]);
  rect(hx, hy + 78, 156, 104, [242, 183, 5]);
  rect(hx + 56, hy + 122, 44, 60, [226, 87, 31]);
  // text
  const text = (str, tx, ty, scale, c) => {
    let cx = tx;
    for (const ch of str.toUpperCase()) {
      const g = FONT[ch] || FONT[' '];
      for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++)
        if (g[r] & (1 << (4 - b))) rect(cx + b * scale, ty + r * scale, scale, scale, c);
      cx += 6 * scale;
    }
    return cx;
  };
  text('PROPERTY HUB', 300, 190, 11, [251, 246, 238]);
  text('UGANDA', 300, 290, 11, [242, 183, 5]);
  text('VERIFIED RENTALS - LAND - GUESTHOUSES', 300, 400, 4, [232, 226, 216]);
  text('NEVER PAY BEFORE VIEWING', 300, 450, 4, [242, 183, 5]);
  return encodePNG(W, H, buf);
}

/* ---------------- run ---------------- */
(async () => {
  if (!fs.existsSync(DIST)) { console.error('✖ dist/ not found. Run `vite build` first.'); process.exit(1); }
  const shellPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(shellPath)) { console.error('✖ dist/index.html missing.'); process.exit(1); }
  const shell = fs.readFileSync(shellPath, 'utf8');
  if (!shell.includes('<!--PRERENDER-->')) {
    console.error('✖ index.html is missing the <!--PRERENDER--> marker inside <div id="root">.');
    process.exit(1);
  }

  console.log('▸ prerender: loading data…');
  const { properties, brokers } = await loadData();
  console.log(`  source=${report.source} properties=${properties.length} brokers=${brokers.length}`);

  const urls = [
    { loc: abs('/'), pri: '1.0', freq: 'daily' },
    { loc: abs('/properties/'), pri: '0.9', freq: 'daily' },
    { loc: abs('/guides/'), pri: '0.8', freq: 'weekly' },
    { loc: abs('/services/'), pri: '0.7', freq: 'monthly' },
    { loc: abs('/about/'), pri: '0.5', freq: 'monthly' },
    { loc: abs('/contact/'), pri: '0.5', freq: 'monthly' },
  ];

  // home
  const homeBody = `
<h1>Houses for Rent, Apartments &amp; Land for Sale in Uganda</h1>
<p>Browse ${properties.length} verified rentals in Kampala, apartments in Naalya, guesthouses in Entebbe and titled land for sale in Wakiso. Direct broker contact — and never a viewing fee.</p>
<h2>Live listings (${properties.length})</h2>
<div class="grid">${properties.map((p) => `<div class="card">
<p style="margin:0 0 6px"><a href="/property/${esc(p.id)}/">${esc(p.title)}</a></p>
<p class="muted" style="margin:0;font-size:.85rem">◉ ${esc(p.address)} · ${esc(typeLabel(p.property_type))}</p>
<p style="margin:8px 0 0;font-weight:800;color:#C2410C">${money(p.price_amount)}${esc(suffix(p.property_type))}</p>
${p.verification_status === 'approved' ? '<span class="badge" style="margin-top:8px">✓ Verified</span>' : ''}
${p.broker ? `<p class="muted" style="margin:8px 0 0;font-size:.8rem"><a href="/broker/${esc(p.broker.id)}/">${esc(p.broker.business_name)}</a></p>` : ''}
</div>`).join('')}</div>
<h2>Popular neighbourhood guides</h2>
<ul>${GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}/">${esc(g.h1)}</a> — from ${money(g.price_from)}</li>`).join('')}</ul>
<h2>Verified brokers</h2>
<ul>${brokers.map((b) => `<li><a href="/broker/${esc(b.id)}/">${esc(b.business_name)}</a> — ${Number(b.average_rating || 0).toFixed(1)}★ (${Number(b.review_count || 0)} reviews)</li>`).join('')}</ul>
${safety}
<h2>Are you a broker?</h2>
<p>List your properties, get verified, and receive leads that are already scored for seriousness. <a href="/services/">See services and pricing</a> or <a href="/auth/">create a free broker hub</a>.</p>`;
  fs.writeFileSync(shellPath, render(shell, {
    title: 'Houses for Rent, Apartments & Land for Sale in Uganda | Property Hub',
    description: `Browse ${properties.length} verified rentals, apartments, guesthouses and titled land across Kampala, Wakiso, Entebbe and Mukono. Direct broker contact, no scams.`,
    canonical: abs('/'),
    jsonLd: { '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: properties.length,
      itemListElement: properties.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'RealEstateListing', name: p.title, url: abs(`/property/${p.id}/`) } })) },
    body: homeBody,
  }));

  // properties
  for (const p of properties) {
    write(path.join('property', String(p.id), 'index.html'), render(shell, propertyPage(p)));
    urls.push({ loc: abs(`/property/${p.id}/`), pri: '0.8', freq: 'weekly', lastmod: String(p.created_at || TODAY).slice(0, 10) });
    report.properties++;
  }
  // brokers
  for (const b of brokers) {
    write(path.join('broker', String(b.id), 'index.html'), render(shell, brokerPage(b, properties)));
    urls.push({ loc: abs(`/broker/${b.id}/`), pri: '0.6', freq: 'weekly' });
    report.brokers++;
  }
  // guides
  for (const g of GUIDES) {
    write(path.join('guides', g.slug, 'index.html'), render(shell, guidePage(g, properties)));
    urls.push({ loc: abs(`/guides/${g.slug}/`), pri: '0.7', freq: 'weekly' });
    report.guides++;
  }
  // guides index
  write(path.join('guides', 'index.html'), render(shell, {
    title: 'Neighbourhood guides | Property Hub Uganda',
    description: 'Prices, safety tips and live listings for the most searched neighbourhoods in Uganda.',
    canonical: abs('/guides/'),
    body: `<nav class="crumb"><a href="/">Home</a> › Guides</nav>
<h1>Neighbourhood guides</h1>
<p>Real price ranges, walking distances and safety notes for the areas people search most.</p>
<div class="grid">${GUIDES.map((g) => `<div class="card"><p style="margin:0 0 6px"><a href="/guides/${esc(g.slug)}/">${esc(g.h1)}</a></p>
<p class="muted" style="margin:0;font-size:.85rem">From ${money(g.price_from)} · ${esc(g.area)}</p></div>`).join('')}</div>`,
  }));
  // properties index
  write(path.join('properties', 'index.html'), render(shell, {
    title: 'All property listings in Uganda | Property Hub',
    description: `Browse all ${properties.length} verified rentals, apartments, guesthouses and land for sale across Uganda.`,
    canonical: abs('/properties/'),
    body: `<nav class="crumb"><a href="/">Home</a> › All listings</nav>
<h1>All property listings in Uganda</h1>
<div class="grid">${properties.map((p) => `<div class="card"><p style="margin:0 0 6px"><a href="/property/${esc(p.id)}/">${esc(p.title)}</a></p>
<p class="muted" style="margin:0;font-size:.85rem">${esc(p.address)}</p>
<p style="margin:8px 0 0;font-weight:800;color:#C2410C">${money(p.price_amount)}</p></div>`).join('')}</div>`,
  }));

  // sitemap
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod || TODAY}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
  report.urls = urls.length;

  // robots
  fs.writeFileSync(path.join(DIST, 'robots.txt'),
`User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /onboarding
Disallow: /ops
Disallow: /ops-console

Sitemap: ${SITE}/sitemap.xml
`);

  // OG image
  try { fs.writeFileSync(path.join(DIST, 'og-cover.png'), ogCover()); }
  catch (e) { warn('og-cover.png generation failed: ' + e.message); }

  // SPA fallback + Jekyll bypass
  fs.writeFileSync(path.join(DIST, '404.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>Redirecting… | Property Hub Uganda</title>
<script>(function(){var l=window.location;var keep=l.pathname.replace(/\\/+$/,'')||'/';l.replace(l.protocol+'//'+l.host+'${BASE}'+'?p='+encodeURIComponent(keep+l.search)+l.hash);})();</script>
</head><body></body></html>`);
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

  fs.writeFileSync(path.join(DIST, '_prerender-report.json'), JSON.stringify(report, null, 2));

  console.log(`✔ prerendered ${report.properties} property pages, ${report.brokers} broker pages, ${report.guides} guides`);
  console.log(`✔ sitemap.xml (${report.urls} urls), robots.txt, og-cover.png, 404.html, .nojekyll`);
  if (report.warnings.length) console.log(`⚠ ${report.warnings.length} warning(s) — see dist/_prerender-report.json`);
})().catch((e) => { console.error('✖ prerender failed:', e); process.exit(1); });
