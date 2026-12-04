import { useEffect, useState } from 'react';
import { SEO } from '../components/SEO';
import { PropertyCard } from '../components/PropertyCard';
import { fetchRankedProperties, Property } from '../lib/api';

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchRankedProperties(12)
      .then(setProperties)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = query
    ? properties.filter(p =>
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.address.toLowerCase().includes(query.toLowerCase())
      )
    : properties;

  return (
    <>
      <SEO
        title="Houses for Rent, Apartments & Land for Sale in Uganda | Property Hub"
        description="Find verified houses for rent in Kampala, apartments in Naalya, guesthouses in Entebbe, and titled land for sale in Wakiso. Direct broker contact. No scams."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'RealEstateAgent',
          name: 'Property Hub Uganda',
          url: 'https://propertyhub.dpdns.org/',
          areaServed: ['Kampala', 'Wakiso', 'Entebbe', 'Mukono'],
          priceRange: 'UGX',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold flex-1">Houses for Rent & Land for Sale in Uganda</h1>
          <input
            type="search"
            placeholder="Search area, price, or broker…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full md:w-72 px-4 py-2 border rounded-xl"
          />
        </div>

        {loading ? (
          <p className="text-slate-500">Loading listings…</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-500">No properties found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </>
  );
}
