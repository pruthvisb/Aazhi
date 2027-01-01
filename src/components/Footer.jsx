import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * AAZHI — Footer & Verified Business Details
 * Populated directly from Client Information & Store Setup Form.
 */
export default function Footer() {
  const { navigate, showToast } = useStore();

  return (
    <footer className="maison-editorial-footer" role="contentinfo">
      {/* Main Footer Links & Verified Info */}
      <div className="container-lux footer-content-grid">
        <div className="footer-brand-column">
          <div className="footer-logo-lockup" onClick={() => navigate('home')}>
            <img
              src="/assets/logo_emerald.jpg"
              alt="AAZHI Official Emblem"
              className="footer-emblem-official"
            />
          </div>

          <p className="footer-brand-mission">
            Unique, elegant, and affordable anti-tarnish jewellery and artificial flower accessories,
            curated in Coimbatore, Tamil Nadu.
          </p>

          <div className="footer-contact-details">
            <div className="contact-line">
              <MapPin size={15} className="footer-contact-icon" />
              <span>Coimbatore, Tamil Nadu (Dispatch PIN: 641654)</span>
            </div>
            <a className="contact-line contact-link" href="tel:+917560919639">
              <Phone size={15} className="footer-contact-icon" />
              <span>+91 75609 19639 (9 AM – 9 PM IST)</span>
            </a>
            <a className="contact-line contact-link" href="mailto:aazhi.in.contact@gmail.com">
              <Mail size={15} className="footer-contact-icon" />
              <span>aazhi.in.contact@gmail.com</span>
            </a>
          </div>

          <div className="footer-social-row">
            <a
              href="https://www.instagram.com/theaazhijewels.in"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <span>@theaazhijewels.in</span>
            </a>
          </div>
        </div>

        {/* Shop Column */}
        <div className="footer-nav-column">
          <h4>Shop</h4>
          <ul>
            <li><button onClick={() => navigate('catalog', null, { category: 'Necklaces' })}>Necklaces</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Pendants' })}>Pendants</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Earrings' })}>Earrings</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Rings' })}>Rings</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Bracelets' })}>Bracelets</button></li>
            <li><button onClick={() => navigate('catalog', null, { category: 'Bangles' })}>Bangles</button></li>
          </ul>
        </div>

        {/* Help Column */}
        <div className="footer-nav-column">
          <h4>Help &amp; Policies</h4>
          <ul>
            <li><button onClick={() => navigate('account')}>Track Order</button></li>
            <li><button onClick={() => navigate('policy-shipping')}>Shipping Policy</button></li>
            <li><button onClick={() => navigate('policy-returns')}>Returns &amp; Claims</button></li>
            <li><button onClick={() => navigate('policy-privacy')}>Privacy Policy</button></li>
            <li><button onClick={() => navigate('policy-terms')}>Terms &amp; Conditions</button></li>
            <li><button onClick={() => navigate('contact')}>Contact Us</button></li>
          </ul>
        </div>

        {/* About Column */}
        <div className="footer-nav-column">
          <h4>About</h4>
          <ul>
            <li><button onClick={() => navigate('about')}>Our Story</button></li>
            <li><button onClick={() => showToast('Categories: Anti-tarnish Jewellery & Artificial Flower Accessories.')}>Categories</button></li>
            <li><button onClick={() => showToast('Accepted payments: UPI & Cards.')}>Payment Options</button></li>
            <li><button onClick={() => showToast('Preferred domain: aazhi.in')}>aazhi.in</button></li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="footer-bottom-legal-bar">
        <div className="container-lux bottom-legal-flex">
          <p className="copyright-notice">
            &copy; 2026 Aazhi (aazhi.in). All rights reserved.
          </p>
          <div className="bottom-policy-links">
            <button onClick={() => navigate('policy-privacy')}>Privacy Policy</button>
            <span className="dot-sep">&bull;</span>
            <button onClick={() => navigate('policy-terms')}>Terms</button>
            <span className="dot-sep">&bull;</span>
            <button onClick={() => navigate('policy-returns')}>Returns</button>
            <span className="dot-sep">&bull;</span>
            <button onClick={() => navigate('policy-shipping')}>Shipping</button>
            <span className="dot-sep">&bull;</span>
            <button onClick={() => navigate('contact')}>Contact</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
