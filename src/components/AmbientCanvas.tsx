import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { Direction } from '../game/types';

export interface AmbientCanvasHandle {
  emitEscape: (x: number, y: number, dir: Direction, color: string, combo: number) => void;
  emitBlocked: (x: number, y: number, color: string) => void;
  emitVictory: (cx: number, cy: number, colors: string[]) => void;
}

interface AmbientCanvasProps {
  isDark: boolean;
  accentColor: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

const MAX_PARTICLES = 180;
const MAX_RIPPLES = 24;

export const AmbientCanvas = forwardRef<AmbientCanvasHandle, AmbientCanvasProps>(
  function AmbientCanvas({ isDark, accentColor }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const themeRef = useRef({ isDark, accentColor });
    themeRef.current = { isDark, accentColor };

    const particlesRef = useRef<Particle[]>([]);
    const ripplesRef = useRef<Ripple[]>([]);
    const motesRef = useRef<Mote[]>([]);

    useImperativeHandle(ref, () => ({
      emitEscape(x, y, dir, color, combo) {
        const dx = dir === 'RIGHT' ? 1 : dir === 'LEFT' ? -1 : 0;
        const dy = dir === 'DOWN' ? 1 : dir === 'UP' ? -1 : 0;

        // Concentric calm water-stone ripple at tile origin
        if (ripplesRef.current.length < MAX_RIPPLES) {
          ripplesRef.current.push({
            x,
            y,
            radius: 10,
            maxRadius: 56 + Math.min(combo, 6) * 5,
            life: 0,
            maxLife: 0.62,
            color,
            lineWidth: 1.6,
          });
        }

        // Directional luminous wind specks
        const count = Math.min(14, 7 + Math.floor(combo / 2));
        for (let i = 0; i < count; i++) {
          if (particlesRef.current.length >= MAX_PARTICLES) {
            particlesRef.current.shift();
          }
          const spread = (Math.random() - 0.5) * 90;
          const speed = 75 + Math.random() * 145;
          particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 16,
            y: y + (Math.random() - 0.5) * 16,
            vx: dx * speed + (dy !== 0 ? spread : (Math.random() - 0.5) * 35),
            vy: dy * speed + (dx !== 0 ? spread : (Math.random() - 0.5) * 35),
            radius: 1.8 + Math.random() * 2.6,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.32,
            color,
          });
        }
      },

      emitBlocked(x, y, color) {
        if (ripplesRef.current.length < MAX_RIPPLES) {
          ripplesRef.current.push({
            x,
            y,
            radius: 8,
            maxRadius: 42,
            life: 0,
            maxLife: 0.42,
            color,
            lineWidth: 2,
          });
        }

        for (let i = 0; i < 8; i++) {
          if (particlesRef.current.length >= MAX_PARTICLES) {
            particlesRef.current.shift();
          }
          const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
          const speed = 42 + Math.random() * 54;
          particlesRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 1.6 + Math.random() * 1.8,
            life: 0,
            maxLife: 0.34 + Math.random() * 0.18,
            color,
          });
        }
      },

      emitVictory(cx, cy, colors) {
        for (let r = 0; r < 3; r++) {
          ripplesRef.current.push({
            x: cx,
            y: cy,
            radius: 14 + r * 18,
            maxRadius: 170 + r * 65,
            life: -r * 0.12,
            maxLife: 1.15,
            color: colors[r % colors.length] ?? themeRef.current.accentColor,
            lineWidth: 1.8,
          });
        }

        for (let i = 0; i < 40; i++) {
          if (particlesRef.current.length >= MAX_PARTICLES) {
            particlesRef.current.shift();
          }
          const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.25;
          const speed = 60 + Math.random() * 180;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 22,
            radius: 2 + Math.random() * 3.2,
            life: 0,
            maxLife: 0.85 + Math.random() * 0.6,
            color: colors[i % colors.length] ?? themeRef.current.accentColor,
          });
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = window.innerWidth;
      let height = window.innerHeight;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      // Seed calm drifting ambient mist motes
      const moteCount = reducedMotion ? 0 : 26;
      motesRef.current = Array.from({ length: moteCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 9,
        radius: 1.2 + Math.random() * 2.2,
        alpha: 0.08 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
      }));

      let rafId = 0;
      let lastTime = performance.now();

      const render = (now: number) => {
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;
        const dt = Math.min(Math.max(rawDt, 0), 0.05);

        ctx.clearRect(0, 0, width, height);

        const { isDark: dark, accentColor: accent } = themeRef.current;

        // 1. Drifting ambient mist motes
        const motes = motesRef.current;
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.phase += dt * 0.65;
          m.x += (m.vx + Math.sin(m.phase) * 4) * dt;
          m.y += m.vy * dt;

          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          ctx.beginPath();
          ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
          ctx.fillStyle = dark ? `rgba(176, 224, 214, ${m.alpha})` : accent;
          if (!dark) {
            ctx.globalAlpha = m.alpha * 0.72;
          }
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // 2. Expanding water-stone ripples
        const ripples = ripplesRef.current;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.life += dt;
          if (rp.life < 0) continue;
          if (rp.life >= rp.maxLife) {
            ripples.splice(i, 1);
            continue;
          }
          const t = rp.life / rp.maxLife;
          const eased = 1 - Math.pow(1 - t, 3);
          const currentR = rp.radius + (rp.maxRadius - rp.radius) * eased;
          const opacity = (1 - t) * 0.48;

          ctx.beginPath();
          ctx.arc(rp.x, rp.y, currentR, 0, Math.PI * 2);
          ctx.strokeStyle = rp.color;
          ctx.globalAlpha = opacity;
          ctx.lineWidth = rp.lineWidth * (1 - t * 0.4);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // 3. Directional wind & celebration particles
        const particles = particlesRef.current;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          const t = p.life / p.maxLife;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.94;
          p.vy *= 0.94;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * (1 - t * 0.55), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = (1 - t) * 0.65;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20"
      />
    );
  }
);
