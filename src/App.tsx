import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import GuidesPage from './pages/GuidesPage';
import BrokerPortalPage from './pages/BrokerPortalPage';
import BrokerProfilePage from './pages/BrokerProfilePage';
import { useEffect } from 'react';
import { checkAndExpireOldLeads } from './lib/leads';

export default function App() {
  useEffect(() => {
    // Check for expired leads every 30 minutes
    checkAndExpireOldLeads();
    const interval = setInterval(checkAndExpireOldLeads, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
        <Route path="/broker/:id" element={<BrokerProfilePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/broker" element={<BrokerPortalPage />} />
      </Route>
    </Routes>
  );
}
