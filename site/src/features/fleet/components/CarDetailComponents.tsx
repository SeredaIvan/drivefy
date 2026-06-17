'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ICar, CarStatus } from '@common';
import { Button } from '@/components/ui/Button';
import { Tag } from 'antd';
import { getFullImageUrl } from '@/common/utils/image.utils';
import {
  CalendarOutlined,
  DashboardOutlined,
  ThunderboltOutlined,
  SettingOutlined,
  CompassOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import dynamic from 'next/dynamic';
import { ContactButton } from '@/components/ui/ContactButton';
import { H1 } from '@/components/ui/H1';

// Dynamic Leaflet Map Component (Client-side only)
const CarMap = dynamic(() => import('./CarMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-gray-50 flex items-center justify-center text-gray-400 italic">
      Завантаження карти...
    </div>
  ),
});

interface CarHeroProps {
  car: ICar;
}

export const CarHero: React.FC<CarHeroProps> = ({ car }) => {
  const scrollToBooking = () => {
    const element = document.getElementById('booking-card-desktop');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      const mobileBtn = document.getElementById('mobile-book-trigger');
      mobileBtn?.click();
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-6 md:p-10 shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-10">
      {/* Left: Image */}
      <div className="relative aspect-[4/3] w-full bg-gray-50 rounded-[24px] overflow-hidden">
        <Image
          src={getFullImageUrl(car.imageUrl || car.images?.[0] || '')}
          alt={`${car.carBrand?.name} ${car.carModel?.name}`}
          fill
          priority
          unoptimized={true}
          className="object-cover"
        />
      </div>

      {/* Right: Info */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {car.type?.name}
            </span>
            {car.status === CarStatus.AVAILABLE ? (
              <Tag color="green">ДОСТУПНО</Tag>
            ) : (
              <Tag color="orange">{car.status.toUpperCase()}</Tag>
            )}
          </div>
          <H1 className="text-[32px] md:text-[44px]">
            {car.carBrand?.name} {car.carModel?.name}
          </H1>
          <p className="text-gray-400 text-lg">Рік випуску: {car.year}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-2xl flex flex-col gap-1">
            <span className="text-gray-400 text-xs flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <Image src="/engine-motor.png" alt="engine" width={20} height={20} /> Двигун
            </span>
            <span className="font-bold text-brand-navy">{car.engineCapacity} л</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl flex flex-col gap-1">
            <span className="text-gray-400 text-xs flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <Image src="/dispenser.png" alt="fuel" width={20} height={20} /> Паливо
            </span>
            <span className="font-bold text-brand-navy">{car.fuelType?.name}</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl flex flex-col gap-1">
            <span className="text-gray-400 text-xs flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <Image src="/corobka.png" alt="transmission" width={20} height={20} /> Трансмісія
            </span>
            <span className="font-bold text-brand-navy">{car.transmissionType?.name}</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl flex flex-col gap-1">
            <span className="text-gray-400 text-xs flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <DashboardOutlined /> Пробіг
            </span>
            <span className="font-bold text-brand-navy">{car.mileage?.toLocaleString()} км</span>
          </div>
        </div>

        <div className="mt-auto pt-8 border-t border-gray-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-gray-400 text-sm">Ціна оренди</span>
            <div className="flex items-baseline gap-1">
              <span className="text-[32px] font-bold text-brand-navy">
                ${parseFloat(car.dailyPrice).toFixed(0)}
              </span>
              <span className="text-gray-400">/день</span>
            </div>
          </div>
          <Button
            width="200px"
            height="64px"
            className="text-[20px] font-bold"
            onClick={scrollToBooking}
          >
            Орендувати
          </Button>
        </div>
      </div>
    </div>
  );
};

export const CarSpecs: React.FC<{ car: ICar }> = ({ car }) => {
  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-6">
      <h3 className="text-[24px] font-bold text-brand-navy flex items-center gap-2">
        <InfoCircleOutlined className="text-brand-accent" /> Характеристики
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12">
        {[
          { label: 'Марка', value: car.carBrand?.name },
          { label: 'Модель', value: car.carModel?.name },
          { label: 'Рік випуску', value: car.year },
          { label: 'Тип кузова', value: car.type?.name },
          { label: "Об'єм двигуна", value: `${car.engineCapacity} л` },
          { label: 'Тип палива', value: car.fuelType?.name },
          { label: 'Коробка передач', value: car.transmissionType?.name },
          { label: 'Державний номер', value: car.licensePlate },
          { label: 'Кількість оренд', value: car.ordersCount },
          { label: 'Перегляди', value: car.viewsCount },
        ].map((spec, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0"
          >
            <span className="text-gray-400">{spec.label}</span>
            <span className="font-semibold text-brand-navy">{spec.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PickupPointSection: React.FC<{ point: any }> = ({ point }) => {
  if (!point) return null;
  console.log(point);
  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[24px] font-bold text-brand-navy flex items-center gap-2">
          <CompassOutlined className="text-brand-accent" /> Місце отримання
        </h3>
        <Tag
          color={point.isSalon ? 'orange' : 'blue'}
          className="m-0 uppercase font-bold text-[10px] tracking-wider py-1 px-3 rounded-full border-none shadow-sm"
        >
          {point.isSalon ? 'Автосалон' : 'Точка видачі'}
        </Tag>
      </div>

      <div className="h-[400px] w-full rounded-[24px] overflow-hidden border border-gray-100 bg-gray-50 shadow-inner relative z-0">
        <CarMap location={point.mapLocation} pointName={point.name} />
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col">
          <span className="text-[14px] font-bold text-black uppercase tracking-wider mb-1">
            {point.isSalon ? `Автосалон "${point.name}"` : point.name}
          </span>
          <span className="text-[20px] font-extrabold text-brand-accent leading-tight">
            {point.city?.name || 'Україна'}
          </span>
          <span className="text-brand-accent font-medium mt-1">{point.address}</span>
        </div>

        {point.phone && (
          <ContactButton
            type="phone"
            value={point.phone}
            label="Контактний телефон локації"
            className="w-full md:w-fit !bg-gray-50 !border-gray-100"
          />
        )}
      </div>
    </div>
  );
};
