import React from 'react';
import { ICar } from '@common';
import { CarCard } from '@/components/CarCard';

interface CarListProps {
  cars: ICar[];
  isLoading: boolean;
  total: number;
  bottomBanner?: React.ReactNode;
}

export const CarList: React.FC<CarListProps> = ({ cars, isLoading, total, bottomBanner }) => {
  if (isLoading) {
    return (
      <div className="flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-[24px] h-[360px] animate-pulse border border-gray-100 shadow-sm"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!isLoading && cars.length === 0) {
    return (
      <div className="flex-1 w-full bg-white rounded-[24px] border border-gray-100 shadow-sm flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-10 h-10 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-brand-navy mb-2">Авто не знайдено</h3>
        <p className="text-gray-500 max-w-md">
          За вашими фільтрами не знайдено жодного автомобіля. Спробуйте змінити критерії пошуку.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-bold text-brand-navy">
          Знайдено авто: <span className="text-brand-accent">{total}</span>
        </h2>
      </div>

      <div className="flex flex-wrap gap-6 justify-center lg:justify-start">
        {cars.map((car, index) => (
          <CarCard key={car.id} car={car} priority={index < 4} />
        ))}
      </div>

      {bottomBanner && <div className="mt-4 w-full">{bottomBanner}</div>}
    </div>
  );
};
