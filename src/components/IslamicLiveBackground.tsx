import React, { useEffect, useRef } from 'react';

const ARCH_BANNER_SRC = '/src/assets/images/islamic_gold_arch_banner_1797797466020.jpg';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

function drawIslamicRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  points: number,
  rotation: number,
  strokeStyle: string,
  lineWidth: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;

  // Draw two overlapping polygons to form an authentic Islamic geometric star
  for (let layer = 0; layer < 2; layer++) {
    ctx.beginPath();
    const angleOffset = (layer * Math.PI) / points;
    for (let i = 0; i <= points; i++) {
      const a = angleOffset + (i * Math.PI * 2) / points;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle star spikes connecting inner & outer rings
  const innerR = radius * 0.48;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points;
    const r = i % 2 === 0 ? radius : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // Concentric delicate ring
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export const IslamicLiveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 28 : 54;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.1,
        vy: 0.14 + Math.random() * 0.3,
        vx: (Math.random() - 0.5) * 0.14,
        alpha: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    let time = 0;
    const render = () => {
      time += prefersReduced ? 0 : 0.0028;

      ctx.clearRect(0, 0, width, height);

      // Soft warm golden zenith glow
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.22,
        20,
        width * 0.5,
        height * 0.22,
        Math.max(width, height) * 0.65
      );
      glow.addColorStop(0, 'rgba(212, 175, 89, 0.14)');
      glow.addColorStop(0.45, 'rgba(12, 94, 68, 0.10)');
      glow.addColorStop(1, 'rgba(4, 20, 15, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Central sanctuary giant slowly rotating 12-point Islamic rosette
      const baseRadius = Math.min(width, height) * (width < 640 ? 0.58 : 0.44);
      const breath = 1 + Math.sin(time * 2.2) * 0.018;

      drawIslamicRosette(
        ctx,
        width * 0.5,
        height * 0.5,
        baseRadius * breath,
        6,
        time * 0.45,
        'rgba(212, 175, 89, 0.15)',
        1.1
      );

      drawIslamicRosette(
        ctx,
        width * 0.5,
        height * 0.5,
        baseRadius * 0.72,
        8,
        -time * 0.3,
        'rgba(212, 175, 89, 0.1)',
        0.9
      );

      // Flanking corner geometric accents on larger screens
      if (width >= 768) {
        drawIslamicRosette(
          ctx,
          width * 0.08,
          height * 0.16,
          140,
          4,
          time * 0.35,
          'rgba(184, 138, 46, 0.1)',
          0.9
        );
        drawIslamicRosette(
          ctx,
          width * 0.92,
          height * 0.84,
          160,
          4,
          -time * 0.35,
          'rgba(184, 138, 46, 0.1)',
          0.9
        );
      }

      // Drifting golden light particles
      for (const p of particles) {
        if (!prefersReduced) {
          p.y -= p.vy;
          p.x += p.vx + Math.sin(time * 6 + p.phase) * 0.12;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(time * 10 + p.phase);
        const a = p.alpha * twinkle;

        ctx.beginPath();
        ctx.fillStyle = `rgba(232, 201, 122, ${a.toFixed(3)})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#041812] pointer-events-none" aria-hidden="true">
      {/* Generated Islamic architectural backdrop with subtle parallax scale */}
      <img
        src={ARCH_BANNER_SRC}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-28 mix-blend-luminosity scale-105"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
      {/* Deep emerald atmospheric gradient scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 25%, rgba(12, 74, 54, 0.58) 0%, rgba(4, 24, 18, 0.88) 60%, rgba(2, 13, 10, 0.96) 100%)',
        }}
      />
      {/* Live animated Islamic geometry canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
