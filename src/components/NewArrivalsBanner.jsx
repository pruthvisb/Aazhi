import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * PROJECT AAZHI — NEW ARRIVALS BANNER
 * Matching Master Design Board layout:
 * "New Arrivals - Fresh designs for every occasion. SHOP NOW ->"
 */
export default function NewArrivalsBanner() {
  const { navigate } = useStore();

  return (
    <section className="new-arrivals-banner-section" aria-label="New Arrivals Showcase">
      <div className="container-lux">
        <div className="new-arrivals-banner-card" onClick={() => navigate('catalog', null, { collection: 'New Arrivals' })}>
          <div className="banner-content-column">
            <h2 className="banner-title">New Arrivals</h2>
            <p className="banner-subtitle">Fresh designs for every occasion.</p>
            <button className="banner-shop-now-btn">
              SHOP NOW <ArrowRight size={14} className="banner-arrow" />
            </button>
          </div>

          <div className="banner-visual-column">
            <img
              src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=85&w=1000&auto=format&fit=crop"
              alt="New Arrivals Anti-Tarnish Jewellery and Artificial Flower Accessories"
              className="banner-jewel-img"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/assets/logo_emerald.jpg';
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
