import React from 'react';
import { Button } from '@/components/ui/Button';
import { AnimatedBlock } from './AnimatedBlock';

export const PartnersCTA = () => (
  <section className="py-20 bg-brand-light-gray" aria-labelledby="partners-cta-title">
    <div className="container mx-auto px-6 max-w-[1440px]">
      <AnimatedBlock direction="zoom">
        <div className="bg-brand-navy rounded-[48px] p-12 md:p-20 flex flex-col items-center text-center gap-8 relative overflow-hidden">
          <div
            className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl -mr-32 -mt-32"
            aria-hidden
          />
          <div
            className="absolute bottom-0 left-0 w-64 h-64 bg-brand-accent-two/10 rounded-full blur-3xl -ml-32 -mb-32"
            aria-hidden
          />

          <h2
            id="partners-cta-title"
            className="text-3xl md:text-5xl font-bold text-white max-w-[700px] relative z-10"
          >
            Маєте власний автопарк?
          </h2>
          <p className="text-gray-300 text-lg md:text-xl max-w-[600px] relative z-10">
            Приєднуйтесь до Drivefy як партнер: CRM для керування авто й бронюваннями та стабільний
            потік клієнтів — реєстрація займає 5 хвилин.
          </p>
          <Button
            link="/register/owner"
            width="280px"
            height="64px"
            className="text-[20px] relative z-10"
          >
            Стати партнером
          </Button>
        </div>
      </AnimatedBlock>
    </div>
  </section>
);
