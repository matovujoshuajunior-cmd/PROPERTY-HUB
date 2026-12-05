import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { PropertyCard } from '../components/PropertyCard';
import { supabase } from '../lib/supabase';
import type { Property } from '../lib/api';

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProperties() {
      try {
        console.log("Fetching properties from Supabase...");
        
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .limit(6);

        if (error) {
          console.error("Supabase error:", error);
          throw error;
        }
        
        console.log("Data received:", data);

        if (!data || data.length === 0) {
          // Fallback mock data matching your Property interface
          setProperties([
            { 
              id: '1', 
              title: 'Crystal Apartments', 
              price_amount: 1400000, 
              address: 'Nankulabye, Kampala', 
              property_type: 'rental',
              verification_status: 'approved',
              media_urls: [],
              broker: { id: 'b1', business_name: 'Emmanuel Property Broker' }
            } as any,
            { 
              id: '2', 
              title: 'Cheap Rental Single Room', 
              price_amount: 350000, 
              address: 'Kafeero Zone, Mulago', 
              property_type: 'rental',
              verification_status: 'approved',
              media_urls: [],
              broker: { id: 'b2', business_name: 'Mulago Home Finers' }
            } as any,
            { 
              id: '3', 
              title: 'Modern 3 Bedroom House', 
              price_amount: 450000000, 
              address: 'Kira, Wakiso', 
              property_type: 'sale',
              verification_status: 'approved',
              media_urls: [],
              broker: { id: 'b3', business_name: 'Sunshine Properties' }
            } as any,
          ]);
        } else {
          setProperties(data);
        }
      } catch (err: any) {
        console.error('Error fetching properties:', err);
        setError('Failed to load properties. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, []);

  return (
    <>
      <Helmet>
        <title>Home | Property Hub Uganda</title>
        <meta name="description" content="Find verified houses for rent, apartments, and land for sale across Uganda. Connect with trusted property brokers." />
      </Helmet>

      {/* HERO SECTION */}
      <section className="relative w-full bg-indigo-50 py-16 px-4 text-center overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <img 
            src="/hero.svg" 
            alt="Property Hub Uganda Skyline" 
            className="w-full max-w-3xl mx-auto h-auto mb-8 drop-shadow-xl"
          />
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            Find Your Perfect Property in Uganda
          </h1>
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto text-lg">
            Browse verified rentals, sales, and connect with trusted property brokers in Kampala, Wakiso, and beyond.
          </p>
        </div>
      </section>

      {/* LISTINGS SECTION */}
      <section className="max-w-7xl mx-auto py-16 px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Featured Properties</h2>
          <a href="/properties" className="text-indigo-600 font-semibold hover:text-indigo-800 transition">
            View all →
          </a>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-red-50 rounded-xl border border-red-100">
            <p className="text-red-600 font-medium">{error}</p>
          </div>
        ) : (
          /* Properties Grid using your PropertyCard component */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
