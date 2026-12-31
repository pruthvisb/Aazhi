import React, { useState, useEffect } from 'react';
import './CinematicIntro.css';

/**
 * AAZHI — Emerald Botanical Architectural Intro
 * Pairs seamlessly with the official Deep Emerald & Gold Lotus emblem.
 */
export default function CinematicIntro({ onComplete }) {
  const [stage, setStage] = useState(0); // 0: idle, 1: brackets + emblem, 2: wordmark, 3: tagline, 4: slide reveal

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const quick = setTimeout(() => onComplete?.(), 220);
      return () => clearTimeout(quick);
    }

    const t1 = setTimeout(() => setStage(1), 140);
    const t2 = setTimeout(() => setStage(2), 540);
    const t3 = setTimeout(() => setStage(3), 860);
    const t4 = setTimeout(() => setStage(4), 2350);
    const t5 = setTimeout(() => onComplete?.(), 3150);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onComplete]);

  const handleSkip = (e) => {
    e?.stopPropagation();
    if (stage >= 4) return;
    setStage(4);
    setTimeout(() => onComplete?.(), 720);
  };

  return (
    <div
      className={`em-intro ${stage >= 4 ? 'opening' : ''}`}
      onClick={handleSkip}
      role="banner"
      aria-label="Aazhi brand opening"
    >
      {/* Left & Right Emerald Sliding Doors */}
      <div className="em-door em-door-left" aria-hidden="true" />
      <div className="em-door em-door-right" aria-hidden="true" />

      <div className="em-stage">
        <button type="button" className="em-skip" onClick={handleSkip} aria-label="Skip introduction">
          Skip &rarr;
        </button>

        {/* Architectural Gold Corner Brackets */}
        <div className={`em-corners ${stage >= 1 ? 'visible' : ''}`} aria-hidden="true">
          <span className="em-c em-tl" />
          <span className="em-c em-tr" />
          <span className="em-c em-bl" />
          <span className="em-c em-br" />
        </div>

        {/* Center Lockup using Official Emerald Logo */}
        <div className="em-lockup">
          <div className={`em-logo-frame ${stage >= 1 ? 'revealed' : ''}`}>
            <img
              src="/assets/logo_emerald.jpg"
              alt="AAZHI Official Emerald & Gold Lotus Logo"
              className="em-logo-img"
            />
          </div>

          <div className={`em-line ${stage >= 2 ? 'expanded' : ''}`} aria-hidden="true" />

          <p className={`em-tagline ${stage >= 3 ? 'revealed' : ''}`}>
            Your ocean, your elegance
          </p>
          <span className={`em-sub ${stage >= 3 ? 'revealed' : ''}`}>
            COIMBATORE &middot; AAZHI.IN
          </span>
        </div>

        {/* Slim Bottom Progress Bar */}
        <div className="em-bar-track" aria-hidden="true">
          <div className={`em-bar-fill ${stage >= 1 ? 'go' : ''}`} />
        </div>
      </div>
    </div>
  );
}
