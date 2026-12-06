import React from 'react';
import { ArrowRight, Droplets, ShieldCheck, Gem } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * PROJECT AAZHI — OUR STORY
 * Exact alignment with Master Design Board:
 * "Our Story - Rooted in heritage, crafted for the modern woman. READ MORE ->"
 */
export default function BrandStory() {
  const { navigate, showToast } = useStore();

  return (
    <section className="brand-storytelling-editorial" aria-label="Our Story">
      <div className="container-lux">
        <div className="our-story-banner-card">
          <div className="story-artisan-img-wrap">
            <img
              src="https://images.unsplash.com/photo-1531995811006-35cb42e1a022?q=85&w=1200&auto=format&fit=crop"
              alt="Artisan jeweler hand-crafting fine jewellery at workbench"
              className="story-artisan-img"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/assets/logo.jpg';
              }}
            />
          </div>

          <div className="story-text-column">
            <h2 className="story-title">Our Story</h2>
            <p className="story-subtitle">
              Rooted in heritage, crafted for the modern woman.
            </p>
            <p className="story-description">
              Every Project Aazhi creation is an ode to timeless Indian filigree combined with modern anti-tarnish metallurgy. Designed to be cherished and worn effortlessly every single day.
            </p>
            <button
              className="story-read-more-btn"
              onClick={() => showToast('Maison Project Aazhi: Founded to bring durable fine jewellery to modern women across India.')}
            >
              READ MORE <ArrowRight size={14} className="read-more-arrow" />
            </button>
          </div>
        </div>

        {/* 3 Craft Pillars */}
        <div className="story-pillars-grid">
          <div className="pillar-tile">
            <div className="pillar-icon-ring"><Droplets size={18} /></div>
            <h4>100% Waterproof</h4>
            <p>Designed for daily immersion without tarnishing or skin irritation.</p>
          </div>
          <div className="pillar-tile">
            <div className="pillar-icon-ring"><ShieldCheck size={18} /></div>
            <h4>18K Anti-Tarnish Gold</h4>
            <p>Certified purity with lifetime lustre and scratch-resistant coating.</p>
          </div>
          <div className="pillar-tile">
            <div className="pillar-icon-ring"><Gem size={18} /></div>
            <h4>Certified Stones</h4>
            <p>Lustrous freshwater pearls and hand-set conflict-free gems.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
