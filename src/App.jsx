import React, { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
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
import SocialGallery from './components/SocialGallery';
import JoinTheCircle from './components/JoinTheCircle';
import Footer from './components/Footer';
import RevealSection from './components/RevealSection';
import ProductListingPage from './components/ProductListingPage';
import ProductDetailPage from './components/ProductDetailPage';
import AboutUsPage from './components/AboutUsPage';
import CheckoutPage from './components/CheckoutPage';
import CustomerAccount from './components/CustomerAccount';
import AdminDashboard from './components/AdminDashboard';
import CartDrawer from './components/CartDrawer';
import SearchModal from './components/SearchModal';
import QuickViewModal from './components/QuickViewModal';
import AuthModal from './components/AuthModal';
import AuthPage from './components/AuthPage';
import PolicyPage from './components/PolicyPage';
import MobileBottomNav from './components/MobileBottomNav';
import { useScrollVars, ScrollProgressBar, ParallaxLayer3D } from './components/ScrollScene3D';
import './App.css';

const STORAGE_KEY = 'aazhi_luxury_intro_seen';

function AppContent() {
  const { activeView, toast } = useStore();
  useScrollVars();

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
        <ScrollProgressBar />
        <Navbar onReplayIntro={handleReplayIntro} />

        {/* Dynamic Route View Switching */}
        <main className="main-content-flow">
          {activeView === 'home' && (
            <>
              <HeroSection />
              <RevealSection><ShopByCategory /></RevealSection>
              <ParallaxLayer3D depth={32} tilt={5}><NewArrivalsBanner /></ParallaxLayer3D>
              <RevealSection><TrendingNow /></RevealSection>
              <RevealSection><FeaturedCollections /></RevealSection>
              <RevealSection><TrustBadges /></RevealSection>
              <ParallaxLayer3D depth={30} tilt={4}><BrandStory /></ParallaxLayer3D>
              <RevealSection><SocialGallery /></RevealSection>
              <RevealSection><JoinTheCircle /></RevealSection>
            </>
          )}

          {activeView === 'catalog' && <ProductListingPage />}
          {activeView === 'product-detail' && <ProductDetailPage />}
          {activeView === 'about' && <AboutUsPage />}
          {activeView === 'checkout' && <CheckoutPage />}
          {activeView === 'auth' && <AuthPage />}
          {activeView === 'account' && <CustomerAccount />}
          {activeView === 'admin' && <AdminDashboard />}
          {(activeView === 'policy-shipping' ||
            activeView === 'policy-returns' ||
            activeView === 'policy-privacy' ||
            activeView === 'policy-terms' ||
            activeView === 'contact') && <PolicyPage page={activeView} />}
        </main>

        <Footer />
      </div>

      {/* Interactive Global Drawers and Modals */}
      <CartDrawer />
      <SearchModal />
      <QuickViewModal />
      <AuthModal />
      <MobileBottomNav />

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
      <Analytics />
      <SpeedInsights />
    </StoreProvider>
  );
}
