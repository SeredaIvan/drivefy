import React from 'react';
import { AnimatedBlock } from './AnimatedBlock';

const steps = [
  {
    title: 'Оберіть авто',
    text: 'Знайдіть ідеальний варіант у своєму місті завдяки швидкій та зручній системі фільтрації.',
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
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    title: 'Забронюйте онлайн',
    text: 'Оберіть дати, оплатіть безпечно карткою — бронювання займає менше хвилини.',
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
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    title: 'Отримайте ключі',
    text: 'Покажіть QR-код бронювання у точці видачі та вирушайте в дорогу.',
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
        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
      </svg>
    ),
  },
];

export const HowItWorks = () => (
  <section className="py-20 bg-brand-light-gray" aria-labelledby="how-it-works-title">
    <div className="container mx-auto px-6 max-w-[1440px]">
      <AnimatedBlock className="text-center mb-16">
        <h2 id="how-it-works-title" className="text-[36px] font-bold text-brand-navy mb-4">
          Як це працює
        </h2>
        <div className="w-20 h-1.5 bg-brand-accent mx-auto rounded-full" />
      </AnimatedBlock>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {steps.map((step, i) => (
          <AnimatedBlock
            key={step.title}
            direction={i === 0 ? 'left' : i === 2 ? 'right' : 'up'}
            delay={i * 150}
          >
            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col gap-6 h-full group hover:border-brand-accent/30 transition-colors duration-300">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                  {step.icon}
                </div>
                <span
                  className="text-[64px] font-bold text-brand-accent/15 leading-none select-none"
                  aria-hidden
                >
                  {i + 1}
                </span>
              </div>
              <h3 className="text-[22px] font-bold text-brand-navy">{step.title}</h3>
              <p className="text-gray-500 leading-relaxed">{step.text}</p>
            </div>
          </AnimatedBlock>
        ))}
      </div>
    </div>
  </section>
);
