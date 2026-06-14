import React from 'react';
import { AnimatedBlock } from './AnimatedBlock';

const benefits = [
  {
    title: 'Перевірені авто',
    text: 'Кожен автомобіль має дійсну страховку та проходить регулярне технічне обслуговування.',
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Великий вибір',
    text: 'Від компактних міських авто до преміум-класу — у партнерів знайдеться авто під будь-яку задачу.',
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <rect x="1" y="3" width="15" height="13" rx="2" />
        <path d="M16 8h4l3 3v5h-7V8z" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Чесні ціни',
    text: 'Вартість оренди фіксується при бронюванні — жодних прихованих платежів при отриманні.',
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    title: 'Онлайн-оплата',
    text: 'Безпечні платежі через Stripe: оплачуйте карткою та керуйте бронюваннями в особистому кабінеті.',
    icon: (
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
  },
];

export const WhyDrivefy = () => (
  <section className="py-20" aria-labelledby="why-drivefy-title">
    <div className="container mx-auto px-6 max-w-[1440px]">
      <AnimatedBlock className="text-center mb-16">
        <h2 id="why-drivefy-title" className="text-[36px] font-bold text-brand-navy mb-4">
          Чому Drivefy
        </h2>
        <div className="w-20 h-1.5 bg-brand-accent mx-auto rounded-full" />
      </AnimatedBlock>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
        {benefits.map((benefit, i) => (
          <AnimatedBlock key={benefit.title} direction="zoom" delay={i * 120}>
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-5 h-full group hover:border-brand-accent/30 hover:shadow-md transition-all duration-300">
              <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                {benefit.icon}
              </div>
              <h3 className="text-[20px] font-bold text-brand-navy">{benefit.title}</h3>
              <p className="text-gray-500 text-[15px] leading-relaxed">{benefit.text}</p>
            </div>
          </AnimatedBlock>
        ))}
      </div>
    </div>
  </section>
);
