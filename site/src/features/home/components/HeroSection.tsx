import React from 'react';
import { Button } from '@/components/ui/Button';
import { H1 } from '@/components/ui/H1';
import { HeroCanvas } from './HeroCanvas';

export const HeroSection = () => (
  <section className="relative w-full bg-brand-navy-dark overflow-hidden">
    <div
      className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/10 rounded-full blur-3xl -mr-48 -mt-48"
      aria-hidden
    />
    <div
      className="absolute bottom-0 left-0 w-72 h-72 bg-brand-accent-two/10 rounded-full blur-3xl -ml-36 -mb-36"
      aria-hidden
    />

    <HeroCanvas />
      <div className="container mx-auto px-6 max-w-[1440px] relative z-10 pb-24 pt-12 md:py-36">
          <div className="max-w-[640px] flex flex-col gap-6">
              <H1 white>
                  Оренда авто по всій Україні з <span className="text-brand-accent">Drivefy</span>
              </H1>
              <p className="text-[18px] md:text-[22px] text-white! md:text-gray-300! leading-relaxed">
                  Сотні перевірених автомобілів від надійних партнерів. Бронюйте онлайн за хвилину —
                  отримуйте авто в зручній точці видачі.
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-10 mb-10">
                  <Button
                      link="/rent"
                      width="240px"
                      height="60px"
                      className="text-[18px] shadow-lg shadow-brand-accent/20"
                  >
                      Обрати авто
                  </Button>
                  <Button
                      link="/partners/owners"
                      width="240px"
                      height="60px"
                      className="text-[18px] border-2 border-white/20 text-white bg-transparent hover:bg-white/10"
                  >
                      Стати партнером
                  </Button>
              </div>
          </div>
      </div>
  </section>
);
