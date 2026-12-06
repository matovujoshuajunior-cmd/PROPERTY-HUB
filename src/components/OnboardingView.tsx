interface OnboardingViewProps {
  onDone: () => void;
  onSkip: () => void;
}

export default function OnboardingView({ onDone, onSkip }: OnboardingViewProps) {
  const steps = [
    { num: '1', title: 'Add your first property', desc: 'Click Add Property in your dashboard. Enter the title, price, type, and area. Upload 2–3 clear photos. All listings require verification.', color: 'bg-indigo-100 text-indigo-700' },
    { num: '2', title: 'Verification is compulsory', desc: 'Every new listing is verified — this protects visitors from scams and builds your reputation. Cost: 5,000 UGX from your wallet.', color: 'bg-indigo-100 text-indigo-700' },
    { num: '3', title: 'Receive leads', desc: 'When a visitor is interested, they fill a short quiz. You\'ll be notified by SMS and email. Contact details stay hidden until you unlock.', color: 'bg-indigo-100 text-indigo-700' },
    { num: '4', title: 'Unlock serious leads', desc: 'You decide which leads to unlock. Once unlocked, you see the visitor\'s name, email, and WhatsApp number.', color: 'bg-indigo-100 text-indigo-700' },
    { num: '✓', title: 'Top up your wallet', desc: 'Click Top Up on your dashboard to add funds via MTN MoMo or Airtel Money.', color: 'bg-emerald-100 text-emerald-700' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 md:p-10">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">Welcome to Property Hub</h1>
          <p className="text-slate-500 mt-2">Here's how to start getting leads in 5 minutes.</p>
        </div>

        <div className="space-y-5">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-4 items-start">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full ${step.color} font-bold flex items-center justify-center`}>
                {step.num}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">{step.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <strong>💡 Pro tip:</strong> Listings with 3+ photos and detailed titles like <em>"2 Bedroom Apartment in Naalya under 800k"</em> get 4× more views than vague titles.
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button onClick={onDone} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold">
            Got it — take me to my dashboard →
          </button>
          <button onClick={onSkip} className="text-sm text-slate-500 px-4 py-3 hover:underline">
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
