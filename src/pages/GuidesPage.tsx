import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';

interface GuideContent {
  slug: string;
  title: string;
  area: string;
  intro: string;
  price: string;
  tips: string[];
}

const GUIDES: GuideContent[] = [
  {
    slug: 'single-rooms-near-makerere',
    title: 'Single rooms near Makerere University',
    area: 'Kikoni',
    intro: 'Kikoni and the streets around Makerere gate put you within walking distance of campus. Demand spikes at the start of each semester, so the best rooms go fast.',
    price: 'Typically UGX 200,000 – 450,000 per month for a self-contained single.',
    tips: [
      'Search 2–4 weeks before semester starts — the best rooms are gone by week one.',
      'Check water pressure and whether the bathroom is private or shared.',
      'Agree in writing whether rent includes water and electricity.'
    ]
  },
  {
    slug: 'hostels-near-mulago',
    title: 'Hostels near Mulago Hospital',
    area: 'Mulago',
    intro: 'Popular with medical interns, nurses and students who need to be at Mulago at odd hours. Being close matters most when your shift ends at midnight.',
    price: 'Typically UGX 150,000 – 400,000 per month depending on privacy and facilities.',
    tips: [
      'Visit in the evening too — check noise and compound security after dark.',
      'Walk the route to the hospital gate so you know exactly how long it takes.',
      'Ask whether power is on a prepaid meter and who pays for common areas.'
    ]
  },
  {
    slug: 'cheap-rooms-kikoni',
    title: 'Cheap rooms for rent in Kikoni',
    area: 'Kikoni',
    intro: 'Kikoni is one of Kampala\'s most affordable student neighbourhoods. Non-self-contained rooms are cheapest; self-contained singles cost more but save you queueing for a shared bathroom.',
    price: 'Typically UGX 120,000 – 300,000 per month; non-self-contained rooms sit at the lower end.',
    tips: [
      'For shared facilities, ask how many rooms share each bathroom and who cleans.',
      'Visit after a rainy day and check the compound drainage.',
      'Get a written receipt for any deposit, and confirm the landlord\'s identity.'
    ]
  },
  {
    slug: 'rooms-wandegeya',
    title: 'Rooms for rent in Wandegeya',
    area: 'Wandegeya',
    intro: 'Wandegeya sits between Makerere and the city centre — markets, taxis and food at every hour. It is lively, which is a feature or a bug depending on your sleep schedule.',
    price: 'Typically UGX 150,000 – 350,000 per month.',
    tips: [
      'Ask about noise — bars and nightlife run late on some streets.',
      'Check the distance to the taxi stage if you commute daily.',
      'Inspect door locks and compound lighting before paying a deposit.'
    ]
  },
  {
    slug: 'student-hostels-katanga',
    title: 'Student hostels in Katanga',
    area: 'Makerere',
    intro: 'Katanga is the classic on-campus-adjacent student village. Most hostels charge per semester rather than per month, and rooms fill up before orientation week.',
    price: 'Often UGX 400,000 – 900,000 per semester — always confirm whether the quote is per semester or per month.',
    tips: [
      'Confirm the billing period in writing before comparing prices.',
      'Ask what happens to your belongings during semester breaks.',
      'Book early — the affordable rooms are reserved weeks before semester.'
    ]
  },
  {
    slug: 'apartments-naalya',
    title: '2 bedroom apartments in Naalya',
    area: 'Naalya',
    intro: 'Naalya is a family favourite off the Northern Bypass — supermarkets, schools and newer apartment blocks with parking. A solid middle ground between space and price.',
    price: 'Typically UGX 700,000 – 1,500,000 per month for a 2-bedroom apartment.',
    tips: [
      'Ask about the water storage tank and backup power arrangements.',
      'Confirm whether a service charge applies and what it covers.',
      'Test the commute at rush hour before committing — the bypass jams.'
    ]
  },
  {
    slug: 'apartments-ntinda',
    title: 'Apartments for rent in Ntinda',
    area: 'Ntinda',
    intro: 'Ntinda is an established suburb with malls, restaurants and good schools. Rents are higher than Naalya, but you pay for convenience and a mature neighbourhood.',
    price: 'Typically UGX 800,000 – 2,500,000 per month depending on size and finish.',
    tips: [
      'Ask if rent includes service charge, garbage collection and security.',
      'Confirm your parking allocation — street parking gets tight.',
      'Check the backup water system, not just the mains connection.'
    ]
  },
  {
    slug: 'rentals-bukoto',
    title: 'Houses and apartments in Bukoto',
    area: 'Bukoto',
    intro: 'Bukoto is central and upscale, minutes from Kololo and Kisementi. Popular with professionals and expats — expect higher rents and larger deposits.',
    price: 'Typically UGX 1,000,000 – 3,500,000 per month for apartments and small houses.',
    tips: [
      'Deposits can be 2–3 months — get all terms in writing.',
      'Ask what the generator actually powers during outages.',
      'If you work from home, confirm which internet providers serve the building.'
    ]
  },
  {
    slug: 'bungalows-kisaasi',
    title: 'Bungalows for sale in Kisaasi',
    area: 'Kisaasi',
    intro: 'Kisaasi is one of Kampala\'s fastest-growing family suburbs, with new bungalows on titled plots. Buying here is a long game — do the paperwork properly.',
    price: 'Typically UGX 250M – 700M depending on plot size, title type and finish.',
    tips: [
      'Do a full title search at the lands registry before paying anything.',
      'Use your own lawyer for the sale agreement — not only the seller\'s.',
      'Have a surveyor verify the plot boundaries match the title.'
    ]
  },
  {
    slug: 'guesthouses-entebbe-airport',
    title: 'Guesthouses near Entebbe Airport',
    area: 'Entebbe',
    intro: 'For early flights, late arrivals and stopovers, staying near Entebbe Airport beats a 5am drive from Kampala. Many guesthouses cater specifically to travellers.',
    price: 'Typically UGX 60,000 – 250,000 per night.',
    tips: [
      'Confirm airport shuttle availability and 24-hour check-in.',
      'Ask about backup power and hot water reliability.',
      'Read recent reviews for cleanliness before booking.'
    ]
  }
];

export default function GuidesPage() {
  return (
    <>
      <Helmet>
        <title>Neighbourhood Guides — Rent &amp; Buy in Uganda | Property Hub Uganda</title>
        <meta name="description" content="Prices, practical tips and live listings for Uganda's most searched neighbourhoods — Kikoni, Wandegeya, Naalya, Ntinda, Bukoto, Kisaasi and Entebbe." />
        <link rel="canonical" href="https://www.propertyhubug.com/guides" />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900">Neighbourhood guides</h1>
        <p className="text-slate-500 mt-2">What things cost, what to check, and where to look — written for renters and buyers in Uganda.</p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GUIDES.map(g => (
            <Link key={g.slug} to={`/guides/${g.slug}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-300 hover:shadow-md transition block">
              <h2 className="font-bold text-slate-900">{g.title}</h2>
              <p className="text-sm text-slate-500 mt-2 line-clamp-3">{g.intro}</p>
              <span className="inline-block mt-3 text-indigo-600 text-sm font-semibold">
                Read guide <i className="fas fa-arrow-right ml-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

// Alias kept for compatibility with any existing imports elsewhere.
export { GuidesPage as GuidesDirectoryPage };

export function GuideDetailPage() {
  const { slug } = useParams();
  const guide = GUIDES.find(g => g.slug === slug);

  if (!guide) {
    return (
      <>
        <Helmet>
          <title>Guide not found | Property Hub Uganda</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold text-slate-900">We could not find that guide</h1>
          <p className="text-slate-500 mt-2">It may have moved. Browse all neighbourhood guides instead.</p>
          <Link to="/guides" className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl">All guides</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{guide.title} | Property Hub Uganda</title>
        <meta name="description" content={guide.intro.slice(0, 155)} />
        <link rel="canonical" href={`https://www.propertyhubug.com/guides/${guide.slug}`} />
      </Helmet>
      <article className="max-w-3xl mx-auto px-4 py-10">
        <Link to="/guides" className="text-sm text-indigo-600 font-semibold hover:underline">
          <i className="fas fa-arrow-left mr-1" />All guides
        </Link>
        <h1 className="text-3xl font-bold text-slate-900 mt-3">{guide.title}</h1>
        <p className="text-slate-600 mt-4 leading-relaxed">{guide.intro}</p>

        <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
          <h2 className="font-bold text-indigo-900 text-sm uppercase tracking-wide">What you will pay</h2>
          <p className="text-slate-700 mt-1">{guide.price}</p>
          <p className="text-xs text-slate-500 mt-2">Guideline ranges only — check live listings for current asking prices.</p>
        </div>

        <h2 className="text-xl font-bold text-slate-900 mt-8">Before you commit</h2>
        <ul className="mt-3 space-y-2">
          {guide.tips.map((t, i) => (
            <li key={i} className="flex gap-2 text-slate-700 text-sm">
              <i className="fas fa-check-circle text-emerald-600 mt-0.5" />{t}
            </li>
          ))}
        </ul>

        <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-900">
          <strong>View first, pay later:</strong> always see the property in person and agree terms in writing before any payment.
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/properties?q=${encodeURIComponent(guide.area)}`}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl">
            Browse live listings in {guide.area}
          </Link>
          <Link to="/properties" className="border border-slate-300 hover:bg-slate-50 font-bold px-6 py-3 rounded-xl text-slate-700">
            All properties
          </Link>
        </div>
      </article>
    </>
  );
}
