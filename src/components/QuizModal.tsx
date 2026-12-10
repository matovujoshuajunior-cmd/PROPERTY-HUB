import { useState } from 'react';
import { supabase, sendEmail, sendSms, SITE_URL } from '../lib/supabase';
import { calculateLeadCost, loadPricing, type Property } from '../lib/api';

interface Props {
  open: boolean;
  onClose: () => void;
  property: Property;
}

const QUESTIONS = [
  { key: 'q1', title: 'When do you plan to move in or buy?', options: [
    { v: 3, l: 'Less than 1 month — ASAP' }, { v: 2, l: '1 – 6 months' }, { v: 1, l: 'More than 6 months' }] },
  { key: 'q2', title: 'How does your budget compare to this property?', options: [
    { v: 2, l: 'Matches or exceeds the asking price' }, { v: 1, l: 'Below the asking price' }] },
  { key: 'q3', title: 'Ready to view within the next 7 days?', options: [
    { v: 3, l: 'Yes, I am ready' }, { v: 2, l: 'Maybe — I want more information' }, { v: 1, l: 'No, not yet' }] },
  { key: 'q4', title: 'How serious are you about this property?', options: [
    { v: 3, l: 'Very serious — top choice' }, { v: 2, l: 'Interested but comparing' }, { v: 1, l: 'Just browsing' }] }
];

export function QuizModal({ open, onClose, property }: Props) {
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', whatsapp: '' });
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!open) return null;

  const total = QUESTIONS.reduce((s, q) => s + (answers[q.key] || 0), 0);
  const leadType = total >= 9 ? 'hot' : total >= 6 ? 'warm' : 'cold';

  const reset = () => {
    setStep(1); setDone(false); setError(null);
    setForm({ name: '', email: '', whatsapp: '' }); setAnswers({});
  };
  const close = () => { if (busy) return; reset(); onClose(); };

  const next = () => {
    const digits = form.whatsapp.replace(/\D/g, '');
    if (!form.name.trim() || !form.email.trim()) { setError('Please enter your name and email address.'); return; }
    if (digits.length < 9 || digits.length > 13) { setError('Enter a valid WhatsApp number, e.g. 0771234567.'); return; }
    setError(null); setStep(2);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const q of QUESTIONS) {
      if (!answers[q.key]) { setError('Please answer every question so the broker can prioritise you.'); return; }
    }
    setBusy(true); setError(null);
    try {
      const pricing = await loadPricing();
      const cost = calculateLeadCost(property.price_amount, leadType, property.property_type, pricing as any);

      const hourAgo = new Date(Date.now() - 3600000).toISOString();
      const { data: dup } = await supabase.from('lead_requests').select('id')
        .eq('property_id', property.id).eq('visitor_email', form.email.trim())
        .gte('created_at', hourAgo).limit(1);
      if (dup && dup.length) {
        setError('You already requested this property in the last hour. The broker has been notified — please wait for their response.');
        setBusy(false); return;
      }

      const { error: insErr } = await supabase.from('lead_requests').insert({
        property_id: property.id,
        broker_id: property.owner_id,
        visitor_name: form.name.trim(),
        visitor_email: form.email.trim(),
        visitor_whatsapp: form.whatsapp.trim(),
        quiz_answers: answers,
        total_score: total,
        lead_type: leadType,
        cost,
        status: 'pending',
        expires_at: new Date(Date.now() + 86400000).toISOString()
      });
      if (insErr) throw insErr;

      // 🔒 AUTO-PAUSE: Prevent duplicate leads while the broker reviews this one
      await supabase.from('properties').update({ is_paused: true }).eq('id', property.id);

      const { data: broker } = await supabase.from('profiles')
        .select('business_name,email,phone').eq('id', property.owner_id).maybeSingle();

      if (broker?.email) {
        const label = (v: number, arr: string[]) => arr[(v || 1) - 1] || '—';
        await sendEmail(
          broker.email,
          `New ${leadType.toUpperCase()} lead — ${property.title}`,
          `Hello ${broker.business_name || 'Broker'},\n\n` +
          `${leadType === 'hot' ? '🔥' : leadType === 'warm' ? '🌤' : '❄'} NEW ${leadType.toUpperCase()} LEAD\n` +
          `────────────────────────────\n` +
          `Property: ${property.title}\nArea: ${property.address}\n` +
          `Price: ${Number(property.price_amount).toLocaleString()} UGX\n` +
          `Score: ${total}/12\nUnlock fee: ${cost.toLocaleString()} UGX\n` +
          `Visitor: ${form.name.split(' ')[0]} ***\n\n` +
          `WHY THEY SCORED ${leadType.toUpperCase()}\n` +
          `  • Timeline: ${label(answers.q1, ['6+ months', '1–6 months', 'ASAP'])}\n` +
          `  • Budget: ${label(answers.q2, ['Below asking', 'Matches asking'])}\n` +
          `  • Viewing: ${label(answers.q3, ['Not ready', 'Wants info', 'Ready in 7 days'])}\n` +
          `  • Intent: ${label(answers.q4, ['Browsing', 'Comparing', 'Top choice'])}\n\n` +
          `Contact details stay hidden until you unlock. First broker to unlock wins.\n` +
          `This lead expires in 24 hours.\n\nUnlock now: ${SITE_URL}/dashboard\n\n— Property Hub`
        );
      }
      if (broker?.phone) {
        await sendSms(broker.phone, `New ${leadType.toUpperCase()} lead for "${String(property.title).slice(0, 28)}". Approve: ${SITE_URL}/dashboard`);
      }
      setDone(true);
    } catch (err: any) {
      setError(err?.message || 'Could not send your request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{done ? 'Request sent' : 'Connect with the broker'}</h2>
          <button onClick={close} disabled={busy} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-40" aria-label="Close">
            <i className="fas fa-xmark" />
          </button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">The broker has been notified</h3>
            <p className="text-slate-600 text-sm mb-6">
              Your interest in <strong>{property.title}</strong> was sent by email and SMS.
              <br /><br />
              ⚠️ The property is now <strong>temporarily paused</strong> to prevent duplicate inquiries while the broker reviews your request.
              <br /><br />
              Once the broker approves, you will receive their WhatsApp number.
            </p>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-left text-sm text-emerald-900 mb-6">
              <strong>Stay safe:</strong> never pay anything before you view the property in person.
            </div>
            <button onClick={close} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-6 space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm">
              <div className="font-semibold text-slate-900 line-clamp-1">{property.title}</div>
              <div className="text-slate-500 text-xs mt-0.5">{property.address}</div>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm">
                <i className="fas fa-circle-exclamation mr-2" />{error}
              </div>
            )}

            {step === 1 ? (
              <>
                <p className="text-sm text-slate-600">Your details stay hidden until the broker approves your request.</p>
                {(['name', 'email', 'whatsapp'] as const).map(k => (
                  <div key={k}>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                      {k === 'name' ? 'Full name' : k === 'email' ? 'Email address' : 'WhatsApp number'} *
                    </label>
                    <input
                      type={k === 'email' ? 'email' : 'text'} required value={form[k]}
                      onChange={e => setForm({ ...form, [k]: e.target.value })}
                      placeholder={k === 'name' ? 'Jane Nakato' : k === 'email' ? 'jane@example.com' : '0771234567'}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                ))}
                <button type="button" onClick={next} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition">
                  Next — 4 quick questions <i className="fas fa-arrow-right ml-1" />
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="text-slate-500">Live priority:</span>
                  <span className={`px-2 py-0.5 rounded-full ${leadType === 'hot' ? 'bg-rose-100 text-rose-700' : leadType === 'warm' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'}`}>
                    {leadType.toUpperCase()} · {total}/12
                  </span>
                </div>
                {QUESTIONS.map((q, i) => (
                  <div key={q.key} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <p className="font-semibold text-sm text-slate-900 mb-2">{i + 1}. {q.title}</p>
                    <div className="space-y-1.5">
                      {q.options.map(o => (
                        <label key={o.v} className={`flex items-center gap-2 text-sm p-2 rounded-lg cursor-pointer transition ${answers[q.key] === o.v ? 'bg-indigo-50 text-indigo-800 font-semibold' : 'hover:bg-white'}`}>
                          <input type="radio" name={q.key} className="accent-indigo-600"
                            checked={answers[q.key] === o.v}
                            onChange={() => setAnswers({ ...answers, [q.key]: o.v })} />
                          {o.l}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => setStep(1)} disabled={busy}
                    className="px-5 py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Back</button>
                  <button type="submit" disabled={busy}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-60">
                    {busy ? 'Sending…' : 'Send my request'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export default QuizModal;
