import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useStore } from '../context/StoreContext';

/**
 * AAZHI — Editorial "Join The Circle" Newsletter Section
 * Architectural emerald-and-gold card wired to Supabase newsletter_subscribers.
 */
export default function JoinTheCircle() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }

    setBusy(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('newsletter_subscribers')
          .insert({ email: clean, source: 'join_the_circle' });

        // Ignore duplicate email error (23505) so existing subscribers still see confirmation
        if (error && error.code !== '23505') {
          showToast('Could not save right now. Please try again later.');
          return;
        }
      }
      setSubscribed(true);
      setEmail('');
      showToast('Welcome to The Circle!');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="circle-section" aria-label="Join The Circle">
      <div className="container-lux">
        <div className="circle-card">
          {/* Corner Gold Brackets matching intro motif */}
          <span className="circle-corner cc-tl" aria-hidden="true" />
          <span className="circle-corner cc-tr" aria-hidden="true" />
          <span className="circle-corner cc-bl" aria-hidden="true" />
          <span className="circle-corner cc-br" aria-hidden="true" />

          <span className="circle-eyebrow">AAZHI &middot; UPDATES &amp; NEW ARRIVALS</span>
          <h2 className="circle-title">Join The Circle</h2>
          <p className="circle-subtitle">
            Be the first to discover new anti-tarnish jewellery, artificial flower jewellery &amp; accessories, and custom-order openings from Aazhi.
          </p>

          {subscribed ? (
            <div className="circle-success" role="status">
              <CheckCircle2 size={18} />
              <span>You&apos;re in The Circle. Thank you for joining Aazhi.</span>
            </div>
          ) : (
            <form className="circle-form" onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
                required
              />
              <button type="submit" disabled={busy}>
                <span>{busy ? 'Joining...' : 'Subscribe'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          )}

          <p className="circle-note">No spam. Only thoughtful updates from Coimbatore.</p>
        </div>
      </div>
    </section>
  );
}
