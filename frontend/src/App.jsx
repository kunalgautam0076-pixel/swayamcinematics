import { lazy, Suspense } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import HomePage from './pages/HomePage';

// Phase 4 & Phase 5 Pages (lazy-loaded)
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const ClientPortalPage = lazy(() => import('./pages/ClientPortalPage'));
const ClientGalleryPage = lazy(() => import('./pages/ClientGalleryPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const ReelsPage = lazy(() => import('./pages/ReelsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/client-portal" element={<ClientPortalPage />} />
          <Route path="/gallery/:slug" element={<ClientGalleryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/reels" element={<ReelsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="*"
            element={
              <div className="min-h-[60vh] max-w-2xl mx-auto px-4 py-24 text-center flex flex-col items-center justify-center">
                <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-3">
                  404 / Page Not Found
                </p>
                <h1 className="text-4xl sm:text-6xl mb-5">This frame is out of range.</h1>
                <p className="text-muted-light dark:text-muted-dark mb-8">
                  The page may have moved, or the address may be incomplete.
                </p>
                <Link
                  to="/"
                  className="premium-button min-h-[48px] px-6 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.2em] font-semibold flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Return Home
                </Link>
              </div>
            }
          />
        </Route>

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}