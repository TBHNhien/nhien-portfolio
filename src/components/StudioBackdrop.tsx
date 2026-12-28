import { Theme } from '../types/theme';

/** The desk the book lies on: walnut boards under a reading lamp. Static, so it costs nothing per frame. */
export function StudioBackdrop({ theme }: { theme: Theme }) {
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: 'var(--desk-bg)' }}
    >
      {/* Wood grain: noise stretched along the boards, tinted walnut */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <filter id="deskGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.3" numOctaves="3" seed="11" />
          <feColorMatrix
            values={
              isLight
                ? '0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.18  0.55 0.35 0 0 -0.14'
                : '0 0 0 0 0.24  0 0 0 0 0.15  0 0 0 0 0.09  0.55 0.35 0 0 -0.16'
            }
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#deskGrain)" />
      </svg>

      {/* Lamp: a warm pool on the book, the room falling dark towards the edges */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 70% 62% at 50% 44%, rgba(255, 214, 160, 0.2) 0%, rgba(255, 214, 160, 0.05) 42%, rgba(12, 7, 4, 0.5) 100%)'
            : 'radial-gradient(ellipse 62% 56% at 50% 44%, rgba(255, 196, 130, 0.1) 0%, rgba(0, 0, 0, 0.1) 46%, rgba(0, 0, 0, 0.66) 100%)',
        }}
      />
    </div>
  );
}
