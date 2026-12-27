import { Theme } from '../types/theme';

interface StudioBackdropProps {
  theme: Theme;
  scrollProgress: number;
}

/**
 * Dual-world Hardware (PCB circuits, processor pads, fiber buses)
 * + Software (glass code coordinates, API waves) atmospheric studio desk backdrop.
 * Seamlessly transitions between sunlit bright studio (Light) and midnight study (Dark).
 */
export function StudioBackdrop({ theme, scrollProgress }: StudioBackdropProps) {
  const shiftY = scrollProgress * -28;
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500"
      style={{ background: 'var(--desk-bg)' }}
    >
      {/* Bespoke generated Light / Dark Hardware+Software artwork layers with smooth crossfade */}
      <img
        src="/images/studio-bg-light.jpg"
        alt=""
        loading="eager"
        decoding="sync"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          isLight ? 'opacity-72' : 'opacity-0'
        }`}
        style={{ transform: `translate3d(0, ${shiftY * 0.45}px, 0) scale(1.04)` }}
      />
      <img
        src="/images/studio-bg-dark.jpg"
        alt=""
        loading="eager"
        decoding="sync"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          isLight ? 'opacity-0' : 'opacity-60'
        }`}
        style={{ transform: `translate3d(0, ${shiftY * 0.45}px, 0) scale(1.04)` }}
      />

      {/* Crisp interactive Hardware PCB & Software Blueprint SVG overlay around the outer edges */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-opacity duration-500"
        style={{
          opacity: isLight ? 0.55 : 0.42,
          transform: `translate3d(0, ${shiftY * 0.7}px, 0)`,
        }}
      >
        <defs>
          <linearGradient id="pcbLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#0284C7' : '#38BDF8'} stopOpacity="0.55" />
            <stop offset="100%" stopColor={isLight ? '#059669' : '#22C55E'} stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="pcbRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#059669' : '#34D399'} stopOpacity="0.55" />
            <stop offset="100%" stopColor={isLight ? '#D97706' : '#F59E0B'} stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Left edge: Hardware PCB traces + IC chip pinout */}
        <g stroke="url(#pcbLeft)" strokeWidth="1.5" fill="none">
          <path d="M 0 140 L 110 140 L 150 180 L 235 180" />
          <path d="M 0 170 L 95 170 L 145 220 L 210 220" className="animate-dash-flow" />
          <path d="M 0 210 L 75 210 L 125 260 L 180 260" />
          <path d="M 30 680 L 120 680 L 165 635 L 220 635" className="animate-dash-flow" />
          <path d="M 0 725 L 140 725 L 190 675" />
          {/* IC chip pads */}
          <rect x="48" y="340" width="56" height="56" rx="10" strokeOpacity="0.45" />
          <rect x="60" y="352" width="32" height="32" rx="5" strokeOpacity="0.65" />
          <circle cx="235" cy="180" r="4" fill={isLight ? '#0284C7' : '#38BDF8'} />
          <circle cx="210" cy="220" r="3.5" fill={isLight ? '#059669' : '#22C55E'} />
          <circle cx="220" cy="635" r="4" fill={isLight ? '#0284C7' : '#38BDF8'} />
        </g>

        {/* Right edge: Software API nodes & fiber optic data buses */}
        <g stroke="url(#pcbRight)" strokeWidth="1.5" fill="none">
          <path d="M 1600 155 L 1490 155 L 1445 200 L 1365 200" className="animate-dash-flow" />
          <path d="M 1600 190 L 1505 190 L 1465 230 L 1395 230" />
          <path d="M 1600 660 L 1480 660 L 1435 615 L 1375 615" />
          <path d="M 1600 705 L 1455 705 L 1405 655 L 1355 655" className="animate-dash-flow" />
          {/* Floating code brackets motif */}
          <text
            x="1485"
            y="430"
            fill={isLight ? '#0284C7' : '#38BDF8'}
            fillOpacity="0.24"
            fontSize="34"
            fontFamily="JetBrains Mono"
            fontWeight="700"
          >
            &lt;/&gt;
          </text>
          <text
            x="55"
            y="530"
            fill={isLight ? '#059669' : '#22C55E'}
            fillOpacity="0.22"
            fontSize="13"
            fontFamily="JetBrains Mono"
            fontWeight="600"
          >
            PCB::ETH0 · 2.5GbE
          </text>
          <text
            x="1420"
            y="525"
            fill={isLight ? '#0284C7' : '#38BDF8'}
            fillOpacity="0.24"
            fontSize="13"
            fontFamily="JetBrains Mono"
            fontWeight="600"
          >
            API::.NET / AI
          </text>
          <circle cx="1365" cy="200" r="4" fill={isLight ? '#059669' : '#34D399'} />
          <circle cx="1375" cy="615" r="4" fill={isLight ? '#D97706' : '#F59E0B'} />
        </g>
      </svg>

      {/* Soft sunlight / ambient vignette wash keeping center crisp for book legibility */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 74% 68% at 50% 50%, rgba(248, 251, 255, 0.58) 0%, rgba(232, 242, 252, 0.32) 70%, rgba(214, 230, 247, 0.48) 100%)'
            : 'radial-gradient(ellipse 74% 68% at 50% 50%, rgba(6, 13, 30, 0.42) 0%, rgba(4, 9, 20, 0.72) 100%)',
        }}
      />
    </div>
  );
}
