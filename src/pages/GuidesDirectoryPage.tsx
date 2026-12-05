import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

const guides = [
  {
    id: 'first-time-buyer',
    title: 'First-Time Buyer\'s Guide in Uganda',
    excerpt: 'Everything you need to know about land titles, due diligence, and avoiding scams before purchasing property.',
  },
  {
    id: 'renting-checklist',
    title: 'The Ultimate Renting Checklist',
    excerpt: 'What to inspect, questions to ask your landlord, and understanding tenancy agreements in Uganda.',
  }
];

export default function GuidesPage() {
  return (
    <>
      <Helmet>
        <title>Real Estate Guides | Property Hub Uganda</title>
        <meta name="description" content="Expert guides on renting, buying, and investing in Ugandan real estate safely." />
      </Helmet>

      <div className="max-w-4xl mx-auto py-12 px-4">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Real Estate Guides</h1>
        <p className="text-gray-600 mb-8 text-lg">Educational resources to help you make smart property decisions.</p>
        
        <div className="space-y-6">
          {guides.map((guide) => (
            <Link 
              key={guide.id} 
              to={`/guides/${guide.id}`}
              className="block p-6 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <h2 className="text-xl font-semibold text-indigo-600">{guide.title}</h2>
              <p className="text-gray-600 mt-2">{guide.excerpt}</p>
              <span className="inline-block text-indigo-600 font-medium mt-4 text-sm">Read more →</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
