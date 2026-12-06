import React, { useEffect, useRef } from 'react';

/**
 * SilkRibbonWave
 * Generates an elegant, flowing silk ribbon made of golden light
 * emerging from the topmost vertex of the logo towards the right edge of the page.
 */
export default function SilkRibbonWave({
  originX,
  originY,
  progress = 0, // 0 to 1
  isActive = true,
  direction = 1 // 1 for forward, -1 for reverse
}) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Initialize golden stardust particles
    const particleCount = 45;
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      distAlongRibbon: Math.random(),
      lateralOffset: (Math.random() - 0.5) * 20,
      size: 0.8 + Math.random() * 2.2,
      twinkleSpeed: 0.03 + Math.random() * 0.05,
      twinklePhase: Math.random() * Math.PI * 2,
      baseAlpha: 0.3 + Math.random() * 0.7,
      trail: []
    }));

    let lastTime = performance.now();

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);

      if (!isActive || progress <= 0.001) {
        animationRef.current = requestAnimationFrame(render);
        return;
      }

      const dt = (time - lastTime) * 0.001;
      lastTime = time;
      const t = time * 0.0018;

      // Actual start point: either from props or fallback to center-top
      const startX = originX || width * 0.5;
      const startY = originY || height * 0.44 - 130;
      const targetEndX = width + 40; // flows towards far right edge of the screen

      // Reach of the ribbon along the horizontal path based on current progress
      const totalSpan = targetEndX - startX;
      const currentSpan = totalSpan * Math.min(Math.max(progress, 0), 1);
      const currentEndX = startX + currentSpan;

      if (currentSpan > 5) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // 1. Calculate the undulating ribbon spine & upper/lower edges
        const step = 8;
        const spinePoints = [];
        const topPoints = [];
        const bottomPoints = [];

        for (let x = startX; x <= currentEndX; x += step) {
          const u = (x - startX) / totalSpan; // 0 at vertex, 1 at right edge
          const localEnvelope = Math.sin(Math.min(u * Math.PI * 0.85, Math.PI));

          // Silk ribbon harmonic wave frequencies (gentle, luxurious fluid waves)
          const waveElevation =
            Math.sin(u * 7.5 - t * 2.2) * (36 * localEnvelope) +
            Math.cos(u * 14.0 + t * 1.4) * (14 * localEnvelope) +
            Math.sin(u * 3.0 - t * 0.8) * (20 * localEnvelope);

          // Gentle downward drift as it sweeps rightwards
          const driftY = startY + Math.pow(u, 1.3) * (height * 0.22);
          const spineY = driftY + waveElevation;

          // Ribbon ribbon width expands from 4px at vertex to ~38px in mid-flight
          const ribbonWidth = (4 + localEnvelope * 36) * Math.min(progress * 1.5, 1);
          const twistAngle = Math.sin(u * 6.0 - t * 1.8) * 0.75;
          const halfW = ribbonWidth * 0.5 * Math.cos(twistAngle);

          spinePoints.push({ x, y: spineY, u });
          topPoints.push({ x, y: spineY - halfW, u });
          bottomPoints.push({ x, y: spineY + halfW, u });
        }

        // 2. Render Main Flowing Silk Body
        if (topPoints.length > 2) {
          ctx.beginPath();
          ctx.moveTo(topPoints[0].x, topPoints[0].y);
          for (let i = 1; i < topPoints.length; i++) {
            ctx.lineTo(topPoints[i].x, topPoints[i].y);
          }
          for (let i = bottomPoints.length - 1; i >= 0; i--) {
            ctx.lineTo(bottomPoints[i].x, bottomPoints[i].y);
          }
          ctx.closePath();

          // Elegant Champagne Gold -> Rose Gold -> Golden White gradient
          const bodyGrad = ctx.createLinearGradient(startX, startY, currentEndX, startY + 80);
          bodyGrad.addColorStop(0, 'rgba(255, 245, 220, 0.9)'); // bright gleaming vertex origin
          bodyGrad.addColorStop(0.15, 'rgba(243, 212, 141, 0.75)'); // champagne gold
          bodyGrad.addColorStop(0.5, 'rgba(232, 165, 152, 0.65)'); // soft rose gold
          bodyGrad.addColorStop(0.82, 'rgba(243, 212, 141, 0.35)'); // delicate champagne fade
          bodyGrad.addColorStop(1, 'rgba(232, 165, 152, 0)'); // seamlessly fades into right screen edge

          ctx.fillStyle = bodyGrad;
          ctx.fill();

          // 3. Lustrous Specular Fold Highlight along Ribbon Crest
          ctx.beginPath();
          ctx.moveTo(spinePoints[0].x, spinePoints[0].y);
          for (let i = 1; i < spinePoints.length; i++) {
            ctx.lineTo(spinePoints[i].x, spinePoints[i].y);
          }

          const spineGrad = ctx.createLinearGradient(startX, startY, currentEndX, startY);
          spineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          spineGrad.addColorStop(0.2, 'rgba(255, 246, 230, 0.85)');
          spineGrad.addColorStop(0.55, 'rgba(243, 212, 141, 0.6)');
          spineGrad.addColorStop(0.85, 'rgba(232, 165, 152, 0.25)');
          spineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.strokeStyle = spineGrad;
          ctx.lineWidth = 2.4;
          ctx.shadowColor = 'rgba(255, 235, 175, 0.85)';
          ctx.shadowBlur = 16;
          ctx.stroke();

          // 4. Subtle Outer Border Sheen
          ctx.beginPath();
          ctx.moveTo(topPoints[0].x, topPoints[0].y);
          for (let i = 1; i < topPoints.length; i++) {
            ctx.lineTo(topPoints[i].x, topPoints[i].y);
          }
          ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // 5. Sparkling particles and light trails along ribbon movement
        particlesRef.current.forEach((p) => {
          // Progress particle along ribbon
          p.distAlongRibbon += (direction === 1 ? 0.0035 : -0.0035);
          if (p.distAlongRibbon > progress) {
            p.distAlongRibbon = 0.01;
          } else if (p.distAlongRibbon < 0) {
            p.distAlongRibbon = progress;
          }

          const u = p.distAlongRibbon;
          const localEnvelope = Math.sin(Math.min(u * Math.PI * 0.85, Math.PI));
          const waveElevation =
            Math.sin(u * 7.5 - t * 2.2) * (36 * localEnvelope) +
            Math.cos(u * 14.0 + t * 1.4) * (14 * localEnvelope);
          const driftY = startY + Math.pow(u, 1.3) * (height * 0.22);

          const px = startX + u * totalSpan;
          const py = driftY + waveElevation + p.lateralOffset * localEnvelope;

          // Trail buffer
          p.trail.unshift({ x: px, y: py });
          if (p.trail.length > 5) p.trail.pop();

          p.twinklePhase += p.twinkleSpeed;
          const twinkle = 0.5 + 0.5 * Math.sin(p.twinklePhase);
          const fadeNearEdge = Math.max(0, 1 - u);
          const alpha = p.baseAlpha * twinkle * fadeNearEdge * Math.min(progress * 2, 1);

          // Draw micro-trail
          if (p.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (let k = 1; k < p.trail.length; k++) {
              ctx.lineTo(p.trail[k].x, p.trail[k].y);
            }
            ctx.strokeStyle = `rgba(255, 235, 175, ${alpha * 0.4})`;
            ctx.lineWidth = p.size * 0.6;
            ctx.stroke();
          }

          // Draw sparkling particle
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 250, 230, ${alpha})`;
          ctx.shadowColor = 'rgba(243, 212, 141, 0.9)';
          ctx.shadowBlur = 10;
          ctx.fill();
        });

        // 6. Radiant Star / Crown Emitter at Topmost Vertex
        const emitterRadius = 14 * Math.min(progress * 3, 1);
        const emitterGrad = ctx.createRadialGradient(
          startX, startY, 0,
          startX, startY, emitterRadius
        );
        emitterGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        emitterGrad.addColorStop(0.3, 'rgba(255, 235, 175, 0.8)');
        emitterGrad.addColorStop(0.7, 'rgba(232, 165, 152, 0.35)');
        emitterGrad.addColorStop(1, 'rgba(232, 165, 152, 0)');

        ctx.fillStyle = emitterGrad;
        ctx.beginPath();
        ctx.arc(startX, startY, emitterRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [originX, originY, progress, isActive, direction]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 4
      }}
    />
  );
}
