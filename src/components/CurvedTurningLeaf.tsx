import React from 'react';

interface CurvedTurningLeafProps {
  /** Normalized turn progress strictly in (0, 1) */
  progress: number;
  /** Direction of turn so the outer grabbed edge ALWAYS curls up first */
  direction: 'forward' | 'backward';
  /** Vertical grab bias (-1 = top corner, 0 = middle, +1 = bottom corner) */
  cornerBiasY: number;
  /** Subtle extra vertical hand lift (-1..1) while dragging */
  dragLiftY: number;
  /** Front page content (right side of spread i) */
  frontPage: React.ReactNode;
  /** Back page content (left side of spread i+1) */
  backPage: React.ReactNode;
}

const STRIP_COUNT = 10;
const CURL_LAG = 0.46; // Rich supple cotton-paper bend wave

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothPaperEase(t: number) {
  // Pure C1-continuous cosine ease (zero slope at t=0 and t=1) -> zero crease/kink when strips flatten!
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

/**
 * Computes continuous Gouraud lighting value at a specific curve vertex angle `worldDeg` (-180..0).
 * Returns a CSS rgba() color representing either warm studio highlight or soft concave shadow,
 * enabling seamless linear-gradient interpolation across every strip with ZERO Mach banding.
 */
function vertexShadeColor(worldDeg: number, face: 'front' | 'back'): string {
  const rad = (worldDeg * Math.PI) / 180;
  const normalAngle = face === 'front' ? rad + Math.PI / 2 : rad - Math.PI / 2;
  const lightAngle = ((face === 'front' ? 56 : 124) * Math.PI) / 180;

  const dot = Math.cos(normalAngle - lightAngle);
  const archPresence = Math.sin(clamp(-worldDeg / 180, 0, 1) * Math.PI);
  const fade = Math.min(1, archPresence * 1.55);

  const highlight = Math.pow(Math.max(0, dot), 4) * 0.22 * fade;
  const shadow = clamp((0.62 - dot) * 0.36, 0, 0.38) * fade;

  if (highlight > shadow + 0.015) {
    return `rgba(255, 250, 236, ${(highlight - shadow * 0.35).toFixed(3)})`;
  }
  return `rgba(38, 22, 10, ${shadow.toFixed(3)})`;
}

/**
 * True 10-Segment Nested 3D Hinged Paper Mesh with Smooth Gouraud Shading.
 * Physically curves a live React/HTML book page into a smooth 3D cylindrical/parabolic arch
 * where the outer grabbed edge lifts & curls FIRST while the spine lags naturally behind,
 * with continuous interpolated lighting and zero flat-cardboard look.
 */
export function CurvedTurningLeaf({
  progress,
  direction,
  cornerBiasY,
  dragLiftY,
  frontPage,
  backPage,
}: CurvedTurningLeafProps) {
  const u = clamp(progress, 0.0005, 0.9995);

  // Compute angle at each strip center AND each boundary vertex (0..STRIP_COUNT) for seamless Gouraud shading
  const stripAngleAt = (s: number) => {
    const rawUk =
      direction === 'forward'
        ? clamp(u * (1 + CURL_LAG) - (1 - s) * CURL_LAG, 0, 1)
        : clamp(u * (1 + CURL_LAG) - s * CURL_LAG, 0, 1);
    return -180 * smoothPaperEase(rawUk);
  };

  const worldAngles: number[] = [];
  for (let k = 0; k < STRIP_COUNT; k++) {
    worldAngles.push(stripAngleAt((k + 0.5) / STRIP_COUNT));
  }

  const vertexAngles: number[] = [];
  for (let v = 0; v <= STRIP_COUNT; v++) {
    vertexAngles.push(stripAngleAt(v / STRIP_COUNT));
  }

  // Relative hinge angles for nested parent -> child strip chain
  const deltaAngles: number[] = worldAngles.map((ang, idx) =>
    idx === 0 ? ang : ang - worldAngles[idx - 1]
  );

  const arch = Math.sin(u * Math.PI);
  // Subtle diagonal corner tilt so pulling from bottom-right bows the lower corner smoothly ahead
  const diagonalRotateX = (2.1 * cornerBiasY + 1.0 * dragLiftY) * arch;
  const perStripSkewY = ((-1.5 * cornerBiasY - 0.7 * dragLiftY) * arch) / STRIP_COUNT;

  const renderStripChain = (k: number): React.ReactNode => {
    const deltaDeg = deltaAngles[k];
    const isFirst = k === 0;
    const isOuter = k === STRIP_COUNT - 1;

    // Continuous Gouraud edge-to-edge gradients eliminating any vertical Mach band between strips!
    const frontLeftCol = vertexShadeColor(vertexAngles[k], 'front');
    const frontRightCol = vertexShadeColor(vertexAngles[k + 1], 'front');

    // Back face local +X runs from outer edge (k+1) toward spine edge (k)
    const backLeftCol = vertexShadeColor(vertexAngles[k + 1], 'back');
    const backRightCol = vertexShadeColor(vertexAngles[k], 'back');

    // Outward-only soft edge shadow on the outermost strip (Front +X = outer right; Back -X = outer left!)
    // Never casts inward onto Strip 8!
    const frontOuterShadow =
      isOuter && arch > 0.02
        ? `14px 0 26px rgba(42, 24, 10, ${(arch * 0.28).toFixed(3)})`
        : undefined;
    const backOuterShadow =
      isOuter && arch > 0.02
        ? `-14px 0 26px rgba(42, 24, 10, ${(arch * 0.28).toFixed(3)})`
        : undefined;

    const stripTransform = isFirst
      ? `rotateX(${diagonalRotateX.toFixed(2)}deg) rotateY(${deltaDeg.toFixed(2)}deg)`
      : `rotateY(${deltaDeg.toFixed(2)}deg) skewY(${perStripSkewY.toFixed(3)}deg)`;

    return (
      <div
        key={k}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: isFirst ? '0%' : 'calc(100% - 0.6px)',
          width: isFirst ? `${(100 / STRIP_COUNT).toFixed(4)}%` : '100%',
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          transform: stripTransform,
          willChange: 'transform',
          pointerEvents: 'none',
        }}
      >
        {/* FRONT SLICE (Right page of spread i) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(0deg) translateZ(0.4px)',
            boxShadow: frontOuterShadow,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${-k * 100}%`,
              width: `${STRIP_COUNT * 100}%`,
            }}
          >
            {frontPage}
          </div>

          {/* Seamless Gouraud-interpolated shading across this curved front slice */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
            style={{
              background: `linear-gradient(to right, ${frontLeftCol} 0%, ${frontRightCol} 100%)`,
            }}
          />
        </div>

        {/* BACK SLICE (Left page of spread i + 1, horizontally aligned in reverse strip order) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg) translateZ(0.4px)',
            boxShadow: backOuterShadow,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${-(STRIP_COUNT - 1 - k) * 100}%`,
              width: `${STRIP_COUNT * 100}%`,
            }}
          >
            {backPage}
          </div>

          {/* Seamless Gouraud-interpolated shading across this curved back slice */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
            style={{
              background: `linear-gradient(to right, ${backLeftCol} 0%, ${backRightCol} 100%)`,
            }}
          />
        </div>

        {/* Recursive child strip forming the smooth continuous 3D paper arch */}
        {k + 1 < STRIP_COUNT ? renderStripChain(k + 1) : null}
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: '50%',
        width: '50%',
        zIndex: 40,
        transformStyle: 'preserve-3d',
        pointerEvents: 'none',
      }}
    >
      {renderStripChain(0)}
    </div>
  );
}
