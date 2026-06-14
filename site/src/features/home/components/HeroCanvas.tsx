'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useState } from 'react';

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

const DESKTOP_QUERY = '(min-width: 1024px)';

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

  if (!isDesktop) return null;

  return (
    <div
      className="absolute inset-y-0 right-0 w-full lg:w-[55%] z-0 pointer-events-none"
      aria-hidden
    >
      <CarScene3D />
    </div>
  );
};
