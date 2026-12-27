import { useEffect, useRef } from 'react';
import { Theme } from '../types/theme';

interface StudioBackdropProps {
  theme: Theme;
  scrollProgress: number;
}

const CODE_TOKENS = [
  '0', '1', '{', '}', '<', '>', '/', ';', '=', '+', '*', '#', '$', '@',
  'λ', 'Σ', 'π', '[]', '()', '=>', '!=', '&&', '||', '::', '0x',
  'fn', 'if', 'AI', 'C#', 'TS', 'DB', 'OS', 'IP', 'IO',
];

/**
 * Bright White Matrix Programming Code Rain (Light Mode)
 * & Midnight Emerald-Cyan Matrix Rain (Dark Mode) rendered on high-DPI Canvas,
 * tuned for vivid visibility on both Desktop wide margins and Mobile viewports.
 */
export function StudioBackdrop({ theme, scrollProgress }: StudioBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLight = theme === 'light';
  const shiftY = scrollProgress * -24;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Gentle slowdown instead of freezing completely when OS reduced-motion is enabled (e.g. Windows RDP/Visual Effects)
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fontSize = 15;
    const rowHeight = fontSize + 5;
    const columnGap = 21;
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let palettes: number[] = [];
    let rafId = 0;
    let lastTime = 0;

    // Crisp, vivid programming token colors against pure white (Light) vs deep obsidian (Dark)
    const lightColors = [
      { head: '#0369A1', trail: 'rgba(2, 132, 199, 0.80)' },   // Sapphire Tech Blue
      { head: '#047857', trail: 'rgba(5, 150, 105, 0.78)' },   // Emerald Matrix Jade
      { head: '#0E7490', trail: 'rgba(8, 145, 178, 0.74)' },   // Crisp Teal Cyan
      { head: '#B45309', trail: 'rgba(180, 83, 9, 0.70)' },    // Warm Vintage Brass Gold
    ];

    const darkColors = [
      { head: '#BBF7D0', trail: 'rgba(34, 197, 94, 0.82)' },   // Neon Matrix Green
      { head: '#BAE6FD', trail: 'rgba(56, 189, 248, 0.78)' },  // Electric Cyan
      { head: '#99F6E4', trail: 'rgba(45, 212, 191, 0.74)' },  // Luminous Teal
      { head: '#FDE68A', trail: 'rgba(245, 158, 11, 0.70)' },  // Warm Vintage Amber
    ];

    const drawStep = (dtFactor: number) => {
      const activePalette = isLight ? lightColors : darkColors;

      // Gentle veil fade produces long, lush Matrix code streams across the full screen height
      ctx.fillStyle = isLight ? 'rgba(248, 250, 252, 0.075)' : 'rgba(7, 11, 18, 0.085)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';

      for (let i = 0; i < columns; i++) {
        const prevRow = Math.floor(drops[i]);
        drops[i] += speeds[i] * dtFactor;
        const currRow = Math.floor(drops[i]);

        if (currRow !== prevRow && currRow >= 0) {
          const x = i * columnGap + columnGap * 0.5;
          const y = currRow * rowHeight;
          const colorSet = activePalette[palettes[i]];

          if (prevRow >= 0) {
            const prevGlyph = CODE_TOKENS[(i * 7 + prevRow * 13) % CODE_TOKENS.length];
            ctx.fillStyle = colorSet.trail;
            ctx.fillText(prevGlyph, x, prevRow * rowHeight);
          }

          const glyph = CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)];
          ctx.fillStyle = colorSet.head;
          ctx.fillText(glyph, x, y);

          if (y > height + 24 && Math.random() > 0.86) {
            drops[i] = -Math.random() * 8;
            speeds[i] = (prefersReduced ? 0.28 : 0.52) + Math.random() * (prefersReduced ? 0.25 : 0.62);
          }
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      columns = Math.ceil(width / columnGap) + 1;
      const maxRows = Math.ceil(height / rowHeight);
      // Distribute streams evenly across the full height immediately so desktop margins are alive right away
      drops = Array.from({ length: columns }, () => Math.random() * maxRows - 6);
      speeds = Array.from(
        { length: columns },
        () => (prefersReduced ? 0.28 : 0.52) + Math.random() * (prefersReduced ? 0.25 : 0.62)
      );
      palettes = Array.from({ length: columns }, () => {
        const r = Math.random();
        if (r < 0.36) return 0;
        if (r < 0.72) return 1;
        if (r < 0.87) return 2;
        return 3;
      });

      ctx.fillStyle = isLight ? '#F8FAFC' : '#070B12';
      ctx.fillRect(0, 0, width, height);

      // Pre-warm lush trails immediately on mount/resize
      for (let s = 0; s < 28; s++) {
        drawStep(1);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const frameInterval = prefersReduced ? 72 : 38;
    const tick = (now: number) => {
      if (!document.hidden) {
        if (!lastTime) lastTime = now;
        const elapsed = now - lastTime;
        if (elapsed >= frameInterval) {
          drawStep(Math.min(2, elapsed / frameInterval));
          lastTime = now;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isLight]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: isLight ? '#F8FAFC' : '#070B12' }}
    >
      {/* Live White (Light) / Obsidian (Dark) Matrix Programming Code Rain */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Subtle Hardware PCB circuit schematic traces along the outer margins */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={{
          opacity: isLight ? 0.28 : 0.24,
          transform: `translate3d(0, ${shiftY * 0.5}px, 0)`,
        }}
      >
        <defs>
          <linearGradient id="pcbVintageLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#0284C7' : '#38BDF8'} stopOpacity="0.55" />
            <stop offset="100%" stopColor={isLight ? '#B45309' : '#F59E0B'} stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id="pcbVintageRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#059669' : '#22C55E'} stopOpacity="0.55" />
            <stop offset="100%" stopColor={isLight ? '#B45309' : '#F59E0B'} stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <g stroke="url(#pcbVintageLeft)" strokeWidth="1.4" fill="none">
          <path d="M 0 140 L 95 140 L 135 180 L 210 180" />
          <path d="M 0 175 L 82 175 L 132 225 L 190 225" className="animate-dash-flow" />
          <path d="M 0 700 L 115 700 L 160 655 L 210 655" className="animate-dash-flow" />
          <circle cx="210" cy="180" r="3.5" fill={isLight ? '#0284C7' : '#38BDF8'} />
          <circle cx="210" cy="655" r="3.5" fill={isLight ? '#B45309' : '#F59E0B'} />
        </g>
        <g stroke="url(#pcbVintageRight)" strokeWidth="1.4" fill="none">
          <path d="M 1600 160 L 1500 160 L 1455 205 L 1390 205" className="animate-dash-flow" />
          <path d="M 1600 690 L 1485 690 L 1440 645 L 1385 645" />
          <circle cx="1390" cy="205" r="3.5" fill={isLight ? '#059669' : '#22C55E'} />
          <circle cx="1385" cy="645" r="3.5" fill={isLight ? '#B45309' : '#F59E0B'} />
        </g>
      </svg>

      {/* Ultra-light center halo ONLY behind the book — outer margins stay 100% crisp for vivid Matrix rain! */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 56% 58% at 50% 50%, rgba(255, 255, 255, 0.30) 0%, rgba(248, 250, 252, 0.08) 65%, transparent 100%)'
            : 'radial-gradient(ellipse 56% 58% at 50% 50%, rgba(7, 11, 18, 0.24) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}
