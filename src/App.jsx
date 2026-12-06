import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import CinematicIntro from './components/CinematicIntro';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import TrustBadges from './components/TrustBadges';
import ShopByCategory from './components/ShopByCategory';
import NewArrivalsBanner from './components/NewArrivalsBanner';
import TrendingNow from './components/TrendingNow';
import FeaturedCollections from './components/FeaturedCollections';
import BrandStory from './components/BrandStory';
import CustomerReviews from './components/CustomerReviews';
import SocialGallery from './components/SocialGallery';
import Footer from './components/Footer';
import ProductListingPage from './components/ProductListingPage';
import ProductDetailPage from './components/ProductDetailPage';
import CheckoutPage from './components/CheckoutPage';
import CustomerAccount from './components/CustomerAccount';
import AdminDashboard from './components/AdminDashboard';
import CartDrawer from './components/CartDrawer';
import SearchModal from './components/SearchModal';
import QuickViewModal from './components/QuickViewModal';
import './App.css';

const STORAGE_KEY = 'aazhi_luxury_intro_seen';

function AppContent() {
  const { activeView, toast } = useStore();

  // Intro is shown only once per browser session unless explicitly replayed
  const [showIntro, setShowIntro] = useState(() => {
    try {
      const hasSeen = sessionStorage.getItem(STORAGE_KEY);
      return hasSeen !== 'true';
    } catch {
      return true;
    }
  });

  const [isReverseMode, setIsReverseMode] = useState(false);

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, 'true');
    } catch {}
    setShowIntro(false);
  };

  const handleReplayIntro = (inReverse = false) => {
    setIsReverseMode(inReverse);
    setShowIntro(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="aazhi-app-root">
      {/* Cinematic Intro Animation Overlay */}
      {showIntro && (
        <CinematicIntro
          onComplete={handleIntroComplete}
          isReverseMode={isReverseMode}
        />
      )}

      {/* Main Boutique Page Viewport */}
      <div className={`boutique-main-page ${!showIntro ? 'revealed' : 'waiting'}`}>
        <Navbar onReplayIntro={handleReplayIntro} />

        {/* Dynamic Route View Switching */}
        <main className="main-content-flow">
          {activeView === 'home' && (
            <>
              <HeroSection />
              <ShopByCategory />
              <NewArrivalsBanner />
              <TrendingNow />
              <FeaturedCollections />
              <TrustBadges />
              <BrandStory />
              <CustomerReviews />
              <SocialGallery />
            </>
          )}

          {activeView === 'catalog' && <ProductListingPage />}
          {activeView === 'product-detail' && <ProductDetailPage />}
          {activeView === 'checkout' && <CheckoutPage />}
          {activeView === 'account' && <CustomerAccount />}
          {activeView === 'admin' && <AdminDashboard />}
        </main>

        <Footer />
      </div>

      {/* Interactive Global Drawers and Modals */}
      <CartDrawer />
      <SearchModal />
      <QuickViewModal />

      {/* Luxury Toast Notification */}
      {toast && (
        <aside className="luxury-toast-pill" role="status" aria-live="polite">
          <span className="toast-sparkle">&#10022;</span>
          <span>{toast}</span>
        </aside>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
