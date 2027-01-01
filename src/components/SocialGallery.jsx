import React from 'react';
import { Camera, ArrowUpRight } from 'lucide-react';
import { SOCIAL_GALLERY } from '../data/products';

function InstagramIcon({ size = 20, className = '' }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.8" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
  );
}

export default function SocialGallery() {
  return (
    <section className="social-gallery-section">
      <div className="container-lux">
        <div className="social-header-row">
          <div>
            <span className="section-eyebrow-tag">INSTAGRAM &bull; @theaazhijewels.in</span>
            <h2 className="section-heading-primary">Shop The Look</h2>
            <p className="section-heading-sub">
              Follow @theaazhijewels.in on Instagram to explore our latest pieces and styling inspiration.
            </p>
          </div>

          <a
            href="https://www.instagram.com/theaazhijewels.in"
            target="_blank"
            rel="noopener noreferrer"
            className="instagram-follow-btn"
          >
            <InstagramIcon size={16} /> Follow @theaazhijewels.in <ArrowUpRight size={14} />
          </a>
        </div>

        <div className="social-photos-grid">
          {SOCIAL_GALLERY.map((item) => (
            <div key={item.id} className="social-card-tile">
              <img src={item.image} alt={item.caption} className="social-tile-img" />
              <div className="social-hover-overlay">
                <InstagramIcon size={24} className="social-icon" />
                <span className="social-tag-handle">{item.tag}</span>
                <p className="social-caption">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
