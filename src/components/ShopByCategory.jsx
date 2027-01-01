import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES_DATA } from '../data/products';
import { TiltCard3D } from './ScrollScene3D';

/**
 * PROJECT AAZHI — SCENE 5: VISUAL PRODUCT DISCOVERY
 * Beautifully arranged jewellery category cards for:
 * - Necklaces
 * - Earrings
 * - Rings
 * - Bracelets
 * - Bangles
 * - Pendants
 * - Jewellery Sets
 */
export default function ShopByCategory() {
  const { navigate } = useStore();

  const handleSelectCategory = (catId) => {
    navigate('catalog', null, { category: catId, collection: 'All' });
  };

  return (
    <section className="shop-by-category-section" aria-label="Aazhi Categories">
      <div className="container-lux">
        <div className="section-title-lockup">
          <div className="section-eyebrow-container">
            <span className="eyebrow-line" />
            <span className="section-eyebrow-tag">COLLECTION DISCOVERY</span>
            <span className="eyebrow-line" />
          </div>
          <h2 className="section-heading-primary">Shop by Category</h2>
          <p className="section-heading-sub">
            Anti-tarnish fashion jewellery and artificial flower accessories with simple decorative stones and beads.
          </p>
        </div>

        {/* 7-Card Curated Luxury Grid */}
        <div className="category-cards-grid">
          {CATEGORIES_DATA.map((cat, index) => (
            <TiltCard3D key={cat.id} maxTilt={9} className="category-tilt-wrap">
              <article
                className={`category-tile ${index === 0 ? 'category-tile-featured' : ''}`}
                onClick={() => handleSelectCategory(cat.id)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSelectCategory(cat.id);
                }}
                aria-label={`Explore ${cat.name} Collection`}
              >
                <div className="category-img-container">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="cat-img"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = cat.fallbackImage || '/assets/logo_emerald.jpg';
                    }}
                  />
                  <div className="category-overlay-tint" />
                  <div className="category-gold-corner-sheen" />
                </div>

                <div className="category-tile-meta depth-z-md">
                  <span className="cat-piece-count">{cat.count}</span>
                  <h3 className="cat-title">{cat.name}</h3>
                  <p className="cat-brief-desc">{cat.desc}</p>
                  <div className="cat-action-pill">
                    <span>Explore Collection</span>
                    <ArrowRight size={14} className="cat-arrow-icon" />
                  </div>
                </div>
              </article>
            </TiltCard3D>
          ))}
        </div>
      </div>
    </section>
  );
}
