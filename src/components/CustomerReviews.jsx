import React from 'react';
import { Star, CheckCircle, Quote } from 'lucide-react';
import { REVIEWS_DATA } from '../data/products';

export default function CustomerReviews() {
  return (
    <section className="customer-reviews-section">
      <div className="container-lux">
        <div className="section-title-lockup">
          <span className="section-eyebrow-tag">VERIFIED TESTIMONIALS</span>
          <h2 className="section-heading-primary">Loved by Connoisseurs</h2>
          <p className="section-heading-sub">
            Real impressions from women who wear Aazhi across India and around the globe.
          </p>
        </div>

        <div className="reviews-carousel-grid">
          {REVIEWS_DATA.map((rev) => (
            <div key={rev.id} className="review-card-lux">
              <Quote size={28} className="quote-icon" />

              <div className="review-stars-row">
                {[...Array(rev.rating)].map((_, i) => (
                  <Star key={i} size={14} fill="#C99A55" stroke="#C99A55" />
                ))}
                <span className="review-verified-badge">
                  <CheckCircle size={12} /> Verified Buyer
                </span>
              </div>

              <h4 className="review-headline">"{rev.title}"</h4>
              <p className="review-body-text">{rev.text}</p>

              <div className="review-author-footer">
                <div className="author-avatar-initials">
                  {rev.name.charAt(0)}
                </div>
                <div className="author-meta-stack">
                  <span className="author-name">{rev.name}</span>
                  <span className="author-product-bought">Purchased: {rev.product}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
