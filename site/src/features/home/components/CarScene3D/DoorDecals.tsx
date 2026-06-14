'use client';

import React, { useEffect, useMemo } from 'react';
import { CanvasTexture, DoubleSide, SRGBColorSpace, Vector3 } from 'three';
import { DECAL } from './types';

const useBrandDoorTextures = () => {
  const textures = useMemo(() => {
    const H = 256;
    const PAD = 10;
    const GAP = 22;
    const LOGO = H * 0.8;
    const FONT = `700 ${Math.round(H * 0.5)}px 'Geist', 'Segoe UI', sans-serif`;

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

export const DoorDecals = ({ dims }: { dims: Vector3 }) => {
  const { normal, mirror } = useBrandDoorTextures();

  const lengthAlongX = dims.x >= dims.z;
  const length = lengthAlongX ? dims.x : dims.z;
  const halfWidth = (lengthAlongX ? dims.z : dims.x) / 2;

  const w = length * DECAL.widthFactor;
  const h = 0.6749999999999999;
  const y = (dims.y * DECAL.yFactor) / 1.5;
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
