/**
 * AAZHI | Luxury Jewellery & AI Virtual Try-On
 * Haute Joaillerie Animation Engine & E-Commerce Logic
 */

(function () {
  'use strict';

  // DOM Elements
  const introOverlay = document.getElementById('intro-overlay');
  const mainContent = document.getElementById('main-content');
  const canvas = document.getElementById('wave-canvas');
  const ctx = canvas.getContext('2d');
  const replayIntroBtn = document.getElementById('replay-intro-btn');
  const replayReverseBtn = document.getElementById('replay-reverse-btn');
  const resetSessionBtn = document.getElementById('reset-session-btn');
  const introLogoBox = document.getElementById('intro-logo-box');

  // Try-on elements
  const tryonOverlay = document.getElementById('tryon-overlay');
  const tryonPieceImg = document.getElementById('tryon-piece-img');
  const currentPieceName = document.getElementById('current-piece-name');
  const tryonItems = document.querySelectorAll('.tryon-item');
  const snapPreviewBtn = document.getElementById('snap-preview-btn');
  const quickTryonBtns = document.querySelectorAll('.quick-tryon-btn');
  const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
  const cartCountEl = document.querySelector('.cart-count');

  // Wave Simulation State
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  let animationFrameId = null;
  let waveProgress = 0; // 0 to 1
  let waveDirection = 1; // 1 = forward (expanding), -1 = reverse (receding)
  let waveSpeed = 0.0055;
  let waveIsActive = true;
  let goldParticles = [];
  let autoDismissTimer = null;
  let isTransitioning = false;

  // Track session storage key
  const STORAGE_KEY = 'aazhi_luxury_intro_seen';

  // Responsive Canvas Resize
  function handleResize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initGoldParticles();
  }
  window.addEventListener('resize', handleResize);

  // Initialize Haute Joaillerie 24K Gold Stardust Particles
  function initGoldParticles() {
    goldParticles = [];
    const count = Math.floor(Math.min(width, 1400) / 12);
    const centerY = height * 0.46;
    for (let i = 0; i < count; i++) {
      goldParticles.push({
        x: width / 2 + (Math.random() - 0.5) * 120,
        y: centerY + (Math.random() - 0.5) * 80,
        baseY: centerY + (Math.random() - 0.5) * 140,
        vx: (Math.random() - 0.5) * 2.8,
        vy: (Math.random() - 0.5) * 1.2,
        size: 0.8 + Math.random() * 2.4,
        alpha: 0.2 + Math.random() * 0.8,
        pulseSpeed: 0.02 + Math.random() * 0.04,
        pulsePhase: Math.random() * Math.PI * 2,
        hue: 40 + Math.random() * 12 // pure 24k gold to rose-gold hue
      });
    }
  }

  /**
   * Majestic Liquid Gold Ocean Wave Rendering Engine
   * Generates organic, luminous tidal swells of molten gold washing across the burgundy canvas
   */
  function renderGoldWave() {
    ctx.clearRect(0, 0, width, height);

    if (!waveIsActive) return;

    const centerX = width / 2;
    const centerY = height * 0.46; // Originates at the lower lotus droplet
    const time = performance.now() * 0.0016;

    // Progress updates based on direction
    waveProgress += waveSpeed * waveDirection;
    if (waveProgress > 1.0) {
      waveProgress = 1.0;
    } else if (waveProgress < 0.0) {
      waveProgress = 0.0;
    }

    const easedProgress = Math.min(Math.max(waveProgress, 0), 1);
    // Smooth cosine ease for organic oceanic expansion
    const waveReach = (1 - Math.cos(easedProgress * Math.PI)) * 0.5;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. Radiant central golden aura expanding from the lotus
    if (easedProgress > 0.02) {
      const auraRadius = Math.max(80, Math.min(width, height) * 0.45 * easedProgress);
      const auraGrad = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, auraRadius
      );
      auraGrad.addColorStop(0, `rgba(255, 235, 175, ${0.4 * easedProgress})`);
      auraGrad.addColorStop(0.35, `rgba(232, 165, 152, ${0.25 * easedProgress})`);
      auraGrad.addColorStop(0.7, `rgba(181, 131, 39, ${0.12 * easedProgress})`);
      auraGrad.addColorStop(1, 'rgba(40, 4, 8, 0)');

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Liquid Gold Harmonic Waves (Layered oceanic swells sweeping across the page)
    const waves = [
      { yOffset: -30, amp: 46, freq: 0.0032, speed: 1.2, alpha: 0.45, strokeW: 3.5, crestColor: '#ffe5a3' },
      { yOffset: 15, amp: 62, freq: 0.0024, speed: -1.0, alpha: 0.65, strokeW: 4.5, crestColor: '#fff1c7' },
      { yOffset: 65, amp: 50, freq: 0.0038, speed: 1.5, alpha: 0.50, strokeW: 3.0, crestColor: '#ffd875' },
      { yOffset: 120, amp: 38, freq: 0.0028, speed: -0.8, alpha: 0.35, strokeW: 2.5, crestColor: '#e8a598' }
    ];

    waves.forEach((w, index) => {
      ctx.save();
      ctx.beginPath();

      // Horizontal span of wave across the viewport
      const currentSpread = width * (0.15 + waveReach * 0.9);
      const startX = Math.max(0, centerX - currentSpread / 2);
      const endX = Math.min(width, centerX + currentSpread / 2);

      ctx.moveTo(startX, centerY + w.yOffset);

      // Render smooth wave curve
      for (let x = startX; x <= endX; x += 10) {
        const envelope = Math.sin(((x - startX) / (endX - startX)) * Math.PI);
        const waveY =
          centerY +
          w.yOffset +
          Math.sin(x * w.freq + time * w.speed + index * 1.8) * (w.amp * envelope) +
          Math.cos(x * 0.0012 + time * 0.6) * (18 * envelope);

        ctx.lineTo(x, waveY);
      }

      // Fill soft liquid gold body below the wave
      ctx.lineTo(endX, centerY + w.yOffset + 140);
      ctx.lineTo(startX, centerY + w.yOffset + 140);
      ctx.closePath();

      const fillGrad = ctx.createLinearGradient(startX, centerY, endX, centerY);
      fillGrad.addColorStop(0, 'rgba(232, 165, 152, 0)');
      fillGrad.addColorStop(0.25, `rgba(224, 168, 77, ${w.alpha * 0.18 * waveReach})`);
      fillGrad.addColorStop(0.5, `rgba(255, 230, 150, ${w.alpha * 0.35 * waveReach})`);
      fillGrad.addColorStop(0.75, `rgba(232, 165, 152, ${w.alpha * 0.22 * waveReach})`);
      fillGrad.addColorStop(1, 'rgba(232, 165, 152, 0)');

      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Specular crest line along the liquid surface
      ctx.beginPath();
      ctx.moveTo(startX, centerY + w.yOffset);
      for (let x = startX; x <= endX; x += 10) {
        const envelope = Math.sin(((x - startX) / (endX - startX)) * Math.PI);
        const waveY =
          centerY +
          w.yOffset +
          Math.sin(x * w.freq + time * w.speed + index * 1.8) * (w.amp * envelope) +
          Math.cos(x * 0.0012 + time * 0.6) * (18 * envelope);

        ctx.lineTo(x, waveY);
      }

      const strokeGrad = ctx.createLinearGradient(startX, 0, endX, 0);
      strokeGrad.addColorStop(0, 'rgba(255, 216, 117, 0)');
      strokeGrad.addColorStop(0.2, `rgba(240, 185, 100, ${w.alpha * waveReach})`);
      strokeGrad.addColorStop(0.5, `rgba(255, 245, 210, ${w.alpha * 1.2 * waveReach})`);
      strokeGrad.addColorStop(0.8, `rgba(232, 165, 152, ${w.alpha * waveReach})`);
      strokeGrad.addColorStop(1, 'rgba(255, 216, 117, 0)');

      ctx.strokeStyle = strokeGrad;
      ctx.lineWidth = w.strokeW;
      ctx.shadowColor = 'rgba(255, 225, 130, 0.7)';
      ctx.shadowBlur = 20;
      ctx.stroke();

      ctx.restore();
    });

    // 3. Fine Golden Stardust Embers floating along the currents
    goldParticles.forEach((p) => {
      p.pulsePhase += p.pulseSpeed;
      const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulsePhase)) * waveReach;

      if (waveDirection === 1) {
        p.x += p.vx * (1 + waveReach * 1.5);
        p.y += p.vy + Math.sin(time * 2 + p.x * 0.01) * 0.5;
      } else {
        // Reverse drift back to center
        p.x += (centerX - p.x) * 0.035;
        p.y += (centerY - p.y) * 0.035;
      }

      // Recycle particles that drift beyond reach
      if (Math.abs(p.x - centerX) > (width * 0.55) || Math.abs(p.y - centerY) > 300) {
        p.x = centerX + (Math.random() - 0.5) * 80;
        p.y = centerY + (Math.random() - 0.5) * 60;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 95%, 78%, ${currentAlpha})`;
      ctx.shadowColor = `hsl(${p.hue}, 100%, 75%)`;
      ctx.shadowBlur = 10;
      ctx.fill();
    });

    ctx.restore();

    animationFrameId = requestAnimationFrame(renderGoldWave);
  }

  /**
   * Transition from Intro to Main Boutique Page
   * @param {boolean} inReverse - whether to perform reverse dismissal animation
   */
  function dismissIntro(inReverse = false) {
    if (!introOverlay || isTransitioning) return;
    isTransitioning = true;

    // Mark in sessionStorage so subsequent reloads immediately show main page
    try {
      sessionStorage.setItem(STORAGE_KEY, 'seen');
    } catch (e) {
      console.warn('Storage unavailable', e);
    }

    if (inReverse) {
      introOverlay.classList.remove('dismissed');
      introOverlay.classList.add('reverse-dismiss');
    } else {
      introOverlay.classList.remove('reverse-dismiss');
      introOverlay.classList.add('dismissed');
    }

    // Reveal the main page with subtle luxury fade
    if (mainContent) {
      mainContent.classList.add('visible');
    }

    // Terminate canvas loop gracefully after transition
    setTimeout(() => {
      waveIsActive = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      isTransitioning = false;
    }, 1400);
  }

  /**
   * Start / Replay Intro Sequence
   * Performs forward majestic wave, then reverses tide smoothly into the boutique page
   * @param {boolean} reverseMode - whether start is explicitly in reverse
   */
  function playIntroSequence(reverseMode = false) {
    clearTimeout(autoDismissTimer);
    isTransitioning = false;
    waveIsActive = true;

    introOverlay.classList.remove('dismissed', 'reverse-dismiss');
    if (mainContent) mainContent.classList.remove('visible');

    if (reverseMode) {
      waveDirection = -1;
      waveProgress = 1.0;
    } else {
      waveDirection = 1;
      waveProgress = 0.0;
    }

    initGoldParticles();
    if (!animationFrameId) {
      renderGoldWave();
    }

    // Sequence Choreography:
    // 0.0s: Golden wave emerges from the lotus and sweeps across the page
    // 1.2s: "Your elegance, your ocean" ignites in rose-gold neon
    // 4.2s: Wave and light begin graceful reverse tide transition back into the emblem
    // 5.6s: Intro veil dissolves to unveil the boutique
    if (!reverseMode) {
      autoDismissTimer = setTimeout(() => {
        // Reverse wave flow
        waveDirection = -1;

        // Dismiss into boutique in reverse
        setTimeout(() => {
          dismissIntro(true);
        }, 1200);
      }, 4200);
    } else {
      autoDismissTimer = setTimeout(() => {
        dismissIntro(true);
      }, 3500);
    }
  }

  // Check if user already saw the intro during this browser session
  function checkInitialLoadState() {
    let hasSeen = false;
    try {
      hasSeen = sessionStorage.getItem(STORAGE_KEY) === 'seen';
    } catch (e) {
      hasSeen = false;
    }

    // Check if URL specifies force replay (e.g., ?intro=true or ?intro=reverse)
    const urlParams = new URLSearchParams(window.location.search);
    const forceIntro = urlParams.get('intro');

    if (hasSeen && !forceIntro) {
      // User has already visited:
      // IMMEDIATELY show main page and bypass intro overlay completely
      introOverlay.classList.add('dismissed');
      introOverlay.style.display = 'none';
      if (mainContent) mainContent.classList.add('visible');
      waveIsActive = false;
    } else {
      // First visit: show intro animation
      introOverlay.style.display = 'flex';
      const isReverse = forceIntro === 'reverse';
      playIntroSequence(isReverse);
    }
  }

  // ==========================================================================
  // EVENT LISTENERS FOR LUXURY INTERACTION
  // ==========================================================================

  // Clicking anywhere on the intro screen gracefully transitions to the boutique
  if (introOverlay) {
    introOverlay.addEventListener('click', () => {
      clearTimeout(autoDismissTimer);
      waveDirection = -1;
      dismissIntro(true);
    });
  }

  // Replay Intro from Main Page top bar
  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', (e) => {
      e.preventDefault();
      introOverlay.style.display = 'flex';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      playIntroSequence(false);
    });
  }

  // Replay in Reverse from Main Page top bar
  if (replayReverseBtn) {
    replayReverseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      introOverlay.style.display = 'flex';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      playIntroSequence(true);
    });
  }

  // Reset Session (clears sessionStorage and reloads to demonstrate first-visit)
  if (resetSessionBtn) {
    resetSessionBtn.addEventListener('click', (e) => {
      e.preventDefault();
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      window.location.href = window.location.pathname;
    });
  }

  // ==========================================================================
  // AI VIRTUAL TRY-ON MIRROR INTERACTIVITY
  // ==========================================================================

  // Switch try-on jewellery item on click
  tryonItems.forEach((item) => {
    item.addEventListener('click', () => {
      tryonItems.forEach((el) => el.classList.remove('active'));
      item.classList.add('active');

      const name = item.getAttribute('data-name');
      const scale = parseFloat(item.getAttribute('data-scale') || '1');

      if (currentPieceName) {
        currentPieceName.textContent = name;
      }

      // Animate try-on mirror drape transition
      if (tryonOverlay) {
        tryonOverlay.style.transform = `scale(0.8) translateY(-10px)`;
        tryonOverlay.style.opacity = '0.5';

        setTimeout(() => {
          tryonOverlay.style.transform = `scale(${scale}) translateY(0px)`;
          tryonOverlay.style.opacity = '1';
        }, 220);
      }
    });
  });

  // Snap photo preview in mirror
  if (snapPreviewBtn) {
    snapPreviewBtn.addEventListener('click', () => {
      const activeItem = document.querySelector('.tryon-item.active');
      const jewelName = activeItem ? activeItem.getAttribute('data-name') : 'Aazhi Jewel';
      showToast(`Snapshot captured with ${jewelName}! Ready to share or save to Wishlist.`);
    });
  }

  // Quick Try-On buttons in the Product Grid
  quickTryonBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const pieceName = btn.getAttribute('data-piece');
      const mirrorSection = document.getElementById('try-on');
      if (mirrorSection) {
        mirrorSection.scrollIntoView({ behavior: 'smooth' });
      }

      // Match item in selector
      tryonItems.forEach((item) => {
        if (item.getAttribute('data-name') === pieceName) {
          item.click();
        }
      });
    });
  });

  // Add to Bag buttons
  addToCartBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const currentVal = parseInt(cartCountEl.textContent || '0', 10);
      cartCountEl.textContent = currentVal + 1;
      cartCountEl.style.transform = 'scale(1.4)';
      setTimeout(() => {
        cartCountEl.style.transform = 'scale(1)';
      }, 300);
      showToast('Item added to your luxury shopping bag.');
    });
  });

  // Simple luxury notification toast
  function showToast(message) {
    const existing = document.querySelector('.aazhi-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'aazhi-toast';
    toast.innerHTML = `<span style="color:#e8a598; margin-right:8px;">&#10022;</span> ${message}`;
    document.body.appendChild(toast);

    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '30px',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      background: 'rgba(38, 4, 8, 0.95)',
      color: '#fff6f4',
      border: '1px solid rgba(232, 165, 152, 0.5)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(232, 165, 152, 0.3)',
      padding: '14px 28px',
      borderRadius: '30px',
      fontFamily: 'Montserrat, sans-serif',
      fontSize: '0.82rem',
      letterSpacing: '0.08em',
      zIndex: '100000',
      opacity: '0',
      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    });

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  // Initialize on page load
  checkInitialLoadState();
})();
