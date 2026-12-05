   import { Helmet } from 'react-helmet-async';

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
           
           <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100">
             <h2 className="text-xl font-semibold text-indigo-600">First-Time Buyer's Guide</h2>
             <p className="text-gray-600 mt-2">Everything you need to know about land titles and avoiding scams.</p>
           </div>
         </div>
       </>
     );
   }
