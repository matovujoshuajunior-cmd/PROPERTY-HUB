import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';

export default function PropertyDetailsPage() {
  // Extract the ID from the URL (e.g., /property/123)
  const { id } = useParams();
  
  // In a real app, you would fetch this data from Supabase using the 'id'
  const property = {
    propertyId: id, // We use the ID here so TypeScript doesn't complain
    name: "Crystal Apartments",
    location: "Nankulabye, Kampala",
    price: "1,400,000 UGX",
    description: "A beautiful, secure, and spacious apartment located in the heart of Nankulabye. Features include 24/7 water, backup generator, and ample parking."
  };

  return (
    <>
      {/* DYNAMIC SEO: Changes based on the property! */}
      <Helmet>
        <title>{property.name} - {property.location} | Property Hub Uganda</title>
        <meta name="description" content={`View details for ${property.name} in ${property.location}. Price: ${property.price}. Verified listing on Property Hub Uganda.`} />
      </Helmet>

      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="h-64 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500">Property Image Placeholder</span>
          </div>
          <div className="p-8">
            <span className="inline-block bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-bold mb-3">
              VERIFIED
            </span>
            {/* We display the ID here so TypeScript is happy and the page is dynamic */}
            <p className="text-xs text-gray-400 mb-2">Listing ID: {property.propertyId}</p>
            
            <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
            <p className="text-2xl font-bold text-indigo-600 mt-2">{property.price}</p>
            <p className="text-gray-500 mt-1 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              {property.location}
            </p>
            
            <div className="mt-8 border-t pt-6">
              <h2 className="text-xl font-semibold mb-3">Description</h2>
              <p className="text-gray-600 leading-relaxed">{property.description}</p>
            </div>

            <button className="w-full mt-8 bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition">
              Contact Broker
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
