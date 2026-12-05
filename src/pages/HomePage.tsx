import { Helmet } from 'react-helmet-async';

export default function HomePage() {
  return (
    <>
      {/* DYNAMIC SEO FOR HOME PAGE */}
      <Helmet>
        <title>Home | Property Hub Uganda</title>
        <meta name="description" content="Find verified houses for rent, apartments, and land for sale across Uganda. Connect with trusted property brokers." />
      </Helmet>

      {/* 1. HERO SECTION AT THE TOP */}
      <section className="w-full bg-indigo-50 py-12 px-4 text-center">
        {/* Your Hero SVG */}
        <img 
          src="/hero.svg" 
          alt="Property Hub Uganda - Find your perfect home" 
          className="max-w-4xl mx-auto w-full h-auto mb-8"
        />
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
          Find Your Perfect Property in Uganda
        </h1>
        <p className="text-gray-600 mt-4 max-w-2xl mx-auto text-lg">
          Browse verified rentals, sales, and connect with trusted property brokers in Kampala, Wakiso, and beyond.
        </p>
      </section>

      {/* 2. REST OF THE CONTENT AT THE BOTTOM */}
      <section className="max-w-7xl mx-auto py-12 px-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Properties</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Example Property Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <span className="inline-block bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-semibold mb-2">
                For Rent
              </span>
              <h3 className="text-xl font-bold text-gray-900">Crystal Apartments</h3>
              <p className="text-indigo-600 font-bold text-lg mt-1">1,400,000 UGX</p>
              <p className="text-gray-500 text-sm mt-2">📍 Nankulabye, Kampala</p>
              <p className="text-gray-600 text-sm mt-3">Managed by Emmanuel Property Broker</p>
            </div>
          </div>
          
          {/* Add more property cards here or map through your data */}
        </div>
      </section>
    </>
  );
}
