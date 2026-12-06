import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Award } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * PROJECT AAZHI — SCENE 3: IMMERSIVE HOMEPAGE HERO
 * Master Board Layout:
 * Headline:
 *   Elegance
 *   That Speaks.
 * Subtitle: "Discover jewellery that celebrates your individuality, beauty and timeless style."
 * CTAs: [EXPLORE COLLECTION ->] & [DISCOVER NEW ARRIVALS]
 * Carousel navigation: < and >, pagination dots ● ○ ○
 */
export default function HeroSection() {
  const { navigate } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);

  const SLIDES = [
    {
      id: 1,
      eyebrow: 'THE MAISON AAZHI • LOTUS ANTHOLOGY',
      headlineTop: 'Elegance',
      headlineBottom: 'That Speaks.',
      description: 'Discover jewellery that celebrates your individuality, beauty and timeless style.',
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=85&w=2400&auto=format&fit=crop',
      targetCollection: 'Royal Lotus Collection'
    },
    {
      id: 2,
      eyebrow: 'FESTIVE COLLECTION • AAZHI BLOSSOM',
      headlineTop: 'Radiance',
      headlineBottom: 'In Full Bloom.',
      description: 'An elegant fusion of pearls and floral artistry, handcrafted in 18K anti-tarnish gold.',
      image: 'https://images.unsplash.com/photo-1611591475879-111100f28df0?q=85&w=2400&auto=format&fit=crop',
      targetCollection: 'New Arrivals'
    }
  ];

  const activeSlide = SLIDES[currentSlide];

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  return (
    <section className="hero-editorial-fullwidth" aria-label="Haute Joaillerie Campaign">
      {/* Background Campaign Visual */}
      <div className="hero-viewport-frame">
        <picture className="hero-picture-layer">
          <source srcSet={activeSlide.image} media="(min-width: 1024px)" />
          <img
            src={activeSlide.image}
            alt="Maison Aazhi Muse adorned in 18K fine jewellery"
            className="hero-cinematic-img"
            loading="eager"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/assets/logo.jpg';
            }}
          />
        </picture>

        {/* Directional Scrim for effortless readability */}
        <div className="hero-editorial-scrim" />
        <div className="hero-ambient-warmth" />
      </div>

      {/* Left Carousel Arrow Button */}
      <button
        className="hero-nav-arrow arrow-left"
        onClick={handlePrevSlide}
        aria-label="Previous Campaign Slide"
      >
        <ChevronLeft size={20} />
      </button>

      {/* Right Carousel Arrow Button */}
      <button
        className="hero-nav-arrow arrow-right"
        onClick={handleNextSlide}
        aria-label="Next Campaign Slide"
      >
        <ChevronRight size={20} />
      </button>

      {/* Foreground Editorial Narrative Container */}
      <div className="container-lux hero-content-overlay">
        <div className="hero-narrative-column">
          {/* Eyebrow */}
          <div className="hero-eyebrow-pill">
            <span className="sparkle-gem">&#10022;</span>
            <span className="eyebrow-text">{activeSlide.eyebrow}</span>
          </div>

          {/* Headline matching Master Board */}
          <h1 className="hero-main-headline">
            {activeSlide.headlineTop}
            <br />
            {activeSlide.headlineBottom}
          </h1>

          {/* Supporting Text matching Master Board */}
          <p className="hero-supporting-copy">
            {activeSlide.description}
          </p>

          {/* Action Buttons matching Master Board */}
          <div className="hero-action-buttons">
            <button
              className="btn-lux-primary"
              onClick={() => navigate('catalog', null, { collection: activeSlide.targetCollection })}
            >
              EXPLORE COLLECTION <ArrowRight size={15} className="cta-arrow" />
            </button>

            <button
              className="btn-lux-secondary"
              onClick={() => navigate('catalog', null, { collection: 'New Arrivals' })}
            >
              DISCOVER NEW ARRIVALS
            </button>
          </div>

          {/* Carousel Pagination Dots */}
          <div className="hero-carousel-dots" role="tablist" aria-label="Slide Dots">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={currentSlide === idx}
                className={`dot-pill ${currentSlide === idx ? 'active' : ''}`}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Trust strip */}
          <div className="hero-craft-strip">
            <div className="craft-item">
              <ShieldCheck size={15} className="craft-icon" />
              <span>18K Anti-Tarnish Lifetime Lustre</span>
            </div>
            <span className="craft-sep">&bull;</span>
            <div className="craft-item">
              <Award size={15} className="craft-icon" />
              <span>100% Waterproof &amp; Hypoallergenic</span>
            </div>
            <span className="craft-sep">&bull;</span>
            <div className="craft-item">
              <span className="hallmark-stamp">BIS 750</span>
              <span>Govt. Hallmarked</span>
            </div>
          </div>
        </div>

        {/* Floating Featured Piece Tag */}
        <div className="hero-featured-piece-card" onClick={() => navigate('product-detail', 'blossom-pearl-necklace')}>
          <div className="piece-card-thumb">
            <img src="/assets/logo_transparent.png" alt="Blossom Pearl Necklace" />
          </div>
          <div className="piece-card-info">
            <span className="piece-badge">FEATURED PIECE</span>
            <h4 className="piece-title">Blossom Pearl Necklace</h4>
            <div className="piece-pricing">
              <span className="current-price">₹4,299</span>
              <span className="mrp-price">₹5,200</span>
            </div>
            <span className="piece-view-link">Explore Design &rarr;</span>
          </div>
        </div>
      </div>
    </section>
  );
}
