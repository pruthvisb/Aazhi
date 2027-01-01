import React from 'react';
import {
  ArrowRight,
  Sparkles,
  Heart,
  Flower2,
  MapPin,
  Phone,
  Mail,
  Clock,
  Truck,
  ShieldCheck
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * AAZHI — Dedicated About Us Page
 * Grounded exclusively in Priyadharshini R's verified Client Information Form.
 */
export default function AboutUsPage() {
  const { navigate } = useStore();

  return (
    <div className="about-page">
      {/* 1. Deep Emerald Editorial Hero */}
      <section className="about-hero">
        <div className="container-lux about-hero-inner">
          <div className="about-hero-logo-wrap">
            <img
              src="/assets/logo_emerald.jpg"
              alt="AAZHI Official Emerald & Gold Lotus Emblem"
              className="about-hero-logo"
            />
          </div>
          <span className="about-eyebrow">ABOUT AAZHI &middot; COIMBATORE, TAMIL NADU</span>
          <h1 className="about-hero-title">Your ocean, your elegance</h1>
          <p className="about-hero-sub">
            Founded by <strong>Priyadharshini R</strong> with a vision to bring girls and women unique,
            elegant, and affordable jewellery and accessories.
          </p>
        </div>
      </section>

      {/* 2. Founder's Story (Two-Column Architectural Layout) */}
      <section className="about-story-section">
        <div className="container-lux about-story-grid">
          <div className="about-photo-frame">
            <span className="circle-corner cc-tl" aria-hidden="true" />
            <span className="circle-corner cc-tr" aria-hidden="true" />
            <span className="circle-corner cc-bl" aria-hidden="true" />
            <span className="circle-corner cc-br" aria-hidden="true" />
            <img
              src="/assets/products/tulip-bloom-necklace-1.jpg"
              alt="Aazhi Tulip Bloom Beaded Necklace"
              className="about-photo-img"
            />
          </div>

          <div className="about-story-copy">
            <span className="section-eyebrow-tag">HOW IT BEGAN</span>
            <h2 className="about-section-heading">Beauty in Every Detail.</h2>

            <p>
              The idea behind AAZHI was born from a love for beauty, creativity, and jewellery.
              Every woman has her own unique beauty, and jewellery and accessories are what make
              her elegance stand out even more.
            </p>
            <p>
              What started as a personal passion — dressing up, accessorising, and creating
              different things at home — gradually turned into a bigger dream: turning that
              passion into a brand of its own.
            </p>
            <p>
              That is how AAZHI began — with a vision to bring girls and women unique, elegant,
              and affordable pieces that make them feel beautiful and confident without spending
              too much. AAZHI is not just a brand; it is a little piece of creativity, passion,
              and love for jewellery.
            </p>

            <div className="about-founder-sig">
              <strong>Priyadharshini R</strong>
              <span>Founder, Aazhi &middot; Coimbatore, Tamil Nadu</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. What Makes Our Pieces Special */}
      <section className="about-values-section">
        <div className="container-lux">
          <div className="section-title-lockup">
            <span className="section-eyebrow-tag">WHAT WE CREATE</span>
            <h2 className="section-heading-primary">Thoughtfully Selected &amp; Affordable</h2>
            <p className="section-heading-sub">
              We believe style doesn&apos;t have to be expensive — every piece is chosen with a touch of uniqueness, elegance, and creativity.
            </p>
          </div>

          <div className="about-pillars-grid">
            <article className="about-pillar-card">
              <div className="about-pillar-icon"><Sparkles size={20} /></div>
              <h3>Anti-Tarnish Jewellery</h3>
              <p>
                Everyday necklaces, chains, and pendants accented with simple decorative stones and
                beads — styled for effortless solo wear or layering.
              </p>
            </article>

            <article className="about-pillar-card">
              <div className="about-pillar-icon"><Flower2 size={20} /></div>
              <h3>Artificial Flower Accessories</h3>
              <p>
                Distinctive floral pieces designed for expressive styling, gifting, and festive
                occasions.
              </p>
            </article>

            <article className="about-pillar-card">
              <div className="about-pillar-icon"><Heart size={20} /></div>
              <h3>Custom Orders Available</h3>
              <p>
                Looking for something tailored? Custom requests are available for particular
                products — message us directly on WhatsApp.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Store Details & Policies */}
      <section className="about-info-section">
        <div className="container-lux">
          <div className="about-info-grid">
            <div className="about-info-card">
              <h3><Truck size={18} /> Shipping &amp; Dispatch</h3>
              <ul>
                <li><strong>Coverage:</strong> Across India</li>
                <li><strong>Dispatch Location:</strong> Coimbatore, Tamil Nadu (PIN 641654)</li>
                <li><strong>Handling Time:</strong> 1 to 3 days</li>
                <li><strong>Delivery Charge:</strong> Calculated by location</li>
              </ul>
            </div>

            <div className="about-info-card">
              <h3><ShieldCheck size={18} /> Orders &amp; Claims</h3>
              <ul>
                <li><strong>Payments:</strong> UPI &amp; Cards</li>
                <li><strong>Returns / Exchanges:</strong> No return or exchange</li>
                <li><strong>Claims Policy:</strong> An opening video is mandatory for any claims</li>
                <li><strong>Custom Requests:</strong> Available for particular products</li>
              </ul>
            </div>

            <div className="about-info-card">
              <h3><MapPin size={18} /> Connect With Aazhi</h3>
              <ul className="about-contact-list">
                <li>
                  <Phone size={14} />
                  <a href="tel:+917560919639">+91 75609 19639 (WhatsApp / Call)</a>
                </li>
                <li>
                  <Mail size={14} />
                  <a href="mailto:aazhi.in.contact@gmail.com">aazhi.in.contact@gmail.com</a>
                </li>
                <li>
                  <Clock size={14} />
                  <span>Support Hours: 9 AM – 9 PM IST</span>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/theaazhijewels.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-ig-link"
                  >
                    Instagram: @theaazhijewels.in &rarr;
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="about-cta-bar">
            <button
              className="btn-lux-primary"
              onClick={() => navigate('catalog')}
            >
              Explore Collections <ArrowRight size={15} />
            </button>
            <a
              href="https://wa.me/917560919639"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-lux-secondary"
            >
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
