'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const CarScene3D = dynamic(() => import('./CarScene3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent" />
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

  if (isDesktop) {

    return (
        <div
            className="absolute inset-y-0 right-0 w-full lg:w-[55%] z-0 pointer-events-none"
            aria-hidden
        >
          <CarScene3D />

        </div>
    );
  }

  return (
      <div
          className="absolute inset-y-0 left-0 w-[190%] -translate-x-[35%] -translate-y-[-15%] z-0 pointer-events-none"
          aria-hidden
      >
        <Image
            src="/hero.webp"
            alt=""
            aria-hidden
            fill
            loading="lazy"
            sizes="190vw"
            className="object-contain object-center opacity-30"
        />
      </div>
  );
};
