import React, { useState } from 'react';
import { ArrowRight, Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * PROJECT AAZHI — FOOTER & "JOIN OUR CIRCLE" NEWSLETTER
 * Exact alignment with Master Design Board
 */
export default function Footer() {
  const { navigate, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      setIsSubscribed(true);
      showToast('Welcome to our circle! You will receive exclusive collection previews.');
      setEmail('');
    } else {
      showToast('Please enter a valid email address.');
    }
  };

  return (
    <footer className="maison-editorial-footer" role="contentinfo">
      {/* "Join Our Circle" Newsletter Strip */}
      <div className="footer-newsletter-banner">
        <div className="container-lux newsletter-inner-grid">
          <div className="newsletter-text-block">
            <h3 className="newsletter-title">Join Our Circle</h3>
            <p className="newsletter-subtitle">
              Be the first to know about new collections, exclusive offers and more.
            </p>
          </div>

          <form className="newsletter-form-block" onSubmit={handleSubscribe}>
            {isSubscribed ? (
              <div className="newsletter-success-box">
                <CheckCircle2 size={18} /> You are now subscribed to our circle.
              </div>
            ) : (
              <div className="input-with-button">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address for newsletter"
                  required
                />
                <button type="submit" className="newsletter-submit-btn" aria-label="Submit email">
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="container-lux footer-content-grid">
        {/* Brand Column */}
        <div className="footer-brand-column">
          <div className="footer-logo-lockup" onClick={() => navigate('home')}>
            <img
              src="/assets/logo_transparent.png"
              alt="PROJECT AAZHI Logo"
              className="footer-emblem-img"
            />
            <div className="footer-brand-titles">
              <span className="brand-name-footer">PROJECT AAZHI</span>
              <span className="brand-tag-footer">FINE JEWELLERY</span>
            </div>
          </div>

          <p className="footer-brand-mission">
            Timeless luxury jewellery crafted for the modern woman. 18K anti-tarnish gold and ethical gemstones rooted in heritage.
          </p>

          <div className="footer-social-row">
            <span className="social-pill">&#9679; Instagram</span>
            <span className="social-pill">&#9679; Pinterest</span>
            <span className="social-pill">&#9679; Facebook</span>
          </div>
        </div>

        {/* Shop Column */}
        <div className="footer-nav-column">
          <h4>Shop</h4>
          <ul>
            <li><button onClick={() => navigate('catalog', null, { category: 'Necklaces' })}>Necklaces</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Earrings' })}>Earrings</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Rings' })}>Rings</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Bracelets' })}>Bracelets</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Bangles' })}>Bangles</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Jewellery Sets' })}>Jewellery Sets</button></li>
          </ul>
        </div>

        {/* Help Column */}
        <div className="footer-nav-column">
          <h4>Help</h4>
          <ul>
            <li><button onClick={() => navigate('account')}>Track Order</button></li>
            <li><button onClick={() => showToast('7-Day easy returns on all orders.')}>Returns</button></li>
            <li><button onClick={() => showToast('Free express insured shipping above ₹1,999.')}>Shipping</button></li>
            <li><button onClick={() => showToast('Care: Clean gently with our microfiber cloth.')}>FAQs</button></li>
            <li><button onClick={() => showToast('Concierge: concierge@projectaazhi.in')}>Contact Us</button></li>
          </ul>
        </div>

        {/* About Column */}
        <div className="footer-nav-column">
          <h4>About</h4>
          <ul>
            <li><button onClick={() => {
              const el = document.querySelector('.brand-storytelling-editorial');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}>Our Story</button></li>
            <li><button onClick={() => showToast('Craftsmanship: Hand-set stones & BIS 750 Hallmarking.')}>Craftsmanship</button></li>
            <li><button onClick={() => showToast('Care Guide: 18K Anti-Tarnish Lifetime Lustre.')}>Care Guide</button></li>
            <li><button onClick={() => showToast('Atelier: Chennai, Tamil Nadu, India')}>Store Locator</button></li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="footer-bottom-legal-bar">
        <div className="container-lux bottom-legal-flex">
          <p className="copyright-notice">
            &copy; 2026 Project Aazhi. All rights reserved.
          </p>
          <div className="bottom-policy-links">
            <button onClick={() => showToast('Privacy Policy: Your data is 100% confidential.')}>Privacy Policy</button>
            <span className="dot-sep">&bull;</span>
            <button onClick={() => showToast('Terms and Conditions apply.')}>Terms &amp; Conditions</button>
            <span className="dot-sep">&bull;</span>
            <button onClick={() => showToast('Free shipping above ₹1,999.')}>Shipping Policy</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
