'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  Box3,
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PMREMGenerator,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type ModelEntry = { url: string; body: string };

const MODELS: ModelEntry[] = [
  { url: '/models/lancer.glb', body: '#f8fafc' },
];

const TARGET_LENGTH = 9;
const IDLE_SPIN_SPEED = 0.35; // rad/s — constant rotation around the Y axis

const SceneEnvironment = ({ onReady }: { onReady: () => void }) => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envMap;
    onReady();
    return () => {
      scene.environment = null;
      envMap.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
};

type PaintRule = {
  match: RegExp;
  color: string;
  metalness: number;
  roughness: number;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
};

const buildPaintRules = (bodyColor: string): PaintRule[] => [
  {
    match: /light_back|far_zad|brakelight|brake.?light|carpaint_02|taillight/i,
    color: '#b91c1c',
    metalness: 0.3,
    roughness: 0.3,
    emissive: '#7f1010',
    emissiveIntensity: 0.45,
  },
  { match: /window|glass|reflector|wind[fr]/i, color: '#1a2433', metalness: 0.9, roughness: 0.05, opacity: 0.4 },
  { match: /4ern_obod|(^|[^a-z])tyre|(^|[^a-z])tire|шина/i, color: '#0F1115', metalness: 0, roughness: 0.95 },
  { match: /chrome_obod|disc|diskz|wheel|\brim\b/i, color: '#15171a', metalness: 0.85, roughness: 0.3 },
  { match: /chrom|mirror/i, color: '#e5e7eb', metalness: 1, roughness: 0.1 },
  { match: /interior|seat|driver|leather/i, color: '#374151', metalness: 0.1, roughness: 0.85 },
  { match: /carpaint|body\s?paint|hoodtrunk|doorline|^door$/i, color: bodyColor, metalness: 0.85, roughness: 0.25 },
  { match: /^black|bottom|engine/i, color: '#1F2937', metalness: 0.5, roughness: 0.6 },
  { match: /license|badging/i, color: '#e5e7eb', metalness: 0.7, roughness: 0.3 },
];

const DEFAULT_PAINT: Omit<PaintRule, 'match'> = { color: '#9ca3af', metalness: 0.8, roughness: 0.35 };

const contextName = (obj: Object3D): string => {
  const parts: string[] = [];
  let cur: Object3D | null = obj;
  for (let i = 0; cur && i < 3; i++) {
    if (cur.name) parts.push(cur.name);
    cur = cur.parent;
  }
  return parts.join(' ');
};

// ── Door branding ───────────────────────────────────────────────────────────
// Tune these if the logo sits in the wrong spot on the model. They are all
// relative to the car's measured size, so they hold across body scales.
const DECAL = {
  widthFactor: 0.4, // decal width as a share of the car's LENGTH
  yFactor: 0.5, // vertical centre as a share of the car's height
  lengthOffsetFactorRight:-0.035,
  lengthOffsetFactorLeft: -0.03,
  push: -0.3, // how far to lift the plane off the body surface
  logoUrl: '/logo_accent.svg',
  textColor: '#111827', // brand navy-dark
};

/**
 * Builds two CanvasTextures (logo + "Drivefy" wordmark): a normal one for the
 * door whose front face is visible, and a horizontally-flipped one for the
 * opposite door (seen from its back face), so the text reads correctly on both
 * sides. The SVG logo loads async and re-paints both canvases when ready.
 */
const useBrandDoorTextures = () => {
  const textures = useMemo(() => {
    const H = 256; // texture height in px
    const PAD = 10; // padding around the content
    const GAP = 22; // gap between logo and wordmark
    const LOGO = H * 0.8; // logo box side
    const FONT = `700 ${Math.round(H * 0.5)}px 'Geist', 'Segoe UI', sans-serif`;

    // Measure the wordmark so the canvas hugs the content — no empty space and
    // nothing gets clipped. The plane below uses this exact aspect ratio.
    const meas = document.createElement('canvas').getContext('2d')!;
    meas.font = FONT;
    const textW = meas.measureText('Drivefy').width;
    const W = Math.ceil(PAD + LOGO + GAP + textW + PAD);

    const make = () => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d')!;
      const tex = new CanvasTexture(canvas);
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = 8;
      return { canvas, ctx, tex };
    };

    const normal = make();
    const mirror = make();

    const paint = (t: ReturnType<typeof make>, flip: boolean, logo?: HTMLImageElement) => {
      const { ctx, tex } = t;
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      if (flip) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }

      if (logo) ctx.drawImage(logo, PAD, (H - LOGO) / 2, LOGO, LOGO);

      ctx.fillStyle = DECAL.textColor;
      ctx.font = FONT;
      ctx.textBaseline = 'middle';
      ctx.fillText('Drivefy', PAD + LOGO + GAP, H / 2 + H * 0.02);

      ctx.restore();
      tex.needsUpdate = true;
    };

    paint(normal, false);
    paint(mirror, true);

    const img = new Image();
    img.onload = () => {
      paint(normal, false, img);
      paint(mirror, true, img);
    };
    img.src = DECAL.logoUrl;

    return { normal: normal.tex, mirror: mirror.tex, aspect: W / H };
  }, []);

  useEffect(
    () => () => {
      textures.normal.dispose();
      textures.mirror.dispose();
    },
    [textures],
  );

  return textures;
};

const DoorDecals = ({ dims }: { dims: Vector3 }) => {
  const { normal, mirror, aspect } = useBrandDoorTextures();

  const lengthAlongX = dims.x >= dims.z;
  const length = lengthAlongX ? dims.x : dims.z;
  const halfWidth = (lengthAlongX ? dims.z : dims.x) / 2;

  const w = length * DECAL.widthFactor;
  const h = 0.6749999999999999;
  const y = dims.y * DECAL.yFactor/1.5;
  const out = halfWidth + DECAL.push;

  const offRight = length * DECAL.lengthOffsetFactorRight + 0.25;
  const offLeft = length * DECAL.lengthOffsetFactorLeft + 0.25;

  const rotation: [number, number, number] = lengthAlongX ? [0, 0, 0] : [0, Math.PI / 2, 0];

  const rightPos: [number, number, number] = lengthAlongX ? [offRight, y, out] : [out, y, offRight];
  const leftPos: [number, number, number] = lengthAlongX ? [offLeft, y, -out] : [-out, y, offLeft];

  const material = (map: CanvasTexture) => (
    <meshStandardMaterial
      map={map}
      transparent
      side={DoubleSide}
      depthWrite={false}
      polygonOffset
      polygonOffsetFactor={-4}
      roughness={0.55}
      metalness={0}
    />
  );

  return (
    <group>
      <mesh position={rightPos} rotation={rotation}>
        <planeGeometry args={[w, h]} />
        {material(normal)}
      </mesh>
      <mesh position={leftPos} rotation={rotation}>
        <planeGeometry args={[w, h]} />
        {material(mirror)}
      </mesh>
    </group>
  );
};

const CarModel = ({
  url,
  body,
  onMeasure,
}: {
  url: string;
  body: string;
  onMeasure?: (dims: Vector3) => void;
}) => {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const rules = buildPaintRules(body);
    const cache = new Map<string, MeshStandardMaterial>();

    const buildMaterial = (context: string, matName: string) => {
      const haystack = `${context} ${matName}`;
      const rule = rules.find((r) => r.match.test(haystack)) ?? DEFAULT_PAINT;
      const key = `${rule.color}|${rule.metalness}|${rule.roughness}|${rule.opacity ?? 1}|${rule.emissive ?? ''}`;

      let material = cache.get(key);
      if (!material) {
        material = new MeshStandardMaterial({
          color: rule.color,
          metalness: rule.metalness,
          roughness: rule.roughness,
          envMapIntensity: 1.2,
        });
        if (rule.opacity !== undefined) {
          material.transparent = true;
          material.opacity = rule.opacity;
        }
        if (rule.emissive) {
          material.emissive.set(rule.emissive);
          material.emissiveIntensity = rule.emissiveIntensity ?? 0.4;
        }
        cache.set(key, material);
      }
      return material;
    };

    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if (!(obj as Mesh).isMesh) return;
      const mesh = obj as Mesh;
      mesh.castShadow = true;
      const ctx = contextName(mesh);
      const repaint = (m: { name?: string }) => buildMaterial(ctx, m?.name ?? '');
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(repaint) : repaint(mesh.material);
    });

    const box = new Box3().setFromObject(clone);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = TARGET_LENGTH / maxDim;

    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

    const dims = new Vector3(size.x * scale, size.y * scale, size.z * scale);
    return { object: clone, dims };
  }, [scene, body]);

  useEffect(() => {
    onMeasure?.(normalized.dims);
  }, [normalized, onMeasure]);

  return <primitive object={normalized.object} />;
};

const Showroom = () => {
  const group = useRef<Group>(null);
  const [dims, setDims] = useState<Vector3 | null>(null);

  useFrame((_, delta) => {
    if (!group.current) return;

    const scrollY = window.scrollY;
    const viewport = window.innerHeight || 1;
    const progress = Math.min(scrollY / viewport, 1);

    // constant spin around the Y axis + extra kick from scrolling
    group.current.rotation.y +=
      delta * IDLE_SPIN_SPEED + (scrollY - (group.current.userData.lastScroll ?? scrollY)) * 0.004;
    group.current.userData.lastScroll = scrollY;

    // hide on scroll: sink down + shrink, tucking away beneath the section below
    const eased = progress * progress * progress;
    group.current.position.y = -0.6 - eased * 7;
    group.current.scale.setScalar(Math.max(1 - eased * 0.85, 0.01));
  });

  const entry = MODELS[0];

  return (
    <group ref={group} position={[0, -0.6, 0]}>
      <CarModel url={entry.url} body={entry.body} onMeasure={setDims} />
      {dims && <DoorDecals dims={dims} />}
    </group>
  );
};

MODELS.forEach((m) => useGLTF.preload(m.url));

const Scene = () => {
  const [envReady, setEnvReady] = useState(false);

  return (
    <>
      <SceneEnvironment onReady={() => setEnvReady(true)} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 6, 3]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 3, -4]} intensity={0.4} color="#F59E0B" />
      {envReady && (
        <Suspense fallback={null}>
          <Showroom />
        </Suspense>
      )}
    </>
  );
};

export default function CarScene3D() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [9, 4, 9], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: 'none' }}
    >
      <Scene />
    </Canvas>
  );
}
