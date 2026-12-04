import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { fetchGuides, Guide } from '../lib/api';

export default function GuidesDirectoryPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGuides()
      .then(setGuides)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO
        title="Uganda Property Guides | Property Hub"
        description="Neighborhood rental guides for Kampala, Wakiso, Entebbe and beyond — single rooms near Makerere, hostels near Mulago, apartments in Naalya and more."
        canonical="https://propertyhub.dpdns.org/guides"
      />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Property Guides</h1>
        <p className="text-slate-600 mb-6">
          Neighborhood guides to help you find a place in Uganda&apos;s most searched areas.
        </p>
        {loading ? (
          <p className="text-slate-500">Loading guides…</p>
        ) : guides.length === 0 ? (
          <p className="text-slate-500">No guides published yet.</p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guides.map((g) => (
              <li key={g.id} className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition">
                <Link to={`/guides/${g.slug}`} className="block">
                  <h2 className="font-semibold text-slate-800">{g.title}</h2>
                  <p className="text-slate-500 text-sm mt-1">{g.meta_description}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
