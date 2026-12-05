   import { Helmet } from 'react-helmet-async';
   import { useParams } from 'react-router-dom';

   export default function PropertyDetailsPage() {
     const { id } = useParams();
     
     const property = {
       propertyId: id, 
       name: "Crystal Apartments",
       location: "Nankulabye, Kampala",
       price: "1,400,000 UGX",
       description: "A beautiful, secure, and spacious apartment located in the heart of Nankulabye."
     };

     return (
       <>
         <Helmet>
           <title>{property.name} - {property.location} | Property Hub Uganda</title>
           <meta name="description" content={`View details for ${property.name} in ${property.location}.`} />
         </Helmet>

         <div className="max-w-4xl mx-auto py-12 px-4">
           <div className="bg-white rounded-2xl shadow-lg overflow-hidden p-8">
             <p className="text-xs text-gray-400 mb-2">Listing ID: {property.propertyId}</p>
             <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
             <p className="text-2xl font-bold text-indigo-600 mt-2">{property.price}</p>
             <p className="text-gray-500 mt-1">📍 {property.location}</p>
             
             <div className="mt-8 border-t pt-6">
               <h2 className="text-xl font-semibold mb-3">Description</h2>
               <p className="text-gray-600 leading-relaxed">{property.description}</p>
             </div>
           </div>
         </div>
       </>
     );
   }
