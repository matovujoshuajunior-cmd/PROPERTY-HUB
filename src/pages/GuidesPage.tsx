import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

const guides = [
  { id: 'land-titles', icon: 'fa-file-signature', title: 'Understanding land titles in Uganda', body: 'Uganda has four main tenure systems: Mailo, Freehold, Leasehold and Customary. Before paying, request a copy of the title and run a search at the Ministry of Lands zonal office to confirm the registered owner, size, and any caveats or mortgages.' },
  { id: 'renting-checklist', icon: 'fa-list-check', title: 'The renting checklist', body: 'Visit in daylight. Test taps and sockets, check water pressure and tank storage, ask about power backup, confirm security and parking, and check phone network strength indoors. Agree in writing who repairs what, the deposit terms, and the notice period.' },
  { id: 'avoid-scams', icon: 'fa-triangle-exclamation', title: 'How to avoid rental scams', body: 'Never send money before physically viewing the property. Be suspicious of prices far below the area average, "agents" who refuse to meet at the property, or requests for viewing fees. Insist on a signed tenancy agreement and pay against a receipt.' },
];

export default function GuidesPage() {
  const [open, setOpen] = useState<string | null>(guides[0].id);

  return (
    <>
      <Helmet><title>Property Guides for Uganda | Renting, Buying & Land Titles</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Property guides</h1>
        <p className="text-slate-600 mt-3 text-lg">Practical, Uganda-specific advice to help you rent and buy safely.</p>

        <div className="mt-8 space-y-4">
          {guides.map((g) => {
            const isOpen = open === g.id;
            return (
              <section key={g.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <button onClick={() => setOpen(isOpen ? null : g.id)} className="w-full flex items-center gap-4 p-5 text-left hover:bg-slate-50 transition">
                  <span className="w-11 h-11 shrink-0 grid place-items-center rounded-xl bg-indigo-50 text-indigo-600"><i className={`fas ${g.icon}`}></i></span>
                  <h2 className="flex-1 font-semibold text-slate-900">{g.title}</h2>
                  <i className={`fas fa-chevron-down text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`}></i>
                </button>
                {isOpen && <p className="px-5 pb-6 pl-20 text-slate-600 leading-relaxed">{g.body}</p>}
              </section>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl bg-indigo-50 border border-indigo-100 p-7 text-center">
          <h2 className="font-bold text-slate-900 text-lg">Ready to start searching?</h2>
          <Link to="/properties" className="inline-block mt-4 bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700">Browse verified properties</Link>
        </div>
      </div>
    </>
  );
}
