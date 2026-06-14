import React from 'react';
import { getPopularCars } from '@/services/server/cars';
import { CarCard } from '@/components/CarCard';
import { Button } from '@/components/ui/Button';
import { AnimatedBlock } from './AnimatedBlock';

/**
 * Async Server Component: cars are fetched on the server (cached 10 min via
 * revalidate) and arrive as ready HTML — no client-side spinner on first paint.
 * Rendered inside <Suspense> so it streams in after the hero.
 */
export const PopularCars = async () => {
  const cars = await getPopularCars(6);

  if (!cars.length) return null;

  return (
    <section className="py-20" aria-labelledby="popular-cars-title">
      <div className="container mx-auto px-6 max-w-[1440px] flex flex-col items-center gap-12">
        <AnimatedBlock className="text-center">
          <h2 id="popular-cars-title" className="text-[36px] font-bold text-brand-navy mb-4">
            Популярні автомобілі
          </h2>
          <div className="w-20 h-1.5 bg-brand-accent mx-auto rounded-full" />
        </AnimatedBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 justify-items-center">
          {cars.map((car, i) => (
            <AnimatedBlock key={car.id} delay={(i % 3) * 120}>
              <CarCard car={car} priority={i < 3} />
            </AnimatedBlock>
          ))}
        </div>

        <AnimatedBlock delay={200}>
          <Button link="/rent" width="260px" height="56px" className="text-[17px]">
            Дивитися всі авто
          </Button>
        </AnimatedBlock>
      </div>
    </section>
  );
};

export const PopularCarsSkeleton = () => (
  <section className="py-20" aria-hidden>
    <div className="container mx-auto px-6 max-w-[1440px] flex flex-col items-center gap-12">
      <div className="h-10 w-80 bg-gray-200 rounded-lg animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 justify-items-center">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="w-[366px] h-[481px] bg-white rounded-[16px] border border-gray-100 overflow-hidden">
            <div className="w-full h-[234px] bg-gray-200 animate-pulse" />
            <div className="p-5 flex flex-col gap-3">
              <div className="h-6 w-2/3 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-1/2 bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
