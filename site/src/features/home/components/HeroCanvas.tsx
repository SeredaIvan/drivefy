'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useState } from 'react';

/**
 * Client-side lazy wrapper for the heavy three.js scene. The bundle (three +
 * @react-three/fiber) is split into its own chunk and only fetched after
 * hydration — the hero text/CTA render instantly from SSR HTML.
 *
 * On phones the 3D scene is skipped entirely: the three.js chunk is never
 * fetched and never executed, which is the dominant cost on low-end mobile
 * (huge TBT / main-thread time in Lighthouse).
 */
const CarScene3D = dynamic(() => import('./CarScene3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <Image
        src="/car-icon.png"
        alt=""
        aria-hidden
        width={280}
        height={160}
        className="opacity-20 animate-pulse"
      />
    </div>
  ),
});

const DESKTOP_QUERY = '(min-width: 1024px)'; // matches Tailwind's `lg` breakpoint

/**
 * Returns true only on desktop-sized viewports. Starts `false` so the server
 * markup and the first client paint agree (no hydration mismatch); flips to
 * `true` after mount if the viewport is wide enough.
 */
const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  return isDesktop;
};

export const HeroCanvas = () => {
  const isDesktop = useIsDesktop();

  // Phones: render nothing — the three.js chunk is never imported.
  if (!isDesktop) return null;

  return (
    <div className="absolute inset-y-0 right-0 w-full lg:w-[55%] z-0 pointer-events-none" aria-hidden>
      <CarScene3D />
    </div>
  );
};
