import React from 'react';
import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button';
import { H1 } from '@/components/ui/H1';

export const metadata: Metadata = {
  title: 'Про нас — Drivefy | Сервіс оренди авто по всій Україні',
  description:
    'Drivefy — українська платформа оренди авто, що з’єднує водіїв із перевіреними партнерами у 25+ містах. Дізнайтесь про нашу місію, цінності та команду.',
  keywords: [
    'про Drivefy',
    'оренда авто Україна',
    'прокат автомобілів',
    'компанія оренди авто',
    'про компанію Drivefy',
  ],
  openGraph: {
    title: 'Про нас — Drivefy',
    description:
      'Українська платформа оренди авто, що з’єднує водіїв із перевіреними партнерами по всій країні.',
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Drivefy',
  },
  alternates: {
    canonical: '/about',
  },
};

/**
 * Placeholder slot for a future image. Renders a clean labelled box so the page
 * looks intentional before real photos are added. To use a real image, replace
 * the whole block with:
 *   <Image src="/about/<file>.webp" alt="..." fill className="object-cover" />
 * (wrapped in a relative container) and add the file to `site/public/about/`.
 */
const ImagePlaceholder = ({
  label,
  hint,
  className = '',
}: {
  label: string;
  hint: string;
  className?: string;
}) => (
  <div
    className={`relative w-full overflow-hidden rounded-[32px] border-2 border-dashed border-brand-accent/30 bg-brand-light-gray flex flex-col items-center justify-center text-center gap-2 p-6 ${className}`}
    aria-hidden
  >
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-brand-accent/60"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
    <span className="text-sm font-bold text-brand-navy">{label}</span>
    <span className="text-xs text-gray-400">{hint}</span>
  </div>
);

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Hero */}
      <section className="relative w-full py-20 md:py-32 bg-brand-navy-dark overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/10 rounded-full blur-3xl -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-brand-accent-two/10 rounded-full blur-3xl -ml-36 -mb-36" />

        <div className="container mx-auto px-6 relative z-10 max-w-[1440px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-6 max-w-[640px]">
              <H1 white>
                Ми робимо оренду авто <span className="text-brand-accent">простою</span>
              </H1>
              <p className="text-[18px] md:text-[22px] text-gray-300 leading-relaxed">
                Drivefy — це українська платформа, що з’єднує водіїв із перевіреними партнерами з
                прокату автомобілів. Ми прибираємо паперову тяганину, черги та приховані платежі,
                щоб ви могли забронювати авто онлайн за хвилину та отримати його у зручній точці
                видачі.
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-4">
                <Button
                  link="/rent"
                  width="220px"
                  height="56px"
                  className="text-[17px] shadow-lg shadow-brand-accent/20"
                >
                  Обрати авто
                </Button>
                <Button
                  link="/partners/owners"
                  width="220px"
                  height="56px"
                  className="text-[17px] border-2 border-white/20 text-white bg-transparent hover:bg-white/10"
                >
                  Стати партнером
                </Button>
              </div>
            </div>

            {/* IMAGE 1 — hero */}
            <ImagePlaceholder
              label="Головне фото (hero)"
              hint="/about/hero.webp · ~1200×900px · авто/команда/офіс"
              className="aspect-[4/3] lg:aspect-[3/2]"
            />
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6 max-w-[1440px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* IMAGE 2 — story */}
            <ImagePlaceholder
              label="Фото «Наша історія»"
              hint="/about/story.webp · ~900×700px · процес роботи / місто"
              className="aspect-[4/3] order-last lg:order-first"
            />

            <div className="flex flex-col gap-5">
              <span className="text-brand-accent font-bold uppercase tracking-widest text-sm">
                Наша історія
              </span>
              <h2 className="text-[32px] md:text-[40px] font-bold text-brand-navy leading-tight">
                Створено водіями для водіїв
              </h2>
              <p className="text-gray-500 text-[17px] leading-relaxed">
                Drivefy народився з простої проблеми: орендувати авто в Україні досі надто складно.
                Десятки дзвінків, незрозумілі ціни, паперові договори та невпевненість у стані
                автомобіля. Ми вирішили це змінити.
              </p>
              <p className="text-gray-500 text-[17px] leading-relaxed">
                Сьогодні наша платформа об’єднує сотні перевірених автомобілів від надійних
                партнерів у понад 25 містах України. Кожне авто має дійсну страховку та проходить
                регулярне технічне обслуговування, а прозорі ціни фіксуються в момент бронювання —
                без сюрпризів при отриманні.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-brand-light-gray">
        <div className="container mx-auto px-6 max-w-[1440px]">
          <div className="text-center mb-16">
            <h2 className="text-[36px] font-bold text-brand-navy mb-4">Наші цінності</h2>
            <div className="w-20 h-1.5 bg-brand-accent mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-5">
              <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent">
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
              </div>
              <h3 className="text-[20px] font-bold text-brand-navy">Прозорість</h3>
              <p className="text-gray-500 text-[15px] leading-relaxed">
                Чесні ціни без прихованих платежів. Ви точно знаєте, за що платите, ще до
                бронювання.
              </p>
            </div>

            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-5">
              <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent">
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
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h3 className="text-[20px] font-bold text-brand-navy">Швидкість</h3>
              <p className="text-gray-500 text-[15px] leading-relaxed">
                Бронювання займає менше хвилини. Жодних дзвінків і черг — усе онлайн.
              </p>
            </div>

            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-5">
              <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent">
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
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h3 className="text-[20px] font-bold text-brand-navy">Надійність</h3>
              <p className="text-gray-500 text-[15px] leading-relaxed">
                Перевірені партнери, застраховані авто та безпечні онлайн-платежі через Stripe.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6 max-w-[1440px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-5">
              <span className="text-brand-accent font-bold uppercase tracking-widest text-sm">
                Команда
              </span>
              <h2 className="text-[32px] md:text-[40px] font-bold text-brand-navy leading-tight">
                Люди, які стоять за Drivefy
              </h2>
              <p className="text-gray-500 text-[17px] leading-relaxed">
                За кожним бронюванням стоїть невелика, але віддана команда інженерів, дизайнерів і
                спеціалістів з підтримки. Ми любимо автомобілі так само, як і технології, і щодня
                працюємо над тим, щоб оренда авто в Україні була ще зручнішою.
              </p>
              <p className="text-gray-500 text-[17px] leading-relaxed">
                Маєте питання чи пропозицію? Ми завжди на зв’язку та відкриті до співпраці з новими
                партнерами по всій країні.
              </p>
            </div>

            {/* IMAGE 3 — team */}
            <ImagePlaceholder
              label="Фото команди"
              hint="/about/team.webp · ~900×700px · команда / офіс"
              className="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6 max-w-[1440px]">
          <div className="bg-brand-navy rounded-[48px] p-12 md:p-20 flex flex-col items-center text-center gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl -ml-32 -mb-32" />

            <h2 className="text-3xl md:text-5xl font-bold text-white max-w-[700px]">
              Готові вирушити в дорогу?
            </h2>
            <p className="text-gray-300 text-lg md:text-xl max-w-[600px]">
              Знайдіть ідеальне авто у своєму місті та забронюйте його онлайн вже за хвилину.
            </p>
            <Button link="/rent" width="280px" height="64px" className="text-[20px]">
              Обрати авто
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
