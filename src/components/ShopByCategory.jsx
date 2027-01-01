import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES_DATA } from '../data/products';
import { TiltCard3D } from './ScrollScene3D';

/**
 * AAZHI — Shop by Category
 * Displays the 3 core categories:
 * - Anti-Tarnish (Available Now)
 * - Artificial Flower (Coming Soon)
 * - Jewellery (Coming Soon)
 */
export default function ShopByCategory() {
  const { navigate, showToast } = useStore();

  const handleSelectCategory = (cat) => {
    if (cat.comingSoon) {
      showToast(`${cat.name} collection is coming soon! Follow @theaazhijewels.in for launch updates.`);
      return;
    }
    navigate('catalog', null, { category: 'All', collection: 'All' });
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
            Anti-tarnish pieces, artificial flower accessories, and more jewellery coming soon.
          </p>
        </div>

        {/* 3-Card Balanced Luxury Grid */}
        <div className="category-cards-grid category-cards-grid-3">
          {CATEGORIES_DATA.map((cat) => (
            <TiltCard3D key={cat.id} maxTilt={9} className="category-tilt-wrap">
              <article
                className={`category-tile ${cat.comingSoon ? 'category-tile-soon' : 'category-tile-featured'}`}
                onClick={() => handleSelectCategory(cat)}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSelectCategory(cat);
                }}
                aria-label={cat.comingSoon ? `${cat.name} — Coming Soon` : `Explore ${cat.name} Collection`}
              >
                <div className="category-img-container">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={`cat-img ${cat.comingSoon ? 'cat-img-logo' : ''}`}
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
                  <span className={`cat-piece-count ${cat.comingSoon ? 'soon-pill' : ''}`}>{cat.count}</span>
                  <h3 className="cat-title">{cat.name}</h3>
                  <p className="cat-brief-desc">{cat.desc}</p>
                  <div className="cat-action-pill">
                    <span>{cat.comingSoon ? 'Coming Soon' : 'Explore Collection'}</span>
                    {!cat.comingSoon && <ArrowRight size={14} className="cat-arrow-icon" />}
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
