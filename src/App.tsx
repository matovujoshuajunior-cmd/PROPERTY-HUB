import { Routes, Route, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import BrokerProfilePage from './pages/BrokerProfilePage';
import BrokerPortalPage from './pages/BrokerPortalPage';
import BrokerDashboardPage from './pages/BrokerDashboardPage';

function NotFound() {
  return (
    <>
      <Helmet><title>Page not found | Property Hub Uganda</title><meta name="robots" content="noindex, follow" /></Helmet>
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-6xl font-extrabold text-indigo-600">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">This page does not exist</h1>
        <p className="text-slate-500 mt-2">The link may be broken, or the listing was removed.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl">Go home</Link>
          <Link to="/properties" className="border border-slate-300 hover:bg-slate-50 font-bold px-6 py-3 rounded-xl">Browse properties</Link>
        </div>
      </div>
    </>
  );
}

function GuidesRedirect() {
  if (typeof window !== 'undefined') window.location.replace('/guides/');
  return <div className="py-24 text-center text-slate-500">Opening the guides…</div>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
        <Route path="/broker/:id" element={<BrokerProfilePage />} />
        <Route path="/broker" element={<BrokerPortalPage />} />
        <Route path="/auth" element={<BrokerPortalPage />} />
        <Route path="/dashboard" element={<BrokerDashboardPage />} />
        <Route path="/guides" element={<GuidesRedirect />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
