import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Award } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TiltCard3D } from './ScrollScene3D';

/**
 * AAZHI — 3D Depth Editorial Hero
 * Multi-plane parallax driven simultaneously by mouse scroll and pointer position.
 */
export default function HeroSection() {
  const { navigate } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollOffset, setScrollOffset] = useState(0);
  const heroRef = useRef(null);

  const SLIDES = [
    {
      id: 1,
      eyebrow: 'AAZHI • ANTI-TARNISH JEWELLERY & ARTIFICIAL FLOWER ACCESSORIES',
      headlineTop: 'Elegance',
      headlineBottom: 'That Speaks.',
      description: 'Discover affordable, distinctive jewellery and accessories designed to celebrate your everyday style.',
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=85&w=2400&auto=format&fit=crop',
      targetCollection: 'New Arrivals'
    },
    {
      id: 2,
      eyebrow: 'EVERYDAY COLLECTION • AAZHI',
      headlineTop: 'Radiance',
      headlineBottom: 'In Full Bloom.',
      description: 'Simple decorative stone accents and floral silhouettes curated for everyday and festive looks.',
      image: 'https://images.unsplash.com/photo-1611591475879-111100f28df0?q=85&w=2400&auto=format&fit=crop',
      targetCollection: 'New Arrivals'
    }
  ];

  const activeSlide = SLIDES[currentSlide];

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = null;
    const onScroll = () => {
      if (rafId != null) return;
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        setScrollOffset(Math.min(y, 900));
        rafId = null;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId != null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setPointer({ x, y });
  };

  const handleMouseLeave = () => setPointer({ x: 0, y: 0 });

  // Multi-plane 3D transforms
  const bgTransform = `translate3d(${(pointer.x * -14).toFixed(1)}px, ${(scrollOffset * 0.28 + pointer.y * -10).toFixed(1)}px, 0) scale(${(1.06 + scrollOffset * 0.00018).toFixed(3)})`;
  const textTransform = `translate3d(${(pointer.x * 10).toFixed(1)}px, ${(scrollOffset * -0.14 + pointer.y * 6).toFixed(1)}px, 0)`;
  const cardScrollTransform = `translate3d(${(pointer.x * 18).toFixed(1)}px, ${(scrollOffset * -0.26 + pointer.y * -12).toFixed(1)}px, 0)`;
  const ring1Transform = `translate3d(${(pointer.x * -24).toFixed(1)}px, ${(scrollOffset * -0.22).toFixed(1)}px, 0) rotateX(${(62 + scrollOffset * 0.04).toFixed(1)}deg) rotateZ(${(scrollOffset * 0.12).toFixed(1)}deg)`;
  const ring2Transform = `translate3d(${(pointer.x * 20).toFixed(1)}px, ${(scrollOffset * 0.16).toFixed(1)}px, 0) rotateY(${(52 - scrollOffset * 0.05).toFixed(1)}deg) rotateZ(${(-scrollOffset * 0.09).toFixed(1)}deg)`;

  return (
    <section
      ref={heroRef}
      className="hero-editorial-fullwidth hero-3d-stage"
      aria-label="Aazhi Campaign"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Plane (deepest Z) */}
      <div className="hero-viewport-frame">
        <picture className="hero-picture-layer">
          <source srcSet={activeSlide.image} media="(min-width: 1024px)" />
          <img
            src={activeSlide.image}
            alt="Aazhi anti-tarnish jewellery and accessories"
            className="hero-cinematic-img hero-3d-bg"
            style={{ transform: bgTransform }}
            loading="eager"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/assets/logo_emerald.jpg';
            }}
          />
        </picture>

        <div className="hero-editorial-scrim" />
        <div className="hero-ambient-warmth" />

        {/* Subtle Architectural 3D Hairline Gold Rings moving on scroll */}
        <div className="hero-3d-ring hero-3d-ring-1" style={{ transform: ring1Transform }} aria-hidden="true" />
        <div className="hero-3d-ring hero-3d-ring-2" style={{ transform: ring2Transform }} aria-hidden="true" />
      </div>

      {/* Carousel Arrows */}
      <button
        className="hero-nav-arrow arrow-left"
        onClick={() => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
        aria-label="Previous Campaign Slide"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        className="hero-nav-arrow arrow-right"
        onClick={() => setCurrentSlide((prev) => (prev + 1) % SLIDES.length)}
        aria-label="Next Campaign Slide"
      >
        <ChevronRight size={20} />
      </button>

      {/* Mid-Z & Front-Z Foreground Layers */}
      <div className="container-lux hero-content-overlay">
        <div className="hero-narrative-column hero-3d-mid" style={{ transform: textTransform }}>
          <div className="hero-eyebrow-pill">
            <span className="sparkle-gem">&#10022;</span>
            <span className="eyebrow-text">{activeSlide.eyebrow}</span>
          </div>

          <h1 className="hero-main-headline">
            {activeSlide.headlineTop}
            <br />
            {activeSlide.headlineBottom}
          </h1>

          <p className="hero-supporting-copy">{activeSlide.description}</p>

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

          <div className="hero-craft-strip">
            <div className="craft-item">
              <ShieldCheck size={15} className="craft-icon" />
              <span>Anti-Tarnish Jewellery &amp; Artificial Flower Accessories</span>
            </div>
            <span className="craft-sep">&bull;</span>
            <div className="craft-item">
              <Award size={15} className="craft-icon" />
              <span>Ships Across India in 1–3 Days</span>
            </div>
          </div>
        </div>

        {/* Front-Z Floating 3D Tilt Featured Card */}
        <div className="hero-3d-front" style={{ transform: cardScrollTransform }}>
          <TiltCard3D maxTilt={11}>
            <div
              className="hero-featured-piece-card"
              onClick={() => navigate('product-detail', 'tulip-bloom-beaded-necklace')}
            >
              <div className="piece-card-thumb depth-z-sm">
                <img src="/assets/products/tulip-bloom-necklace-1.jpg" alt="Tulip Bloom Beaded Necklace" />
              </div>
              <div className="piece-card-info depth-z-md">
                <span className="piece-badge">FEATURED PIECE</span>
                <h4 className="piece-title">Tulip Bloom Beaded Necklace</h4>
                <div className="piece-pricing">
                  <span className="current-price">₹799</span>
                </div>
                <span className="piece-view-link">Explore Design &rarr;</span>
              </div>
            </div>
          </TiltCard3D>
        </div>
      </div>
    </section>
  );
}
