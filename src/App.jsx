import React, { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import { AuthModal, SearchModal, Toast } from './components/Modals.jsx';
import Home from './pages/Home.jsx';

// Route-level code splitting for faster initial load (keeps Home eager for LCP)
const Destinations = lazy(() => import('./pages/Destinations.jsx'));
const DestinationDetail = lazy(() => import('./pages/DestinationDetail.jsx'));
const Packages = lazy(() => import('./pages/Packages.jsx'));
const PackageDetail = lazy(() => import('./pages/PackageDetail.jsx'));
const PlanTrip = lazy(() => import('./pages/PlanTrip.jsx'));
const BookingHub = lazy(() => import('./pages/BookingHub.jsx'));
const YourJourneys = lazy(() => import('./pages/YourJourneys.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.jsx'));
const CancellationPolicy = lazy(() => import('./pages/CancellationPolicy.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-56 rounded-full bg-[#EEF3EF] animate-pulse" />
      <div className="mt-4 h-4 w-80 max-w-full rounded-full bg-[#EEF3EF] animate-pulse" />
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-72 rounded-3xl bg-[#EEF3EF] animate-pulse" />
        <div className="h-72 rounded-3xl bg-[#EEF3EF] animate-pulse" />
        <div className="h-72 rounded-3xl bg-[#EEF3EF] animate-pulse hidden md:block" />
      </div>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <ScrollToTop />
      {!isHome && <Navbar />}

      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/destinations" element={<Destinations />} />
            <Route path="/destinations/:id" element={<DestinationDetail />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/packages/:id" element={<PackageDetail />} />
            <Route path="/book" element={<BookingHub />} />
            <Route path="/plan" element={<PlanTrip />} />
            <Route path="/journeys" element={<YourJourneys />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/cancellation-policy" element={<CancellationPolicy />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <AuthModal />
      <SearchModal />
      <Toast />
    </div>
  );
}
