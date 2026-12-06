import React, { useState, useEffect, useRef } from 'react';
import './CinematicIntro.css';

/**
 * PROJECT AAZHI — CINEMATIC BRAND REVEAL INTRO
 * Pure, refined Haute Joaillerie reveal (Wave-free)
 * 
 * Flow:
 * 1. Deep burgundy & dark wine velvet ambiance (#4A080F / #28050A)
 * 2. Subtle golden light appears at center/apex of the emblem
 * 3. Emblem curves illuminate in warm champagne and rose gold with metallic reflections
 * 4. Delicate floating golden stardust
 * 5. Brand name "AAZHI" revealed with luxury typography
 * 6. Bottom tagline "Your elegance, your ocean" glows gently
 * 7. Seamless cinematic dissolve into the main boutique
 */
export default function CinematicIntro({ onComplete, isReverseMode = false }) {
  // Animation Phases:
  // 0: Deep Burgundy silence
  // 1: Center/top golden light ignites (0.2s)
  // 2: Light travels down emblem curves (0.6s)
  // 3: Entire emblem illuminates in champagne & rose gold with metallic reflections (1.1s)
  // 4: Brand name AAZHI & glowing tagline illuminate (1.8s)
  // 5: Full radiant harmony & breathing (2.6s)
  // 6: Smooth cinematic transition into main boutique (3.8s)
  const [phase, setPhase] = useState(0);
  const [isDismissing, setIsDismissing] = useState(false);

  const logoRef = useRef(null);

  // Sequence Timeline Choreography (~3.8s total)
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 200);
    const t2 = setTimeout(() => setPhase(2), 600);
    const t3 = setTimeout(() => setPhase(3), 1100);
    const t4 = setTimeout(() => setPhase(4), 1800);
    const t5 = setTimeout(() => setPhase(5), 2600);
    const t6 = setTimeout(() => triggerTransition(), 3800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
    };
  }, []);

  const triggerTransition = () => {
    if (isDismissing) return;
    setIsDismissing(true);

    setTimeout(() => {
      if (onComplete) onComplete();
    }, 900);
  };

  return (
    <div
      className={`cinematic-intro-wrapper ${isDismissing ? 'dismissing' : ''}`}
      onClick={triggerTransition}
      title="Click anywhere to proceed to boutique"
      role="banner"
      aria-label="Aazhi Brand Introduction"
    >
      {/* Skip Button Dock */}
      <div className="intro-skip-dock">
        <button
          className="intro-skip-btn"
          onClick={(e) => {
            e.stopPropagation();
            triggerTransition();
          }}
          aria-label="Skip introduction animation and enter boutique"
        >
          Skip &gt;
        </button>
      </div>

      {/* 1. Deep Burgundy Ambient Velvet Atmosphere */}
      <div className="ambient-burgundy-backdrop" />

      {/* Delicate floating golden stardust particles */}
      <div className="floating-dust-layer" aria-hidden="true">
        <span className="dust d1" />
        <span className="dust d2" />
        <span className="dust d3" />
        <span className="dust d4" />
        <span className="dust d5" />
        <span className="dust d6" />
        <span className="dust d7" />
      </div>

      {/* 2. Centerpiece Emblem Showcase */}
      <div className="logo-centerpiece-container">
        <div
          ref={logoRef}
          className={`logo-art-stage ${phase >= 3 ? 'illuminated' : ''} ${
            phase >= 5 ? 'radiant-breathing' : ''
          }`}
        >
          {/* Topmost Vertex Spark: golden light appears first */}
          <div className={`vertex-golden-spark ${phase >= 1 ? 'ignited' : ''}`} />

          {/* Master Emblem Image with authentic proportions */}
          <div className="logo-image-frame">
            <img
              src="/assets/logo_vignette.png"
              alt="AAZHI Sacred Haute Joaillerie Emblem"
              className="emblem-base-img"
            />

            {/* Light traveling along emblem's curves (SVG golden contour filaments) */}
            <svg
              className={`emblem-contour-svg ${phase >= 2 ? 'tracing' : ''}`}
              viewBox="0 0 400 400"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="curveGoldGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="35%" stopColor="#FFF2D6" stopOpacity="0.9" />
                  <stop offset="70%" stopColor="#C99A55" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#E8BFAE" stopOpacity="0.6" />
                </linearGradient>
                <filter id="goldBeamFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Central Spine Curve from Apex */}
              <path
                d="M 200 55 C 200 110, 200 180, 200 240"
                stroke="url(#curveGoldGlow)"
                strokeWidth="2.5"
                strokeLinecap="round"
                filter="url(#goldBeamFilter)"
                className="contour-path spine-path"
              />

              {/* Left Outer Lotus Petal Curve */}
              <path
                d="M 200 55 C 170 85, 120 130, 110 180 C 102 225, 125 270, 160 300 C 185 320, 200 330, 200 330"
                stroke="url(#curveGoldGlow)"
                strokeWidth="2"
                strokeLinecap="round"
                filter="url(#goldBeamFilter)"
                className="contour-path left-outer-petal"
              />

              {/* Right Outer Lotus Petal Curve */}
              <path
                d="M 200 55 C 230 85, 280 130, 290 180 C 298 225, 275 270, 240 300 C 215 320, 200 330, 200 330"
                stroke="url(#curveGoldGlow)"
                strokeWidth="2"
                strokeLinecap="round"
                filter="url(#goldBeamFilter)"
                className="contour-path right-outer-petal"
              />

              {/* Left Inner Ocean Wave Flare */}
              <path
                d="M 200 130 C 160 150, 140 190, 150 230 C 160 270, 190 285, 200 290"
                stroke="url(#curveGoldGlow)"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="contour-path left-inner-petal"
              />

              {/* Right Inner Ocean Wave Flare */}
              <path
                d="M 200 130 C 240 150, 260 190, 250 230 C 240 270, 210 285, 200 290"
                stroke="url(#curveGoldGlow)"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="contour-path right-inner-petal"
              />
            </svg>

            {/* Specular Edge & Curve Illuminator */}
            <div className={`metallic-curve-illuminator ${phase >= 3 ? 'active' : ''}`} />

            {/* Polished Jewellery Reflection Sweep */}
            <div className={`specular-reflection-glint ${phase >= 3 ? 'active' : ''}`} />
          </div>
        </div>

        {/* Brand Name & Subtitle matching Master Board */}
        <div className={`brand-reveal-lockup ${phase >= 4 ? 'revealed' : ''}`}>
          <h2 className="cinematic-brand-name">PROJECT AAZHI</h2>
          <span className="brand-category-descriptor">FINE JEWELLERY</span>
          <p className="cinematic-board-tagline">Elegance That Speaks.</p>
        </div>
      </div>

      {/* 3. Bottom Glowing Tagline */}
      <footer className="tagline-dock">
        <div className={`tagline-wrapper ${phase >= 4 ? 'illuminated' : ''}`}>
          <h1 className="cinematic-tagline">
            <span className="tag-word">Your</span>{' '}
            <span className="tag-word">elegance</span>
            <span className="tag-punct">,</span>{' '}
            <span className="tag-word">your</span>{' '}
            <span className="tag-word">ocean</span>
          </h1>

          <div className="tagline-subline">
            <span className="divider-line" />
            <span className="sub-text">18K ANTI-TARNISH &bull; BIS HALLMARKED</span>
            <span className="divider-line" />
          </div>
        </div>
      </footer>
    </div>
  );
}
