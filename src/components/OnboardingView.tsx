interface Props { onDone: () => void; onSkip: () => void }

const STEPS = [
  { n: '1', t: 'List your first two properties', d: 'Add a specific title, the price, the area and 2–3 clear photos. Listings with three or more photos get roughly four times more views.' },
  { n: '2', t: 'Verification is free', d: 'Submit the landlord name, phone and proof of ownership. Our team reviews within 24 hours and publishes your listing with a green Verified badge.' },
  { n: '3', t: 'Visitors qualify themselves', d: 'Every enquiry answers four questions before it reaches you. You receive an SMS and email with the lead temperature and score — never a time-waster.' },
  { n: '4', t: 'Unlock only the leads you want', d: 'Contact details stay hidden until you unlock. Hot leads cost more because they convert; cold leads stay cheap. First broker to unlock wins.' },
  { n: '✓', t: 'Top up when you need to', d: 'Add funds by MTN MoMo or Airtel Money from your dashboard. No subscription, no listing fee, no lock-in.' }
];

export function OnboardingView({ onDone, onSkip }: Props) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 md:p-10">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">Welcome to Property Hub</h1>
          <p className="text-slate-500 mt-2">Here is how to reach your first serious lead in seven days.</p>
        </div>
        <div className="space-y-5">
          {STEPS.map(s => (
            <div key={s.n} className="flex gap-4">
              <div className={`shrink-0 w-10 h-10 rounded-full font-bold grid place-items-center ${s.n === '✓' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>{s.n}</div>
              <div>
                <h3 className="font-bold text-slate-900">{s.t}</h3>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">
          <strong>Pro tip:</strong> a title like <em>“2 bedroom apartment in Naalya under 800k”</em> outperforms a vague one every single time.
        </div>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button onClick={onDone} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition">Take me to my dashboard</button>
          <button onClick={onSkip} className="text-sm text-slate-500 px-4 py-3 hover:underline">Skip for now</button>
        </div>
      </div>
    </div>
  );
}

export default OnboardingView;
