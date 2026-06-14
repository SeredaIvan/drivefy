import { Object3D } from 'three';

export type ModelEntry = { url: string; body: string };

export const MODELS: ModelEntry[] = [{ url: '/models/lancer.glb', body: '#f8fafc' }];

export const TARGET_LENGTH = 9;
export const IDLE_SPIN_SPEED = 0.35;

export type PaintRule = {
  match: RegExp;
  color: string;
  metalness: number;
  roughness: number;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
};

export const buildPaintRules = (bodyColor: string): PaintRule[] => [
  {
    match: /light_back|far_zad|brakelight|brake.?light|carpaint_02|taillight/i,
    color: '#b91c1c',
    metalness: 0.3,
    roughness: 0.3,
    emissive: '#7f1010',
    emissiveIntensity: 0.45,
  },
  {
    match: /window|glass|reflector|wind[fr]/i,
    color: '#1a2433',
    metalness: 0.9,
    roughness: 0.05,
    opacity: 0.4,
  },
  {
    match: /4ern_obod|(^|[^a-z])tyre|(^|[^a-z])tire|шина/i,
    color: '#0F1115',
    metalness: 0,
    roughness: 0.95,
  },
  {
    match: /chrome_obod|disc|diskz|wheel|\brim\b/i,
    color: '#15171a',
    metalness: 0.85,
    roughness: 0.3,
  },
  { match: /chrom|mirror/i, color: '#e5e7eb', metalness: 1, roughness: 0.1 },
  { match: /interior|seat|driver|leather/i, color: '#374151', metalness: 0.1, roughness: 0.85 },
  {
    match: /carpaint|body\s?paint|hoodtrunk|doorline|^door$/i,
    color: bodyColor,
    metalness: 0.85,
    roughness: 0.25,
  },
  { match: /^black|bottom|engine/i, color: '#1F2937', metalness: 0.5, roughness: 0.6 },
  { match: /license|badging/i, color: '#e5e7eb', metalness: 0.7, roughness: 0.3 },
];

export const DEFAULT_PAINT: Omit<PaintRule, 'match'> = {
  color: '#9ca3af',
  metalness: 0.8,
  roughness: 0.35,
};

export const contextName = (obj: Object3D): string => {
  const parts: string[] = [];
  let cur: Object3D | null = obj;
  for (let i = 0; cur && i < 3; i++) {
    if (cur.name) parts.push(cur.name);
    cur = cur.parent;
  }
  return parts.join(' ');
};

export const DECAL = {
  widthFactor: 0.4,
  yFactor: 0.5,
  lengthOffsetFactorRight: -0.035,
  lengthOffsetFactorLeft: -0.03,
  push: -0.3,
  logoUrl: '/logo_accent.svg',
  textColor: '#111827',
};
