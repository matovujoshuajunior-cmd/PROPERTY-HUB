import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { formatPrice } from '../lib/api';

type Msg = { who: 'bot' | 'user'; text: string; links?: { href: string; label: string; sub: string }[] };

const AREAS = ['kikoni', 'katanga', 'wandegeya', 'mulago', 'makerere', 'naalya', 'ntinda', 'bukoto', 'kisaasi', 'naguru', 'kololo', 'muyenga', 'kira', 'entebbe', 'mukono', 'jinja', 'kampala', 'wakiso', 'gayaza', 'kyanja'];

const KB = [
  { k: ['safe', 'scam', 'trust', 'verified', 'fraud', 'legit'], r: 'Three protections: a Verified badge means our team reviewed the property, a Trusted badge means the broker holds 4★ or better across 10+ reviews, and you should never pay before viewing in person.', q: ['How do I contact a broker?', 'Is browsing free?', 'Rooms in Kikoni'] },
  { k: ['contact', 'broker', 'reach', 'connect', 'talk'], r: 'Open any listing and press Connect. You answer four short questions, the broker is notified by SMS and email, and once they approve you receive their WhatsApp number.', q: ['Is this site safe?', 'What does it cost?', 'Apartments in Naalya'] },
  { k: ['cost', 'price', 'fee', 'pay', 'free', 'money'], r: 'Browsing and contacting brokers is completely free for visitors. If anyone asks for a viewing fee before showing you the property, that is a scam — report it from their profile.', q: ['Is this site safe?', 'How do I contact a broker?', 'Show me listings'] },
  { k: ['list', 'add', 'post', 'broker portal', 'sign up', 'register', 'sell'], r: 'Brokers list free. Open the broker portal, create an account, then add your properties — verification carries no fee while we grow inventory.', q: ['What does a lead cost?', 'Is this site safe?', 'Rooms in Wandegeya'] },
  { k: ['report', 'complain', 'problem', 'bad'], r: 'Open the broker profile and press Report. Reports are anonymous to the broker and reviewed by our team.', q: ['Is this site safe?', 'How do I search?', 'Show me listings'] },
  { k: ['hi', 'hello', 'hey', 'help', 'start'], r: 'Hi — I can search live listings for you, explain how contact works, or help you list a property. Try an area name or a budget.', q: ['Rooms in Kikoni', 'Apartments under 800k', 'Is this site safe?'] }
];

function priceHint(t: string) {
  const m = t.match(/(?:under|below|less than|<)\s*(\d+(?:\.\d+)?)\s*([km]?)/i);
  if (!m) return null;
  let v = parseFloat(m[1]);
  if (m[2].toLowerCase() === 'k') v *= 1000;
  if (m[2].toLowerCase() === 'm') v *= 1000000;
  return v;
}

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { who: 'bot', text: 'Hi — I can search live listings, explain how to reach a broker, or help you list a property. What do you need?' }
  ]);
  const [quick, setQuick] = useState(['Rooms in Kikoni', 'Apartments under 800k', 'Is this site safe?', 'How do I contact a broker?']);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs, typing, open]);

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setInput('');
    setMsgs(m => [...m, { who: 'user', text }]);
    setTyping(true);

    const t = text.toLowerCase();
    const area = AREAS.find(a => t.includes(a));
    const cap = priceHint(t);

    if (area || cap) {
      let q = supabase.from('properties')
        .select('id,title,address,price_amount,verification_status')
        .eq('is_paused', false).limit(3);
      if (area) q = q.ilike('address', `%${area}%`);
      if (cap) q = q.lte('price_amount', cap);
      const { data } = await q;
      setTyping(false);
      if (data && data.length) {
        setMsgs(m => [...m, {
          who: 'bot',
          text: `I found ${data.length} listing${data.length === 1 ? '' : 's'}${area ? ` in ${area[0].toUpperCase() + area.slice(1)}` : ''}${cap ? ` under ${formatPrice(cap)}` : ''}:`,
          links: data.map((p: any) => ({
            href: `/property/${p.id}`,
            label: `${p.title}${p.verification_status === 'approved' ? ' ✅' : ''}`,
            sub: `${formatPrice(p.price_amount)} · ${(p.address || '').split(',')[0]}`
          }))
        }]);
        setQuick(['Show cheaper options', 'How do I contact a broker?', 'Is this site safe?']);
      } else {
        setMsgs(m => [...m, { who: 'bot', text: `Nothing matches${area ? ` in ${area}` : ''}${cap ? ` under ${formatPrice(cap)}` : ''} right now. Try a nearby area or a higher budget.` }]);
        setQuick(['Show me listings', 'Rooms in Wandegeya', 'How do I contact a broker?']);
      }
      return;
    }

    if (/^(show me listings|show listings|browse)/.test(t)) {
      setTyping(false);
      setMsgs(m => [...m, { who: 'bot', text: 'Here is the full live inventory:', links: [{ href: '/properties', label: 'Browse all properties', sub: 'Filter by area, type and price' }] }]);
      setQuick(['Is this site safe?', 'How do I contact a broker?', 'Rooms in Kikoni']);
      return;
    }

    let best: typeof KB[0] | null = null, score = 0;
    KB.forEach(item => {
      const s = item.k.reduce((acc, k) => acc + (t.includes(k) ? k.length : 0), 0);
      if (s > score) { score = s; best = item; }
    });
    setTyping(false);
    if (best) {
      const hit = best as typeof KB[0];
      setMsgs(m => [...m, { who: 'bot', text: hit.r }]);
      setQuick(hit.q);
    } else {
      setMsgs(m => [...m, { who: 'bot', text: 'Try an area like Ntinda or Kikoni and I will search live listings, or ask about safety, cost or contacting a broker.' }]);
      setQuick(['Rooms in Kikoni', 'Is this site safe?', 'What does it cost?']);
    }
  };

  return (
    <>
      {!open && (
        <button onClick={() => { setOpen(true); setSeen(true); }} aria-label="Open assistant"
          className="fixed bottom-6 left-6 z-[60] w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xl shadow-xl shadow-indigo-500/40 grid place-items-center transition hover:scale-105">
          <i className="fas fa-comments" />
          {!seen && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-[10px] font-bold grid place-items-center border-2 border-white">1</span>}
        </button>
      )}
      {open && (
        <div className="fixed bottom-6 left-6 z-[60] w-[min(370px,calc(100vw-2rem))] max-h-[min(560px,calc(100vh-6rem))] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm"><i className="fas fa-headset mr-2" />Property Hub assistant</div>
              <div className="text-[11px] text-indigo-200">Searches live listings</div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 grid place-items-center"><i className="fas fa-xmark text-xs" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[88%] text-sm leading-relaxed px-3 py-2 rounded-2xl ${m.who === 'bot' ? 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm' : 'bg-indigo-600 text-white ml-auto rounded-br-sm'}`}>
                <div>{m.text}</div>
                {m.links && (
                  <div className="mt-2 space-y-1.5">
                    {m.links.map((l, j) => (
                      <Link key={j} to={l.href} onClick={() => setOpen(false)} className="block bg-indigo-50 hover:bg-indigo-100 rounded-lg px-2.5 py-1.5 transition">
                        <div className="font-semibold text-indigo-800 text-[13px] line-clamp-1">{l.label}</div>
                        <div className="text-[11px] text-indigo-600">{l.sub}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {typing && <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3 py-2 text-sm text-slate-400 max-w-[60%]">Searching…</div>}
            <div ref={endRef} />
          </div>
          <div className="px-3 py-2 border-t border-slate-100 flex flex-wrap gap-1.5 bg-white">
            {quick.map(q => (
              <button key={q} onClick={() => ask(q)} className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full hover:bg-indigo-100 transition">{q}</button>
            ))}
          </div>
          <form onSubmit={e => { e.preventDefault(); ask(input); }} className="p-2.5 border-t border-slate-200 flex gap-2 bg-white">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about an area or budget…"
              className="flex-1 border border-slate-200 rounded-full px-4 py-2 text-sm outline-none focus:border-indigo-500" />
            <button type="submit" aria-label="Send" className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white grid place-items-center shrink-0"><i className="fas fa-paper-plane text-xs" /></button>
          </form>
        </div>
      )}
    </>
  );
}

export default Chatbot;
