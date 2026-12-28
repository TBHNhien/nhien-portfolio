import React from 'react';

interface CurvedTurningLeafProps {
  /** Normalized turn progress strictly in (0, 1) */
  progress: number;
  /** Side the leaf lifted from; keep it constant for the whole turn or the curve jumps */
  direction: 'forward' | 'backward';
  /** Slant of the corner fold in degrees: + = bottom corner leads, - = top corner, 0 = straight.
   *  Keep it constant during a turn: every cut through the page depends on it. */
  tiltDeg: number;
  /** 0..1: how far the grabbed corner is curled back on itself (hover hint) */
  peek: number;
  /** Built but not shown, so it can appear without a stall when the turn starts */
  hidden?: boolean;
  /** Size of one page in px */
  pageWidth: number;
  pageHeight: number;
  /** Front page content (right side of spread i) */
  frontPage: React.ReactNode;
  /** Back page content (left side of spread i+1) */
  backPage: React.ReactNode;
}

// The page is cut once into strips and only their angles animate, so the browser never repaints
// page content mid-turn. Two fans of strips: straight ones along the spine carry the turn itself,
// slanted ones across the outer half let the grabbed corner lift and curl ahead of the rest.
const SPLIT = 0.5; // where the slanted fan starts, as a fraction of the page width
const HINGE_EDGES = [0, 0.1, 0.22, 0.36, 0.52, 0.7, 1]; // finer at the spine, where the roll ends up tight
const CORNER_EDGES = [0, 0.22, 0.4, 0.54, 0.64, 0.72, 0.79, 0.85, 0.9, 0.95, 1]; // finer at the corner tip
const ROLL_RADIUS = 0.24; // radius of the main bend, as a fraction of the page width
const CORNER_RADIUS = 0.2;
const CORNER_LIFT = 50; // degrees the grabbed corner runs ahead of the page
const CURL_ZONE = 0.48; // part of the slanted fan a hovered corner curls over
const CURL_MAX = 155; // degrees that corner curls back
const SEAM = 2; // px overlap: strip edges are antialiased, so neighbours must back each other
const DEG = 180 / Math.PI;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothPaperEase(t: number) {
  // Zero slope at both ends, so strips flatten without a crease
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

function smoothstep(t: number) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/** Light on the paper at world angle `worldDeg` (-180..0): above 0 = highlight, below 0 = shadow */
function paperLight(worldDeg: number, face: 'front' | 'back'): number {
  const rad = (worldDeg * Math.PI) / 180;
  const normalAngle = face === 'front' ? rad + Math.PI / 2 : rad - Math.PI / 2;
  const lightAngle = ((face === 'front' ? 56 : 124) * Math.PI) / 180;

  const dot = Math.cos(normalAngle - lightAngle);
  const archPresence = Math.sin(clamp(-worldDeg / 180, 0, 1) * Math.PI);
  const fade = Math.min(1, archPresence * 1.55);

  const highlight = Math.pow(Math.max(0, dot), 4) * 0.22 * fade;
  const shadow = clamp((0.62 - dot) * 0.36, 0, 0.38) * fade;

  return highlight > shadow + 0.015 ? highlight - shadow * 0.35 : -shadow;
}

/** Compositor-only lighting for a face: brightness for highlights, darkness as 0..1 */
function brightness(light: number) {
  return `brightness(${(1 + (light > 0 ? 0.12 : 0.85) * light).toFixed(3)})`;
}

/** Shadow extent under a run of strips: from/to along the strips' own direction, and the peak height */
function shadowSpan(widths: number[], bends: number[]) {
  let x = 0;
  let z = 0;
  let maxZ = 0;
  let lo = Infinity;
  let hi = -Infinity;
  widths.forEach((w, k) => {
    const lifted = bends[k] > 0.5;
    if (lifted) lo = Math.min(lo, x);
    x += w * Math.cos(bends[k] / DEG);
    z += w * Math.sin(bends[k] / DEG);
    maxZ = Math.max(maxZ, z);
    if (lifted) {
      // The higher the paper, the wider its shadow spreads. It has to outrun the perspective,
      // which pushes raised paper outward on screen, or it would hide under the page.
      lo = Math.min(lo, x - z * 0.4 - 6);
      hi = Math.max(hi, x + z * 0.4 + 6);
    }
  });
  return hi > lo ? { lo, hi, maxZ } : { lo: 0, hi: 1, maxZ: 0 };
}

const FACE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
  // Pins the raster scale: without it the browser repaints every face as perspective resizes it
  willChange: 'transform',
};
const FRONT = 'translateZ(0.4px)';
const BACK = 'rotateY(180deg) translateZ(0.4px)';
const WEDGE_FRONT = 'translateZ(0.2px)';
const WEDGE_BACK = 'rotateY(180deg) translateZ(0.2px)';
const BAND_WIDTH = 100;
// Two fixed dark ramps per straight strip; fading each one blends the shade from edge to edge
// without repainting anything
const RAMP: React.CSSProperties = { position: 'absolute', inset: 0, willChange: 'opacity' };
const SHADOW_BAND =
  'linear-gradient(to right, rgba(42, 24, 10, 0), rgb(42, 24, 10) 30%, rgb(42, 24, 10) 70%, rgba(42, 24, 10, 0))';
const RAMP_FROM_LEFT = 'linear-gradient(to right, rgb(38, 22, 10), rgba(38, 22, 10, 0))';
const RAMP_FROM_RIGHT = 'linear-gradient(to left, rgb(38, 22, 10), rgba(38, 22, 10, 0))';

export function CurvedTurningLeaf({
  progress,
  direction,
  tiltDeg: tilt,
  peek,
  hidden,
  pageWidth: W,
  pageHeight: H,
  frontPage,
  backPage,
}: CurvedTurningLeafProps) {
  if (!W || !H) return null;

  const forward = direction === 'forward';
  // p runs 0 -> 1 from the side the leaf lifted off, whichever side that is
  const p = clamp(forward ? progress : 1 - progress, 0.0005, 0.9995);
  const sign = forward ? -1 : 1;
  const worldOf = (bend: number) => (forward ? -bend : bend - 180);

  // ---- Fixed geometry (depends only on page size and tilt) ----
  const splitX = SPLIT * W;
  const cornerW = W - splitX;
  const cos = Math.cos(tilt / DEG);
  const sin = Math.sin(tilt / DEG);
  const pivotY = tilt >= 0 ? H : 0; // end of the split line the slanted fan swings around
  const span = cornerW * cos; // from that pivot to the far page corner, across the slanted fold
  const extent = H * cos + cornerW * Math.abs(sin) + 2; // length of the slanted strips
  const above = tilt >= 0 ? extent : 0; // how much of that lies before the pivot
  const wedge = H * Math.abs(sin) + 2; // flat area between the split line and the first slanted strip
  const hingeX = HINGE_EDGES.map((e) => e * splitX);
  const cornerS = CORNER_EDGES.map((e) => e * span);
  const hingeCount = hingeX.length - 1;
  const cornerCount = cornerS.length - 1;

  // ---- Motion ----
  // Main turn: paper rolling over a cylinder. Flat up to a fold line that travels in to the spine,
  // wrapped round the roll, straight after; the roll then tightens to nothing as the page lands.
  const q = clamp((p - 0.1) / 0.9, 0, 1);
  const turn = 180 * (0.6 * smoothPaperEase(q) + 0.4 * q); // part linear: the page answers the hand at once
  const hingeFold = splitX * (1 - smoothPaperEase(clamp((p - 0.1) / 0.3, 0, 1)));
  const hingeRadius = Math.max(2, ROLL_RADIUS * W * (1 - smoothstep((p - 0.5) / 0.5)));
  const hingeBend = (x: number) => Math.min(turn, (Math.max(0, x - hingeFold) / hingeRadius) * DEG);

  // Grabbed corner: peels up first, leads the page over, relaxes flat before landing
  const lift = CORNER_LIFT * smoothstep(p / 0.22) * (1 - smoothstep((p - 0.45) / 0.45));
  const cornerFold = span * (1 - smoothPaperEase(clamp(p / 0.25, 0, 1)));
  const cornerBend = (s: number) => {
    const roll = Math.min(lift, (Math.max(0, s - cornerFold) / (CORNER_RADIUS * W)) * DEG);
    return roll + peek * CURL_MAX * smoothstep((s - span * (1 - CURL_ZONE)) / (span * CURL_ZONE));
  };

  const hingeBends = hingeX.slice(1).map((x, k) => hingeBend((x + hingeX[k]) / 2));
  const cornerBends = cornerS.slice(1).map((s, k) => cornerBend((s + cornerS[k]) / 2));
  const hingeEnd = hingeBend(splitX); // angle of the paper where the slanted fan takes over
  const hingeWidths = hingeX.slice(1).map((x, k) => x - hingeX[k]);
  const cornerWidths = cornerS.slice(1).map((s, k) => s - cornerS[k]);

  // ---- One side of a straight strip: a window onto the page ----
  const hingeFace = (side: 'front' | 'back', k: number) => {
    const front = side === 'front';
    const width = hingeWidths[k] + SEAM;
    const spineLight = paperLight(worldOf(hingeBend(hingeX[k])), side);
    const outerLight = paperLight(worldOf(hingeBend(hingeX[k + 1])), side);
    // The back face is mirrored, so its left edge is the outer side
    const [left, right] = front ? [spineLight, outerLight] : [outerLight, spineLight];
    return (
      <div
        style={{
          ...FACE,
          transform: front ? FRONT : BACK,
          filter: brightness(Math.max(0, (left + right) / 2)),
        }}
      >
        <div
          className="turning-page"
          style={{
            position: 'absolute',
            top: 0,
            left: front ? -hingeX[k] : hingeX[k] + width - W,
            width: W,
            height: H,
          }}
        >
          {front ? frontPage : backPage}
        </div>
        <div aria-hidden="true" style={{ ...RAMP, background: RAMP_FROM_LEFT, opacity: Math.max(0, -left) }} />
        <div aria-hidden="true" style={{ ...RAMP, background: RAMP_FROM_RIGHT, opacity: Math.max(0, -right) }} />
      </div>
    );
  };

  // ---- One side of a slanted strip: the outer half of the page, counter-rotated so print stays put.
  // Rotated content is costly to repaint, so it is painted once and lit with a filter instead of
  // an overlay: one flat tone per strip, which the narrow strips hide well. ----
  const cornerFace = (side: 'front' | 'back', s0: number, width: number, bend: number) => {
    const front = side === 'front';
    const lx = front ? -s0 : width + s0 - cornerW * cos;
    const ly = front ? above : above - cornerW * sin;
    const r = (front ? -tilt : tilt) / DEG;
    const light = paperLight(worldOf(bend), side);
    return (
      <div
        style={{
          ...FACE,
          // The wedge sits a hair under its neighbours: its trimmed edge shares a plane with the
          // last straight strip, and Chrome draws a hairline where two coplanar pieces overlap
          transform: s0 < 0 ? (front ? WEDGE_FRONT : WEDGE_BACK) : front ? FRONT : BACK,
          filter: brightness(light),
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: lx,
            top: ly,
            width: cornerW,
            height: H,
            // Past the fold every point already lies in the outer half, so only the flat wedge
            // on the spine side needs trimming at the split line
            overflow: s0 < 0 ? 'hidden' : undefined,
            transformOrigin: '0 0',
            transform: `rotate(${(r * DEG).toFixed(3)}deg) translateY(${-pivotY}px)`,
          }}
        >
          <div
            className="turning-page"
            style={{ position: 'absolute', top: 0, left: front ? -splitX : 0, width: W, height: H }}
          >
            {front ? frontPage : backPage}
          </div>
        </div>
      </div>
    );
  };

  const renderCornerChain = (j: number): React.ReactNode => (
    <div
      key={j}
      style={{
        position: 'absolute',
        top: j === 0 ? -above : 0,
        height: extent,
        left: j === 0 ? 0 : cornerWidths[j - 1],
        width: cornerWidths[j] + SEAM,
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        transform: `rotateY(${(sign * (cornerBends[j] - (j === 0 ? 0 : cornerBends[j - 1]))).toFixed(3)}deg)`,
        willChange: 'transform',
      }}
    >
      {(['front', 'back'] as const).map((side) => (
        <React.Fragment key={side}>
          {cornerFace(
            side,
            cornerS[j],
            cornerWidths[j] + SEAM,
            hingeEnd + cornerBends[j]
          )}
        </React.Fragment>
      ))}
      {j + 1 < cornerCount ? renderCornerChain(j + 1) : null}
    </div>
  );

  const renderHingeChain = (k: number): React.ReactNode => (
    <div
      key={k}
      style={{
        position: 'absolute',
        top: 0,
        height: H,
        left: k === 0 ? 0 : hingeWidths[k - 1],
        width: hingeWidths[k] + SEAM,
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        transform: `rotateY(${(sign * (hingeBends[k] - (k === 0 ? 0 : hingeBends[k - 1]))).toFixed(3)}deg)`,
        willChange: 'transform',
      }}
    >
      {hingeFace('front', k)}
      {hingeFace('back', k)}
      {k + 1 < hingeCount ? (
        renderHingeChain(k + 1)
      ) : (
        <div
          style={{
            position: 'absolute',
            left: hingeWidths[k],
            top: pivotY,
            transformStyle: 'preserve-3d',
            transform: `rotateZ(${tilt.toFixed(3)}deg)`,
          }}
        >
          {/* Flat paper between the split line and the slanted fold */}
          <div
            style={{
              position: 'absolute',
              left: -wedge,
              top: -above,
              width: wedge + SEAM,
              height: extent,
              transformStyle: 'preserve-3d',
            }}
          >
            {cornerFace('front', -wedge, wedge + SEAM, hingeEnd)}
            {cornerFace('back', -wedge, wedge + SEAM, hingeEnd)}
          </div>
          {renderCornerChain(0)}
        </div>
      )}
    </div>
  );

  // ---- Shadows on the pages below: only moved, scaled and faded, never repainted ----
  const turnShadow = shadowSpan([...hingeWidths, cornerW], [...hingeBends, hingeEnd]);
  const cornerShadow = shadowSpan(cornerWidths, cornerBends);
  const band = (s: { lo: number; hi: number }, strength: number, top: number, height: number) => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top,
        width: BAND_WIDTH,
        height,
        // Soft edges come from the gradient, not a blur filter: Chrome cut one side of a blurred,
        // stretched band off hard. The band is drawn 30% wider to leave room for the fade.
        background: SHADOW_BAND,
        transformOrigin: '0 0',
        transform: `translateX(${(s.lo - 0.15 * (s.hi - s.lo)).toFixed(1)}px) scaleX(${((1.3 * (s.hi - s.lo)) / BAND_WIDTH).toFixed(3)})`,
        opacity: +(0.4 * strength).toFixed(3),
        willChange: 'transform, opacity',
      }}
    />
  );

  return (
    <div
      inert
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: '50%',
        width: '50%',
        zIndex: 40,
        transformStyle: 'preserve-3d',
        pointerEvents: 'none',
        visibility: hidden ? 'hidden' : undefined,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${forward ? 0 : -180}deg)`,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: -W,
            width: 2 * W,
            height: H,
            overflow: 'hidden',
            transform: `translateZ(${forward ? -1 : 1}px)`,
          }}
        >
          <div style={{ position: 'absolute', left: W, top: 0 }}>
            {band(turnShadow, Math.min(1, turnShadow.maxZ / 60), 0, H)}
          </div>
          {/* The corner's own shadow follows the slanted fold; it hands over once the page lifts */}
          <div
            style={{
              position: 'absolute',
              left: W + splitX,
              top: pivotY,
              transform: `rotate(${tilt.toFixed(3)}deg)`,
            }}
          >
            {band(
              cornerShadow,
              Math.min(1, cornerShadow.maxZ / 40) * (1 - smoothstep(turn / 30)),
              -above,
              extent
            )}
          </div>
        </div>

        {renderHingeChain(0)}
      </div>
    </div>
  );
}
