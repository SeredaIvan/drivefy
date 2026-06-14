'use client';

import React, { useEffect, useState } from 'react';
import { useInView } from '../hooks/useInView';

const DURATION_MS = 1500;

const CountUp = ({ target, suffix, start }: { target: number; suffix: string; start: boolean }) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    let raf: number;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / DURATION_MS, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target]);

  const format = (n: number) => `${n.toLocaleString('uk-UA')}${suffix}`;

  // Breakpoint-based sizes (NOT vw — viewport units include the scrollbar gutter
  // and can transiently overflow <body> before layout settles). max-w-full keeps
  // the number bounded to its grid cell. An invisible placeholder reserves the
  // final width so the count-up animation can't reflow the layout while it runs.
  return (
    <span className="relative inline-block max-w-full font-bold text-brand-accent tabular-nums leading-none text-[28px] sm:text-[40px] md:text-[52px]">
      <span aria-hidden className="invisible">
        {format(target)}
      </span>
      <span className="absolute inset-0 flex items-center justify-center">{format(value)}</span>
    </span>
  );
};

interface StatsBarProps {
  carsCount: number;
  citiesCount: number;
  companiesCount: number;
  satisfiedPercent: number;
}

export const StatsBar = ({ carsCount, citiesCount, companiesCount, satisfiedPercent }: StatsBarProps) => {
  const { ref, inView } = useInView(0.4);

  const stats = [
    { value: carsCount, suffix: '', label: 'автомобілів у каталозі' },
    { value: citiesCount, suffix: '', label: 'міст України' },
    { value: companiesCount, suffix: '', label: 'компаній-партнерів' },
    { value: satisfiedPercent, suffix: '%', label: 'задоволених клієнтів' },
  ];

  return (
    <section ref={ref} className="py-16 bg-brand-navy overflow-x-hidden" aria-label="Статистика Drivefy">
      <div className="container mx-auto px-6 max-w-[1440px]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center text-center gap-2 min-w-0">
              <CountUp target={stat.value} suffix={stat.suffix} start={inView} />
              <span className="text-gray-300 text-[15px]">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
