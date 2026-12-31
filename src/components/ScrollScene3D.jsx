import React, { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Global rAF-throttled scroll tracker.
 * Writes --scroll-y (px) and --scroll-p (0..1) on :root for GPU-composited 3D layers.
 */
export function useScrollVars() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = null;

    const update = () => {
      const y = window.scrollY || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));
      document.documentElement.style.setProperty('--scroll-y', `${y.toFixed(1)}px`);
      document.documentElement.style.setProperty('--scroll-p', p.toFixed(4));
      document.documentElement.style.setProperty('--scroll-num', y.toFixed(1));
      rafId = null;
    };

    const onScroll = () => {
      if (rafId == null) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId != null) cancelAnimationFrame(rafId);
    };
  }, []);
}

/**
 * Scroll progress hairline pinned beneath the top edge of the viewport.
 */
export function ScrollProgressBar() {
  return <div className="scroll-progress-3d" aria-hidden="true" />;
}

/**
 * Interactive 3D perspective card responding to mouse tilt + cursor sheen.
 */
export function TiltCard3D({ children, className = '', maxTilt = 9, ...props }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  const handleMove = (e) => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - y) * maxTilt * 2;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`,
      '--glare-x': `${(x * 100).toFixed(1)}%`,
      '--glare-y': `${(y * 100).toFixed(1)}%`,
      '--glare-opacity': '1'
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      '--glare-opacity': '0'
    });
  };

  return (
    <div
      ref={ref}
      className={`tilt-card-3d ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...props}
    >
      {children}
      <span className="tilt-card-glare" aria-hidden="true" />
    </div>
  );
}

/**
 * Scroll-driven 3D parallax section.
 * Tilts smoothly in perspective and glides along Y/Z as the user scrolls past.
 */
export function ParallaxLayer3D({ children, className = '', depth = 36, tilt = 6 }) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    let rafId = null;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.9)));
      const ty = normalized * depth;
      const sc = 1 - Math.abs(normalized) * 0.02;

      // Pure translate3d + scale keeps buttons 100% clickable across all browsers
      el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      rafId = null;
    };

    const onScroll = () => {
      if (rafId == null) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId != null) cancelAnimationFrame(rafId);
    };
  }, [depth, tilt]);

  return (
    <div ref={ref} className={`parallax-layer-3d ${className}`}>
      {children}
    </div>
  );
}
