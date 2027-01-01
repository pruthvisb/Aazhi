import React from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
  FileText,
  Lock,
  Mail,
  Phone,
  MapPin,
  Clock
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const POLICY_TABS = [
  { id: 'policy-shipping', label: 'Shipping Policy', icon: Truck },
  { id: 'policy-returns', label: 'Returns & Claims', icon: RotateCcw },
  { id: 'policy-privacy', label: 'Privacy Policy', icon: Lock },
  { id: 'policy-terms', label: 'Terms & Conditions', icon: FileText },
  { id: 'contact', label: 'Contact Us', icon: Mail }
];

export default function PolicyPage({ page }) {
  const { navigate } = useStore();
  const activeId = POLICY_TABS.some((t) => t.id === page) ? page : 'policy-privacy';

  return (
    <section className="policy-page-wrapper" aria-label="Aazhi Policies and Contact Information">
      <div className="container-lux">
        <button
          type="button"
          className="auth-back-store-btn"
          onClick={() => navigate('home')}
        >
          <ArrowLeft size={15} /> Back to Storefront
        </button>

        {/* Hero Header */}
        <header className="policy-hero-header">
          <span className="policy-eyebrow">AAZHI &bull; AAZHI.IN</span>
          <h1>
            {activeId === 'policy-shipping' && 'Shipping & Delivery Policy'}
            {activeId === 'policy-returns' && 'Return, Refund & Cancellation Policy'}
            {activeId === 'policy-privacy' && 'Privacy Policy'}
            {activeId === 'policy-terms' && 'Terms & Conditions'}
            {activeId === 'contact' && 'Contact Us'}
          </h1>
          <p className="policy-updated">Last updated: January 2027</p>
        </header>

        {/* Quick Switcher Navigation */}
        <nav className="policy-tabs-bar" aria-label="Policy sections">
          {POLICY_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`policy-tab-pill ${activeId === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Page Content */}
        <article className="policy-content-card">
          {activeId === 'policy-shipping' && (
            <div className="policy-sections">
              <section>
                <h2>1. Shipping Coverage</h2>
                <p>
                  Aazhi ships across India from our dispatch location in{' '}
                  <strong>Coimbatore, Tamil Nadu (PIN: 641654)</strong>.
                </p>
              </section>

              <section>
                <h2>2. Order Processing &amp; Dispatch Time</h2>
                <p>
                  All confirmed orders are packed with care and dispatched within{' '}
                  <strong>1–3 business days</strong> (excluding Sundays and public holidays).
                  Orders for custom pieces may require additional preparation time, which will
                  be communicated directly when confirming the order.
                </p>
              </section>

              <section>
                <h2>3. Delivery Timelines &amp; Tracking</h2>
                <p>
                  Once dispatched via India Post or a partner courier service, estimated transit
                  typically depends on the destination PIN code across India. A tracking number
                  will be updated inside your <strong>My Orders</strong> section once shipped.
                </p>
              </section>

              <section>
                <h2>4. Shipping Charges</h2>
                <p>
                  Delivery charges are calculated based on the delivery location and parcel weight
                  at checkout. At present, there are no free-shipping threshold offers unless
                  explicitly announced on the website.
                </p>
              </section>

              <section>
                <h2>5. Damaged or Missing Packages</h2>
                <p>
                  If a parcel arrives visibly tampered with, please capture a clear, continuous
                  opening video from seal inspection to full unboxing before raising a claim with
                  our support team at{' '}
                  <a href="mailto:aazhi.in.contact@gmail.com">aazhi.in.contact@gmail.com</a> or{' '}
                  <a href="tel:+917560919639">+91 75609 19639</a>.
                </p>
              </section>
            </div>
          )}

          {activeId === 'policy-returns' && (
            <div className="policy-sections">
              <section className="policy-highlight-box">
                <ShieldCheck size={18} />
                <p>
                  <strong>Important:</strong> Aazhi follows a strict{' '}
                  <strong>No Return &amp; No Exchange</strong> policy. An unedited{' '}
                  <strong>opening video is mandatory</strong> for any damage or missing-item claim.
                </p>
              </section>

              <section>
                <h2>1. Returns &amp; Exchanges</h2>
                <p>
                  Due to hygiene and the delicate nature of fashion jewellery and artificial
                  flower accessories, we do <strong>not</strong> accept returns or exchanges for
                  change of mind, size preference, or color expectations under normal circumstances.
                </p>
              </section>

              <section>
                <h2>2. Damaged or Wrong Item Claims (Opening Video Mandatory)</h2>
                <ul>
                  <li>
                    Record a <strong>single, continuous, unedited opening video</strong> starting
                    before cutting the sealed outer packaging and clearly showing the shipping
                    label and all items inside.
                  </li>
                  <li>
                    Claims without a clear opening video cannot be processed.
                  </li>
                  <li>
                    Share your order ID and opening video via email at{' '}
                    <a href="mailto:aazhi.in.contact@gmail.com">aazhi.in.contact@gmail.com</a>{' '}
                    or WhatsApp at <a href="tel:+917560919639">+91 75609 19639</a> promptly after
                    delivery (support hours: 9 AM – 9 PM IST).
                  </li>
                </ul>
              </section>

              <section>
                <h2>3. Refunds for Approved Claims</h2>
                <p>
                  If a claim for a damaged, defective, or missing item is verified and approved,
                  we will arrange a replacement (subject to stock availability) or issue a refund
                  to the original payment method. Approved bank/UPI refunds typically reflect
                  within <strong>5–7 business days</strong> depending on your bank or payment provider.
                </p>
              </section>

              <section>
                <h2>4. Order Cancellations</h2>
                <p>
                  Cancellation requests are accepted only <strong>before</strong> an order has been
                  dispatched. Once dispatched, orders cannot be cancelled. Custom-made orders cannot
                  be cancelled once work has started.
                </p>
              </section>
            </div>
          )}

          {activeId === 'policy-privacy' && (
            <div className="policy-sections">
              <section>
                <h2>1. Information We Collect</h2>
                <p>
                  When you browse, create an account, subscribe to updates, or place an order on{' '}
                  <strong>aazhi.in</strong>, we collect information you voluntarily provide:
                </p>
                <ul>
                  <li>Name, email address, and phone number.</li>
                  <li>Delivery address and PIN code for order fulfillment.</li>
                  <li>Account preferences (saved addresses, wishlist items, and order history).</li>
                  <li>Newsletter email address if you choose to join our circle.</li>
                </ul>
              </section>

              <section>
                <h2>2. Payment Information</h2>
                <p>
                  Aazhi does <strong>not</strong> collect or store your debit/credit card numbers,
                  CVV, net banking credentials, or UPI PINs. Online payments are processed directly
                  through secure, PCI-DSS compliant payment gateways (such as Razorpay).
                </p>
              </section>

              <section>
                <h2>3. How We Use Your Information</h2>
                <ul>
                  <li>To process, pack, ship, and track your orders across India.</li>
                  <li>To send essential order, account verification, and support messages.</li>
                  <li>To respond to custom order inquiries and customer support requests.</li>
                  <li>To understand website performance and improve shopping usability.</li>
                </ul>
              </section>

              <section>
                <h2>4. Third-Party Services &amp; Data Protection</h2>
                <p>
                  We use trusted infrastructure providers to operate the store: Supabase
                  (authentication &amp; database), Vercel (hosting &amp; privacy-friendly web
                  analytics/performance metrics), shipping carriers for delivery, and our payment
                  gateway for checkout processing. We do <strong>not</strong> sell or rent your
                  personal data to marketers.
                </p>
              </section>

              <section>
                <h2>5. Your Rights &amp; Data Deletion</h2>
                <p>
                  You can update your profile, saved addresses, and email directly in your
                  account settings. To request access, correction, or deletion of your personal
                  data, contact us at{' '}
                  <a href="mailto:aazhi.in.contact@gmail.com">aazhi.in.contact@gmail.com</a>.
                </p>
              </section>
            </div>
          )}

          {activeId === 'policy-terms' && (
            <div className="policy-sections">
              <section>
                <h2>1. About Aazhi</h2>
                <p>
                  This website (<strong>aazhi.in</strong>) is operated by{' '}
                  <strong>Aazhi</strong> (Founder: <strong>Priyadharshini R</strong>), based in
                  Coimbatore, Tamil Nadu, India. By accessing or purchasing from this website, you
                  agree to these Terms &amp; Conditions.
                </p>
              </section>

              <section>
                <h2>2. Products &amp; Descriptions</h2>
                <p>
                  Aazhi specializes in <strong>anti-tarnish fashion jewellery</strong> and{' '}
                  <strong>artificial flower accessories</strong> featuring decorative stones and
                  beads. Our products are fashion accessories and are <strong>not</strong> sold as
                  fine gold, diamond, or certified precious-metal jewellery unless explicitly
                  stated otherwise. Slight color or lighting variations may occur across screens.
                </p>
              </section>

              <section>
                <h2>3. Pricing, Stock &amp; Payments</h2>
                <ul>
                  <li>All prices are listed in Indian Rupees (<strong>INR / ₹</strong>).</li>
                  <li>
                    Product availability is strictly limited to the stock quantity shown at
                    checkout. We reserve the right to cancel and refund any order affected by an
                    unexpected stock or pricing error.
                  </li>
                  <li>
                    Accepted payment methods are <strong>UPI</strong> and{' '}
                    <strong>Credit/Debit Cards</strong>. Cash on Delivery (COD) is currently not
                    available.
                  </li>
                </ul>
              </section>

              <section>
                <h2>4. Custom Orders</h2>
                <p>
                  Custom requests are available for selected products. Final pricing, design
                  details, and dispatch timelines for custom orders are confirmed directly via
                  our official contact channels before production begins.
                </p>
              </section>

              <section>
                <h2>5. Shipping, Returns &amp; Liability</h2>
                <p>
                  All orders are governed by our{' '}
                  <button
                    type="button"
                    className="policy-inline-link"
                    onClick={() => navigate('policy-shipping')}
                  >
                    Shipping Policy
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    className="policy-inline-link"
                    onClick={() => navigate('policy-returns')}
                  >
                    Return, Refund &amp; Cancellation Policy
                  </button>
                  .
                </p>
              </section>

              <section>
                <h2>6. Intellectual Property</h2>
                <p>
                  All brand logos, product photography, text, and visual designs displayed on{' '}
                  <strong>aazhi.in</strong> belong to Aazhi and may not be copied or reused
                  without prior written permission.
                </p>
              </section>

              <section>
                <h2>7. Governing Law</h2>
                <p>
                  These Terms &amp; Conditions are governed by the laws of India, with disputes
                  subject to the jurisdiction of courts in Coimbatore, Tamil Nadu.
                </p>
              </section>
            </div>
          )}

          {activeId === 'contact' && (
            <div className="policy-sections">
              <section>
                <h2>Get in Touch With Aazhi</h2>
                <p>
                  Have a question about an order, product care, shipping, or a custom piece?
                  Reach out through any of our verified channels below.
                </p>
              </section>

              <div className="contact-info-cards-grid">
                <a className="contact-detail-card" href="mailto:aazhi.in.contact@gmail.com">
                  <Mail size={20} />
                  <div>
                    <strong>Email Support</strong>
                    <span>aazhi.in.contact@gmail.com</span>
                  </div>
                </a>

                <a className="contact-detail-card" href="tel:+917560919639">
                  <Phone size={20} />
                  <div>
                    <strong>Phone / WhatsApp</strong>
                    <span>+91 75609 19639</span>
                  </div>
                </a>

                <div className="contact-detail-card">
                  <Clock size={20} />
                  <div>
                    <strong>Support Hours</strong>
                    <span>9:00 AM – 9:00 PM IST</span>
                  </div>
                </div>

                <div className="contact-detail-card">
                  <MapPin size={20} />
                  <div>
                    <strong>Business &amp; Dispatch Location</strong>
                    <span>Aazhi (Priyadharshini R), Coimbatore, Tamil Nadu — PIN 641654, India</span>
                  </div>
                </div>

                <a
                  className="contact-detail-card"
                  href="https://www.instagram.com/theaazhijewels.in"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <div>
                    <strong>Instagram</strong>
                    <span>@theaazhijewels.in</span>
                  </div>
                </a>
              </div>

              <section>
                <h2>Before Reporting a Claim</h2>
                <p>
                  Please include your <strong>Order ID</strong> and attach your unedited{' '}
                  <strong>opening video</strong> when contacting us about a damaged or missing
                  item so our team can resolve your request promptly.
                </p>
              </section>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
