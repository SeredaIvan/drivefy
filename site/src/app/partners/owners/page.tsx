import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { H1 } from '@/components/ui/H1';

export default function PartnersOwnersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative w-full py-20 md:py-32 bg-brand-navy-dark overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-accent to-transparent" />
        </div>

        <div className="container mx-auto px-6 relative z-10 max-w-[1440px]">
          <div className="max-w-[800px] flex flex-col gap-6">
            <H1 white>
              Розвивайте свій бізнес з <span className="text-brand-accent">Drivefy</span>
            </H1>
            <p className="text-[18px] md:text-[22px] text-gray-300 leading-relaxed">
              Приєднуйтесь до найбільшої мережі прокату авто в Україні. Ми надаємо платформу,
              інструменти управління та потік клієнтів для вашого автопарку.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-4">
              <Button
                link="/register/owner"
                width="240px"
                height="60px"
                className="text-[18px] shadow-lg shadow-brand-accent/20"
              >
                Стати партнером
              </Button>
              <Button
                width="240px"
                height="60px"
                className="text-[18px] border-2 border-white/20 text-white bg-transparent hover:bg-white/10"
                link="#advantages"
              >
                Дізнатися більше
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section id="advantages" className="py-24 bg-brand-light-gray">
        <div className="container mx-auto px-6 max-w-[1440px]">
          <div className="text-center mb-16">
            <h2 className="text-[36px] font-bold text-brand-navy mb-4">Наші переваги</h2>
            <div className="w-20 h-1.5 bg-brand-accent mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-6 group hover:border-brand-accent/30 transition-all duration-300">
              <div className="w-20 h-20 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h3 className="text-[22px] font-bold text-brand-navy">Потік клієнтів</h3>
              <p className="text-gray-500">
                Ми забезпечуємо стабільний потік замовлень через нашу платформу та мобільний
                додаток.
              </p>
            </div>

            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-6 group hover:border-brand-accent/30 transition-all duration-300">
              <div className="w-20 h-20 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </div>
              <h3 className="text-[22px] font-bold text-brand-navy">CRM-система</h3>
              <p className="text-gray-500">
                Керуйте своїм автопарком, замовленнями та клієнтами в єдиній зручній панелі
                управління.
              </p>
            </div>

            <div className="bg-white p-10 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-6 group hover:border-brand-accent/30 transition-all duration-300">
              <div className="w-20 h-20 bg-brand-accent/10 rounded-2xl flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <h3 className="text-[22px] font-bold text-brand-navy">Страхування та безпека</h3>
              <p className="text-gray-500">
                Допомога в оформленні страхування та перевірка клієнтів за допомогою власних
                алгоритмів скорингу.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6 max-w-[1440px]">
          <div className="bg-brand-navy rounded-[48px] p-12 md:p-20 flex flex-col items-center text-center gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl -ml-32 -mb-32" />

            <h2 className="text-3xl md:text-5xl font-bold text-white max-w-[700px]">
              Готові вивести свій бізнес на новий рівень?
            </h2>
            <p className="text-gray-300 text-lg md:text-xl max-w-[600px]">
              Реєстрація займає менше 5 хвилин. Створіть профіль своєї компанії та почніть приймати
              замовлення вже сьогодні.
            </p>
            <Button link="/register/owner" width="280px" height="64px" className="text-[20px]">
              Приєднатися зараз
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
