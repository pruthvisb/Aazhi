import React from 'react';
import { ArrowRight, Sparkles, Compass, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * PROJECT AAZHI — Brand Story
 * Editorial storytelling focused on identity, inspiration, craftsmanship & vision
 * without unverified historical or manufacturing claims.
 */
export default function BrandStory() {
  const { navigate } = useStore();

  return (
    <section id="about-us" className="brand-storytelling-editorial" aria-label="Brand Story">
      <div className="container-lux">
        <div className="our-story-banner-card">
          <div className="story-artisan-img-wrap">
            <img
              src="https://images.unsplash.com/photo-1531995811006-35cb42e1a022?q=85&w=1200&auto=format&fit=crop"
              alt="Aazhi jewellery and accessories detail"
              className="story-artisan-img"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/assets/logo_emerald.jpg';
              }}
            />
          </div>

          <div className="story-text-column">
            <span className="section-eyebrow-tag">ABOUT AAZHI</span>
            <h2 className="story-title">Beauty in Every Detail.</h2>
            <p className="story-subtitle">
              "Your ocean, your elegance"
            </p>
            <p className="story-description">
              The idea behind AAZHI was born from a love for beauty, creativity, and jewellery.
              Every woman has her own unique beauty, and jewellery and accessories are what make
              her elegance stand out even more. What started as a personal passion for dressing up
              and creating things at home grew into a vision by founder Priyadharshini R: to bring
              girls and women unique, elegant, and affordable pieces that help them feel confident
              without spending too much.
            </p>
            <p className="story-description">
              Every piece at AAZHI is thoughtfully selected with a touch of uniqueness, elegance,
              and creativity — because luxury does not have to be expensive.
            </p>
            <button
              type="button"
              className="story-read-more-btn"
              onClick={() => navigate('about')}
            >
              READ OUR STORY <ArrowRight size={14} className="read-more-arrow" />
            </button>
          </div>
        </div>

        {/* 3 Brand Vision Pillars */}
        <div className="story-pillars-grid">
          <div className="pillar-tile">
            <div className="pillar-icon-ring"><Sparkles size={18} /></div>
            <h4>Affordable Elegance</h4>
            <p>Distinctive, stylish pieces designed to stand out without overspending.</p>
          </div>
          <div className="pillar-tile">
            <div className="pillar-icon-ring"><Eye size={18} /></div>
            <h4>Thoughtfully Selected</h4>
            <p>Anti-tarnish, jewellery and artificial flower accessories chosen with care.</p>
          </div>
          <div className="pillar-tile">
            <div className="pillar-icon-ring"><Compass size={18} /></div>
            <h4>Custom Orders</h4>
            <p>Custom requests are available for particular products via WhatsApp support.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
