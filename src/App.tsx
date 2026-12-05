import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import GuidesPage from './pages/GuidesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';

// You can add your other pages here as you create them:
// import AuthPage from './pages/AuthPage';
// import DashboardPage from './pages/DashboardPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Optional: Add a global Navbar component here */}
      
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/guides/:id" element={<GuidesPage />} /> {/* Reusing for now, can make a GuideDetailPage later */}
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
        
        {/* Add Auth and Dashboard routes here when ready */}
        {/* <Route path="/login" element={<AuthPage />} /> */}
        {/* <Route path="/dashboard" element={<DashboardPage />} /> */}
      </Routes>

      {/* Optional: Add a global Footer component here */}
    </div>
  );
}

export default App;
