'use client';

import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { buildPaintRules, contextName, DEFAULT_PAINT, TARGET_LENGTH } from './types';

export const CarModel = ({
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
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(repaint)
        : repaint(mesh.material);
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
