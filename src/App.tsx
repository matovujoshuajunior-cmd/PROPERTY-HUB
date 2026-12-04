import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';

const HomePage = lazy(() => import('./pages/HomePage'));
const GuidesDirectoryPage = lazy(() => import('./pages/GuidesDirectoryPage'));
const GuideDetailPage = lazy(() => import('./pages/GuideDetailPage'));
const BrokerProfilePage = lazy(() => import('./pages/BrokerProfilePage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const StaticInfoPage = lazy(() => import('./pages/StaticInfoPage'));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading…</div>;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Layout>
            <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/guides" element={<GuidesDirectoryPage />} />
                <Route path="/guides/:slug" element={<GuideDetailPage />} />
                <Route path="/broker/:id" element={<BrokerProfilePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                <Route path="/about" element={<StaticInfoPage page="about" />} />
                <Route path="/contact" element={<StaticInfoPage page="contact" />} />
                <Route path="/privacy" element={<StaticInfoPage page="privacy" />} />
                <Route path="/terms" element={<StaticInfoPage page="terms" />} />
                <Route path="/index.html" element={<Navigate to="/" replace />} />
                <Route path="/about.html" element={<Navigate to="/about" replace />} />
                <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
                <Route path="/privacy.html" element={<Navigate to="/privacy" replace />} />
                <Route path="/terms.html" element={<Navigate to="/terms" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Layout>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}
