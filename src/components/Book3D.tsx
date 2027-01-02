import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TOTAL_LEAVES, TOTAL_SPREADS } from '../data/bookChapters';
import { Lang } from '../data/portfolioData';
import { Theme } from '../types/theme';
import { BookNav } from './BookNav';
import { SpreadPair } from './BookSpreads';
import { CoverFace } from './CoverFace';
import { loadImage, pageMarkup, snapshotPage } from './pageSnapshot';

interface Book3DProps {
  lang: Lang;
  theme: Theme;
  spreads: SpreadPair[];
  bookProgress: number; // Continuous -1..7 (-1 = shut on its front cover, 7 = shut on its back)
  onJumpToSpread: (index: number) => void;
  onDragProgress: (nextBookProgress: number) => void;
}

// Page in CSS px (layout of the real DOM page) and in world units. The desk is the XY plane, +z is up.
const PAGE_W = 540;
const PAGE_H = 680;
const W = 4;
const H = (W * PAGE_H) / PAGE_W;
const LEAF_GAP = 0.032;
const LEAF_THICK = 0.024;
const SPINE = TOTAL_LEAVES * LEAF_GAP + 0.03; // thickness of the page block = width of the spine board
const BOARD = 0.07;
const LIP = 0.11; // how far the boards stick out past the pages
const COVER_W = W + LIP;
const COVER_H = H + 2 * LIP;
const COVER_PX_W = Math.round((COVER_W / W) * PAGE_W);
const COVER_PX_H = Math.round((COVER_H / W) * PAGE_W);
const COLS = 36;
const ROWS = 8;
const FOV = 32;
const REST_EPSILON = 0.005;
const LIVE_EPSILON = 0.08; // a page this close to flat already takes clicks
const CONTROLS = 'a, button, input, [role="button"]';

const { clamp, lerp, damp, smoothstep } = THREE.MathUtils;

// Faces that need a texture, in the order a reader meets them
type FaceKey = string;
const rightFace = (spread: number): FaceKey => `r${spread}`;
const leftFace = (spread: number): FaceKey => `l${spread}`;

/** Rest pose of a leaf: a thin slab from the spine (x = 0) to the fore-edge (x = W). */
function makeLeafGeometry() {
  const geo = new THREE.BoxGeometry(W, H, LEAF_THICK, COLS, ROWS, 1);
  geo.translate(W / 2, 0, 0);
  geo.userData.rest = geo.attributes.position.array.slice();
  return geo;
}

/**
 * Bends a leaf to turn position t (0 = flat on the right, 1 = flat on the left).
 * The fore-edge leads while the leaf lifts and trails while it lands, like paper pushed through air.
 * Angles stay within 0..180deg, so the leaf can never dip into the pages below.
 */
function bendLeaf(geo: THREE.BufferGeometry, t: number, x0: number, z0: number, arch: number) {
  const rest = geo.userData.rest as Float32Array;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const air = Math.sin(Math.PI * t);
  const curl = 0.95 * Math.sin(2 * Math.PI * t) - 0.3 * air;
  const ds = W / COLS;
  const table: number[][] = [];
  for (let r = 0; r <= ROWS; r++) {
    // The bottom corner is the one being pulled: it runs ahead of the top
    const angle = Math.PI * clamp(t + 0.1 * (0.5 - r / ROWS) * air, 0, 1);
    const row: number[] = [];
    let x = x0;
    let z = z0;
    for (let c = 0; c <= COLS; c++) {
      const s = c / COLS;
      const a = clamp(angle + curl * (s - 0.3) * 2, 0, Math.PI);
      if (c > 0) {
        x += Math.cos(a) * ds;
        z += Math.sin(a) * ds;
      }
      // Pages of an open book swell next to the gutter; the same for every leaf, or lower ones poke through
      const swell = arch * (s / 0.1) * Math.exp(1 - s / 0.1);
      row.push(x, z + swell, -Math.sin(a), Math.cos(a));
    }
    table.push(row);
  }
  for (let i = 0; i < pos.count; i++) {
    const c = Math.round((rest[i * 3] / W) * COLS) * 4;
    const row = table[Math.round((rest[i * 3 + 1] / H + 0.5) * ROWS)];
    const off = rest[i * 3 + 2];
    pos.setXYZ(i, row[c] + row[c + 2] * off, rest[i * 3 + 1], row[c + 1] + row[c + 3] * off);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

async function noiseTexture(filter: string, w: number, h: number, background: string) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><filter id="f" x="0" y="0" width="100%" height="100%">${filter}</filter>` +
    `<rect width="100%" height="100%" fill="${background}"/><rect width="100%" height="100%" filter="url(#f)"/></svg>`;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(await loadImage(`data:image/svg+xml,${encodeURIComponent(svg)}`), 0, 0);
  return new THREE.CanvasTexture(canvas);
}

function createMaterials() {
  const faces = new Map<FaceKey, THREE.MeshStandardMaterial>();
  const paper = () => new THREE.MeshStandardMaterial({ color: '#F3EEE2', roughness: 0.92 });
  for (let i = 0; i < TOTAL_SPREADS; i++) {
    faces.set(rightFace(i), paper());
    faces.set(leftFace(i), paper());
  }
  const leather = () => new THREE.MeshStandardMaterial({ color: '#4A2C1D', roughness: 0.72, bumpScale: 1.6 });
  faces.set('front', leather());
  faces.set('back', leather());
  return {
    faces,
    leather: leather(),
    edge: new THREE.MeshStandardMaterial({ color: '#D9CDB2', roughness: 1 }),
    desk: new THREE.MeshPhysicalMaterial({ color: '#1F1411', roughness: 0.42, bumpScale: 2, specularColor: '#E6C3B0' }),
  };
}
type Materials = ReturnType<typeof createMaterials>;

/** CSS matrix that lays a PAGE_W x PAGE_H element over a quad given as screen points TL, TR, BR, BL. */
function quadMatrix([p0, p1, p2, p3]: THREE.Vector2[]) {
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, sx = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, sy = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  const a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + h * p3.x;
  const d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + h * p3.y;
  const w = PAGE_W, t = PAGE_H;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / t, e / t, 0, h / t, 0, 0, 1, 0, p0.x, p0.y, 0, 1].join(',')})`;
}

interface SceneProps {
  materials: Materials;
  isLight: boolean;
  progressRef: React.RefObject<number>;
  pageEls: React.RefObject<Map<FaceKey, HTMLDivElement>>;
  onSettle: (spread: number | null) => void;
  onCoverClick: () => void;
}

function Scene({ materials, isLight, progressRef, pageEls, onSettle, onCoverClick }: SceneProps) {
  const { camera, size } = useThree();
  const leaves = useMemo(() => Array.from({ length: TOTAL_LEAVES }, makeLeafGeometry), []);
  const turns = useRef({
    leaf: Array.from({ length: TOTAL_LEAVES }, (_, i) => clamp(progressRef.current - i, 0, 1)),
    front: clamp(progressRef.current + 1, 0, 1), // 1 = open
    back: clamp(progressRef.current - TOTAL_LEAVES, 0, 1), // 1 = shut
  });
  const settled = useRef<number | null>(null);
  const frontRef = useRef<THREE.Group>(null!);
  const backRef = useRef<THREE.Group>(null!);
  const spineRef = useRef<THREE.Group>(null!);
  const pastedRef = useRef<THREE.Mesh>(null!);

  const leafMaterials = useMemo(
    () =>
      leaves.map((_, i) => [
        materials.edge, materials.edge, materials.edge, materials.edge,
        materials.faces.get(rightFace(i))!,
        materials.faces.get(leftFace(i + 1))!,
      ]),
    [leaves, materials]
  );
  const boardMaterials = (pz: THREE.Material, nz: THREE.Material) => [
    materials.leather, materials.leather, materials.leather, materials.leather, pz, nz,
  ];

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20); // first frame after an idle spell reports a huge delta
    const p = progressRef.current;
    const now = turns.current;
    let moving = 0;
    // Every sheet chases its own target, so a quick flick sends several through the air at once
    const chase = (value: number, target: number) => {
      const next = damp(value, target, 9, dt);
      if (Math.abs(next - target) < 0.0008) return target;
      moving = Math.max(moving, Math.abs(next - target));
      return next;
    };
    now.leaf = now.leaf.map((t, i) => chase(t, clamp(p - i, 0, 1)));
    now.front = chase(now.front, clamp(p + 1, 0, 1));
    now.back = chase(now.back, clamp(p - TOTAL_LEAVES, 0, 1));

    const front = smoothstep(now.front, 0, 1);
    const back = smoothstep(now.back, 0, 1);
    const open = front * (1 - back);
    const shift = (SPINE / 2) * (1 - front - back); // the page block slides with the closing cover

    // The spine board tips up with whichever cover is closing and carries that cover's hinge
    const tip = ((1 - front) * Math.PI) / 2;
    const tipBack = (back * Math.PI) / 2;
    const side = back > 0 ? -1 : 1;
    spineRef.current.position.x = (side * SPINE) / 2;
    spineRef.current.rotation.y = tip - tipBack;
    spineRef.current.children[0].position.x = (-side * SPINE) / 2;
    frontRef.current.position.set(SPINE / 2 - SPINE * Math.cos(tip), 0, SPINE * Math.sin(tip));
    frontRef.current.rotation.y = -Math.PI * front;
    backRef.current.position.set(-SPINE / 2 + SPINE * Math.cos(tipBack), 0, SPINE * Math.sin(tipBack));
    backRef.current.rotation.y = -Math.PI * back;
    pastedRef.current.position.x = W / 2 - (SPINE / 2) * open;

    leaves.forEach((geo, i) => {
      const t = smoothstep(now.leaf[i], 0, 1) * 0.5 + now.leaf[i] * 0.5;
      const z = lerp(TOTAL_LEAVES - 1 - i, i, t) * LEAF_GAP + LEAF_THICK / 2 + 0.01;
      bendLeaf(geo, t, shift, z, 0.13 * open);
    });

    // Camera: leans in and rises over the book as it opens, pulls back a little while paper flies
    const cam = camera as THREE.PerspectiveCamera;
    const airborne = Math.max(...now.leaf.map((t) => Math.sin(Math.PI * t)));
    const tilt = lerp(0.52, 0.2, open) + 0.1 * airborne;
    const usable = (size.height - 170) / size.height; // top bar and bottom bar stay clear of the book
    const fitHeight = (COVER_H * 1.03) / usable;
    const fitWidth = ((2 * COVER_W + 0.5) * size.height) / size.width;
    const dist =
      (Math.max(fitHeight, fitWidth) / 2 / Math.tan((FOV * Math.PI) / 360)) *
      lerp(1.28, 1.02, open) * (1 + 0.05 * airborne);
    const lookX = (W / 2) * (1 - front - back);
    cam.position.set(lookX, -Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    cam.up.set(0, 1, 0);
    cam.lookAt(lookX, 0, 0);
    cam.updateMatrixWorld();

    const spread = Math.round(p);
    const atRest = moving === 0 && Math.abs(p - spread) <= REST_EPSILON;
    const live = moving < LIVE_EPSILON && Math.abs(p - spread) < LIVE_EPSILON;
    const nextSettled = live && spread >= 0 && spread <= TOTAL_LEAVES ? spread : null;
    if (nextSettled !== null) {
      // Real page sits invisibly on its printed twin: links, buttons and screen readers keep working
      const place = (key: FaceKey, x0: number, x1: number, z: number) => {
        const el = pageEls.current.get(key);
        if (!el) return;
        const corner = (x: number, y: number) => {
          const v = new THREE.Vector3(x, y, z).project(cam);
          return new THREE.Vector2(((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height);
        };
        el.style.transform = quadMatrix([
          corner(x0, H / 2), corner(x1, H / 2), corner(x1, -H / 2), corner(x0, -H / 2),
        ]);
      };
      place(rightFace(spread), shift, shift + W, (TOTAL_LEAVES - spread) * LEAF_GAP);
      if (spread > 0) place(leftFace(spread), shift - W, shift, spread * LEAF_GAP);
    }
    if (nextSettled !== settled.current) {
      settled.current = nextSettled;
      onSettle(nextSettled);
    }
    if (!atRest) invalidate();
  });

  const coverEvents = {
    onClick: (e: { delta: number }) => {
      if (e.delta < 5) onCoverClick();
    },
  };

  return (
    <>
      <ambientLight intensity={isLight ? 1.45 : 0.85} color="#FFFAF3" />
      <spotLight
        position={[-6.5, 8, 13]}
        angle={0.62}
        penumbra={1}
        decay={0}
        intensity={isLight ? 2.0 : 1.5}
        color="#FFF5E8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={6}
        shadow-camera-far={30}
        shadow-radius={5}
        shadow-blurSamples={16}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      />

      {/* Low light from the front left: it skims the desk and picks out the wood grain */}
      <spotLight
        position={[-8, -6, 9]}
        angle={0.7}
        penumbra={1}
        decay={0}
        intensity={isLight ? 0.4 : 0.3}
        color="#FFE6D4"
      />

      <mesh position={[0, 0, -BOARD]} receiveShadow material={materials.desk}>
        <planeGeometry args={[44, 30]} />
      </mesh>

      <group ref={frontRef} {...coverEvents}>
        <mesh
          castShadow
          receiveShadow
          position={[COVER_W / 2, 0, BOARD / 2]}
          material={boardMaterials(materials.faces.get('front')!, materials.leather)}
        >
          <boxGeometry args={[COVER_W, COVER_H, BOARD]} />
        </mesh>
      </group>
      <group ref={spineRef}>
        <mesh castShadow receiveShadow position={[0, 0, -BOARD / 2]} material={materials.leather}>
          <boxGeometry args={[SPINE, COVER_H, BOARD]} />
        </mesh>
      </group>
      <group ref={backRef} {...coverEvents}>
        <mesh
          castShadow
          receiveShadow
          position={[COVER_W / 2, 0, -BOARD / 2]}
          material={boardMaterials(materials.leather, materials.faces.get('back')!)}
        >
          <boxGeometry args={[COVER_W, COVER_H, BOARD]} />
        </mesh>
        {/* The last page is pasted to the inside of the back board */}
        <mesh
          ref={pastedRef}
          receiveShadow
          position={[W / 2, 0, 0.005]}
          material={materials.faces.get(rightFace(TOTAL_SPREADS - 1))!}
        >
          <planeGeometry args={[W, H]} />
        </mesh>
      </group>

      {leaves.map((geo, i) => (
        <mesh key={i} castShadow receiveShadow geometry={geo} material={leafMaterials[i]} />
      ))}

      <DeskProps />
    </>
  );
}

/** Foam with a poured leaf, drawn once. */
function latteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  const crema = g.createRadialGradient(128, 128, 40, 128, 128, 128);
  crema.addColorStop(0, '#B87A48');
  crema.addColorStop(0.8, '#9A5C31');
  crema.addColorStop(1, '#5E3219');
  g.fillStyle = crema;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#F3E2C8';
  g.lineCap = 'round';
  g.filter = 'blur(1.5px)';
  for (let i = 0; i < 6; i++) {
    const y = 66 + i * 23;
    const half = 24 + 34 * Math.sin((Math.PI * (i + 1)) / 7);
    g.lineWidth = 11 - i * 0.8;
    g.beginPath();
    g.moveTo(128 - half, y - 12);
    g.quadraticCurveTo(128 - half * 0.5, y + 16, 128, y + 18);
    g.quadraticCurveTo(128 + half * 0.5, y + 16, 128 + half, y - 12);
    g.stroke();
  }
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(128, 50);
  g.lineTo(128, 212);
  g.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A latte, a small succulent and a pen, so the desk reads as a desk. */
function DeskProps() {
  const gl = useThree((state) => state.gl);
  const { cup, saucer, pot, leaf, latte, room } = useMemo(() => {
    const lathe = (pts: [number, number][]) =>
      new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64).rotateX(Math.PI / 2);
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // glaze and metal need something to reflect
    pmrem.dispose();
    return {
      cup: lathe([[0, 0.06], [0.42, 0.06], [0.62, 0.22], [0.76, 0.62], [0.8, 0.98], [0.77, 1], [0.73, 0.97], [0.68, 0.62], [0.5, 0.2], [0, 0.16]]),
      saucer: lathe([[0, 0.02], [0.7, 0.02], [1.3, 0.16], [1.34, 0.19], [1.28, 0.2], [0.72, 0.07], [0, 0.07]]),
      pot: lathe([[0, 0], [0.5, 0], [0.62, 0.08], [0.68, 0.8], [0.64, 0.84], [0.59, 0.8], [0.57, 0.68], [0, 0.68]]),
      leaf: new THREE.SphereGeometry(1, 16, 12).scale(0.26, 0.1, 0.055).translate(0.24, 0, 0),
      latte: latteTexture(),
      room,
    };
  }, [gl]);
  const china = <meshStandardMaterial color="#D2C8BC" roughness={0.3} envMap={room} envMapIntensity={0.25} side={THREE.DoubleSide} />;
  const metal = <meshStandardMaterial color="#C9C2B8" roughness={0.25} metalness={1} envMap={room} envMapIntensity={0.9} />;
  const brass = <meshStandardMaterial color="#B08A45" roughness={0.3} metalness={0.8} envMap={room} envMapIntensity={0.8} />;
  return (
    <>
      <group position={[6.1, 1.7, -BOARD]}>
        <mesh geometry={saucer} castShadow receiveShadow>{china}</mesh>
        <mesh geometry={cup} castShadow receiveShadow>{china}</mesh>
        <mesh position={[0, 0, 0.86]} rotation={[0, 0, 0.5]} receiveShadow>
          <circleGeometry args={[0.725, 48]} />
          <meshStandardMaterial map={latte} roughness={0.45} />
        </mesh>
        <mesh position={[0.82, -0.28, 0.55]} rotation={[Math.PI / 2, -0.33, 0]} castShadow>
          <torusGeometry args={[0.26, 0.06, 16, 40]} />
          {china}
        </mesh>
        {/* Teaspoon resting on the saucer */}
        <group position={[-0.35, -1.02, 0.24]} rotation={[0, 0, -0.35]}>
          <mesh castShadow scale={[0.24, 0.15, 0.035]}>
            <sphereGeometry args={[1, 24, 16]} />
            {metal}
          </mesh>
          <mesh castShadow position={[0.72, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.032, 1.05, 6, 12]} />
            {metal}
          </mesh>
        </group>
      </group>
      <group position={[-5.35, 3, -BOARD]}>
        <mesh geometry={pot} castShadow receiveShadow>
          <meshStandardMaterial color="#8C7B6C" roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.7]}>
          <circleGeometry args={[0.58, 32]} />
          <meshStandardMaterial color="#1A120D" roughness={1} />
        </mesh>
        {/* Leaves follow the golden angle; inner ones are smaller and stand up */}
        {Array.from({ length: 26 }, (_, i) => (
          <group key={i} position={[0, 0, 1.02 - i * 0.01]} rotation={[0, 0, i * 2.39996]}>
            <mesh geometry={leaf} castShadow receiveShadow rotation={[0, -1.25 + i * 0.045, 0]} scale={0.45 + i * 0.035}>
              <meshStandardMaterial color={i < 9 ? '#8FA37C' : '#5F7A5C'} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[-5.1, -0.6, 0.02]} rotation={[0, 0, 0.3]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.085, 0.085, 2.5, 24]} />
          <meshStandardMaterial color="#1B1613" roughness={0.3} envMap={room} envMapIntensity={0.7} />
        </mesh>
        <mesh castShadow position={[0, -1.43, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.08, 0.36, 24]} />
          {brass}
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.092, 0.092, 0.12, 24]} />
          {brass}
        </mesh>
      </group>
    </>
  );
}

export default function Book3D({ lang, theme, spreads, bookProgress, onJumpToSpread, onDragProgress }: Book3DProps) {
  const isLight = theme === 'light';
  const materials = useMemo(createMaterials, []);
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const pageEls = useRef(new Map<FaceKey, HTMLDivElement>());
  const [settledSpread, setSettledSpread] = useState<number | null>(null);
  const [isGrabbing, setIsGrabbing] = useState(false);

  const progressRef = useRef(bookProgress);
  const travel = useRef(1);
  if (bookProgress !== progressRef.current) {
    travel.current = bookProgress > progressRef.current ? 1 : -1;
    progressRef.current = bookProgress;
  }
  useEffect(() => invalidate(), [bookProgress]);

  // Print every page onto its sheet; pages whose markup did not change are left alone.
  // Pages also change on their own ("Copied"), so a change inside one asks for a reprint.
  const [reprint, setReprint] = useState(0);
  useEffect(() => {
    let timer = 0;
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setReprint((n) => n + 1), 30);
    });
    pageEls.current.forEach((el) =>
      observer.observe(el.firstElementChild!, { subtree: true, childList: true, characterData: true, attributeFilter: ['class'] })
    );
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const printed = useRef(new Map<FaceKey, string>());
  useEffect(() => {
    let cancelled = false;
    const here = clamp(Math.round(progressRef.current), 0, TOTAL_LEAVES);
    const distance = (key: FaceKey) => (key === 'front' ? -1 : key === 'back' ? 99 : Math.abs(Number(key.slice(1)) - here));
    (async () => {
      for (const key of [...pageEls.current.keys()].sort((a, b) => distance(a) - distance(b))) {
        const page = pageEls.current.get(key)?.firstElementChild?.firstElementChild as HTMLElement | null | undefined;
        if (!page) continue;
        const stamp = theme + pageMarkup(page);
        if (printed.current.get(key) === stamp) continue;
        const isCover = key === 'front' || key === 'back';
        try {
          const canvas = await snapshotPage(page, isCover ? COVER_PX_W : PAGE_W, isCover ? COVER_PX_H : PAGE_H, !isLight);
          if (cancelled) return;
          const texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = 16;
          const material = materials.faces.get(key)!;
          material.map?.dispose();
          material.map = texture;
          material.color.set('#fff');
          material.needsUpdate = true;
          glRef.current?.initTexture(texture); // upload now, not in the middle of a turn
          printed.current.set(key, stamp);
          invalidate();
        } catch (error) {
          console.error(`Page ${key} could not be printed on the 3D book`, error);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [spreads, theme, isLight, materials, reprint]);

  useEffect(() => {
    (async () => {
      // Grey height map of fine straight grain: the stain is the material colour, the relief catches the light
      const wood = await noiseTexture(
        '<feTurbulence type="fractalNoise" baseFrequency="0.002 0.11" numOctaves="4" seed="11" stitchTiles="stitch"/><feColorMatrix values="1.5 0 0 0 -0.1  1.5 0 0 0 -0.1  1.5 0 0 0 -0.1  0 0 0 0 1"/>',
        2048, 2048, '#808080'
      );
      wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
      wood.repeat.set(2, 4);
      wood.anisotropy = 16;
      materials.desk.map = materials.desk.bumpMap = wood;
      materials.desk.needsUpdate = true;
      const grain = await noiseTexture(
        '<feTurbulence type="turbulence" baseFrequency="0.35" numOctaves="3" seed="4"/><feColorMatrix type="saturate" values="0"/>',
        512, 512, '#808080'
      );
      grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
      grain.repeat.set(2, 2.5);
      for (const m of [materials.leather, materials.faces.get('front')!, materials.faces.get('back')!]) {
        m.bumpMap = grain;
        m.needsUpdate = true;
      }
      invalidate();
    })();
  }, [materials]);

  useEffect(() => {
    materials.leather.color.set(isLight ? '#4A2C1D' : '#2C1C13');
    materials.edge.color.set(isLight ? '#D9CDB2' : '#4A3D2E');
    materials.desk.color.set(isLight ? '#1F1411' : '#150D0A');
    invalidate();
  }, [isLight, materials]);

  // When scrolling stops mid-turn, finish the turn the way the reader was going
  useEffect(() => {
    if (isGrabbing || Math.abs(bookProgress - Math.round(bookProgress)) <= REST_EPSILON) return;
    const timer = window.setTimeout(() => {
      const nearest = Math.round(bookProgress);
      const ahead = travel.current > 0 ? Math.ceil(bookProgress) : Math.floor(bookProgress);
      onJumpToSpread(Math.abs(bookProgress - nearest) < 0.05 ? nearest : ahead);
    }, 160);
    return () => window.clearTimeout(timer);
  }, [bookProgress, isGrabbing, onJumpToSpread]);

  // One drag holds one sheet
  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest(CONTROLS)) return;
    const startX = e.clientX;
    const start = progressRef.current;
    const rest = Math.round(start);
    let at = start;
    let lastX = startX;
    let speed = 0; // px per event, + = rightwards
    const move = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - startX) > 4) setIsGrabbing(true);
      speed = ev.clientX - lastX;
      lastX = ev.clientX;
      at = clamp(start - (ev.clientX - startX) / (window.innerWidth * 0.34), rest - 1, rest + 1);
      onDragProgress(at);
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      setIsGrabbing(false);
      if (lastX === startX) return;
      const delta = at - start;
      const flick = Math.abs(speed) > 6 ? -Math.sign(speed) : 0;
      if (flick > 0 || (!flick && delta > 0.13)) onJumpToSpread(Math.ceil(at));
      else if (flick < 0 || (!flick && delta < -0.13)) onJumpToSpread(Math.floor(at));
      else onJumpToSpread(rest);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const canvas = useMemo(
    () => (
      <Canvas
        flat
        shadows="variance"
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: FOV, near: 1, far: 80 }}
        onCreated={({ gl }) => {
          glRef.current = gl;
        }}
      >
        <Scene
          materials={materials}
          isLight={isLight}
          progressRef={progressRef}
          pageEls={pageEls}
          onSettle={setSettledSpread}
          onCoverClick={() => {
            const at = Math.round(progressRef.current);
            if (at < 0) onJumpToSpread(0);
            else if (at > TOTAL_LEAVES) onJumpToSpread(TOTAL_LEAVES);
          }}
        />
      </Canvas>
    ),
    [materials, isLight, onJumpToSpread]
  );

  // The real button under the pointer is invisible, so its hover state is drawn as a tint over the print
  const markControl = (e: React.MouseEvent<HTMLDivElement>) => {
    const mark = e.currentTarget.lastElementChild as HTMLElement;
    const control = e.type === 'pointermove' ? (e.target as HTMLElement).closest<HTMLElement>(CONTROLS) : null;
    mark.style.opacity = control ? '1' : '0';
    if (!control) return;
    let x = 0;
    let y = 0;
    for (let el: HTMLElement | null = control; el && el !== e.currentTarget; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft - (el === control ? 0 : el.scrollLeft);
      y += el.offsetTop - (el === control ? 0 : el.scrollTop);
    }
    Object.assign(mark.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${control.offsetWidth}px`,
      height: `${control.offsetHeight}px`,
    });
  };

  const page = (key: FaceKey, content: React.ReactNode, active: boolean) => (
    <div
      key={key}
      ref={(el) => {
        if (el) pageEls.current.set(key, el);
        else pageEls.current.delete(key);
      }}
      inert={!active}
      className="absolute left-0 top-0 origin-top-left"
      style={{ width: PAGE_W, height: PAGE_H, visibility: active ? 'visible' : 'hidden' }}
      onPointerMove={markControl}
      onClick={markControl} // a click may resize the button: hide the tint until the pointer moves again
      onPointerLeave={markControl}
    >
      {/* Invisible over its printed twin; shown only while the keyboard is on it, for the focus ring */}
      <div className="h-full w-full opacity-0 has-[:focus-visible]:opacity-100">{content}</div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 rounded-[3px] bg-[var(--accent-primary)]/15 opacity-0 ring-2 ring-[var(--accent-primary)] transition-opacity duration-150"
      />
    </div>
  );
  const cover = (side: 'front' | 'back') =>
    page(
      side,
      <div
        className="book-hardcover book-print flex flex-col items-center justify-between px-10 py-14 text-center text-[#E9CF94]"
        style={{ width: COVER_PX_W, height: COVER_PX_H, boxShadow: 'none', border: 0 }}
      >
        <CoverFace side={side} lang={lang} />
      </div>,
      false
    );

  return (
    <section
      aria-label={lang === 'vi' ? 'Cuốn sách Portfolio 3D tương tác' : 'Interactive 3D Portfolio Book'}
      className="relative z-10 hidden lg:block"
      style={{ height: '860vh' }}
    >
      <div
        className={`sticky top-0 h-screen w-full select-none overflow-hidden ${isGrabbing ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={startDrag}
      >
        {canvas}
        {/* The lamp does not reach the far corners of the desk */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_50%_52%,transparent_62%,rgb(8_4_2/0.6)_125%)]"
        />
        {cover('front')}
        {spreads.map((spread, i) => [
          i > 0 && page(leftFace(i), spread.left, settledSpread === i),
          page(rightFace(i), spread.right, settledSpread === i),
        ])}
        {cover('back')}
        <div className="absolute inset-x-0 bottom-4 flex justify-center px-6">
          <BookNav lang={lang} bookProgress={bookProgress} isGrabbing={isGrabbing} onJumpToSpread={onJumpToSpread} />
        </div>
      </div>
    </section>
  );
}
