'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, PMREMGenerator, Vector3 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CarModel } from './CarModel';
import { DoorDecals } from './DoorDecals';
import { IDLE_SPIN_SPEED, MODELS } from './types';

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
  }, [gl, scene]);

  return null;
};

const Showroom = () => {
  const group = useRef<Group>(null);
  const [dims, setDims] = useState<Vector3 | null>(null);

  useFrame((_, delta) => {
    if (!group.current) return;

    const scrollY = window.scrollY;
    const viewport = window.innerHeight || 1;
    const progress = Math.min(scrollY / viewport, 1);

    group.current.rotation.y +=
      delta * IDLE_SPIN_SPEED + (scrollY - (group.current.userData.lastScroll ?? scrollY)) * 0.004;
    group.current.userData.lastScroll = scrollY;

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

export const Scene = () => {
  const [envReady, setEnvReady] = useState(false);

  return (
    <>
      <SceneEnvironment onReady={() => setEnvReady(true)} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 6, 3]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -4]} intensity={0.4} color="#F59E0B" />
      {envReady && (
        <Suspense fallback={null}>
          <Showroom />
        </Suspense>
      )}
    </>
  );
};
