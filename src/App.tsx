import { Routes, Route } from 'react-router-dom';

// Import your pages (adjust .tsx to .jsx if you are using JavaScript)
import HomePage from './pages/HomePage';
import GuidesPage from './pages/GuidesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
      </Routes>
    </div>
  );
}

export default App;
