'use client';

import React, { useState } from 'react';
import { ICar } from '@common';
import { ContactButton } from '@/components/ui/ContactButton';
import Image from 'next/image';
import {
  ThunderboltOutlined,
  SettingOutlined,
  DashboardOutlined,
  CalendarOutlined,
  UserOutlined,
  BgColorsOutlined,
  CarOutlined,
  InboxOutlined,
  DownOutlined,
  HeartOutlined,
  EyeOutlined,
  ShopOutlined,
  CompassOutlined,
  ToolOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import dynamic from 'next/dynamic';

import { LikeButton } from '@/components/ui/LikeButton';
import { H1 } from '@/components/ui/H1';

const CarMap = dynamic(() => import('./CarMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-gray-50 flex items-center justify-center text-gray-400 italic">
      Завантаження карти...
    </div>
  ),
});

export const MobileCarHeader: React.FC<{ car: ICar }> = ({ car }) => {
  return (
    <div className="sticky top-[80px] z-[40] bg-white/80 backdrop-blur-md border-b border-gray-100 lg:hidden px-4 py-3 flex items-center justify-between">
      <button
        className="flex items-center gap-1 text-brand-navy font-bold"
        onClick={() => window.history.back()}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        Назад
      </button>
      <span className="font-bold text-brand-navy truncate max-w-[200px]">
        {car.carBrand?.name} {car.carModel?.name}
      </span>
      <LikeButton
        carId={car.id}
        iconOnly={false}
        className="p-2 bg-gray-50 rounded-full flex items-center justify-center"
      />
    </div>
  );
};

export const DesktopCarHeader: React.FC<{ car: ICar }> = ({ car }) => {
  return (
    <div className="flex items-start justify-between">
      <div className="flex flex-col gap-1">
        <H1 className="text-[32px] md:text-[48px]">
          {car.carBrand?.name} {car.carModel?.name} {car.year}
        </H1>
        <div className="flex items-center gap-4 text-sm md:text-base font-bold">
          {car.averageRating != null ? (
            <div className="flex items-center gap-1.5 text-brand-navy">
              <Image src="/star.png" alt="rating" width={20} height={20} />
              <span>{Number(car.averageRating).toFixed(1)}</span>
            </div>
          ) : (
            <span className="text-gray-400 font-normal text-sm">Поки немає відгуків</span>
          )}
          <span className="text-gray-300">|</span>
          <div className="flex items-center gap-1.5 text-gray-400">
            <EyeOutlined /> {car.viewsCount} переглядів
          </div>
        </div>
      </div>
      <LikeButton
        carId={car.id}
        iconOnly={false}
        className="hidden lg:flex items-center gap-2 bg-white border border-gray-100 px-6 py-3 rounded-2xl font-bold text-brand-navy hover:bg-gray-50 transition-all shadow-sm"
      >
        Зберегти
      </LikeButton>
    </div>
  );
};

export const CarDetailHelpBlock: React.FC = () => {
  return (
    <div className="bg-brand-navy rounded-[32px] p-8 text-white flex flex-col gap-4 shadow-lg">
      <h4 className="text-xl font-bold">Потрібна допомога?</h4>
      <p className="text-gray-300 text-sm">
        Наші оператори працюють 24/7, щоб допомогти вам з бронюванням або технічними питаннями.
      </p>
      <div className="flex flex-col gap-2 mt-2">
        <span className="text-brand-accent font-bold text-lg flex items-center gap-2">
          <PhoneOutlined /> 0 800 123 456
        </span>
        <span className="text-gray-400 text-xs">Безкоштовно по Україні</span>
      </div>
    </div>
  );
};

export const EmployerSection: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CollapsibleSection title="Орендодавець" icon={<ShopOutlined />} defaultOpen>
    {children}
  </CollapsibleSection>
);

export const LocationSection: React.FC<{ point: any }> = ({ point }) => {
  if (!point) return null;

  return (
    <CollapsibleSection
      title="Місце отримання"
      icon={<Image src="/location-pin.svg" alt="location" width={24} height={24} />}
      defaultOpen
    >
      <div className="flex flex-col gap-6">
        <div className="h-[300px] w-full rounded-2xl overflow-hidden border border-gray-100 relative z-0">
          <CarMap location={point.mapLocation} pointName={point.name} />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
          <div className="flex flex-col">
            <span className="text-[14px] font-bold text-brand-accent uppercase tracking-wider mb-1">
              {point.isSalon ? `Автосалон "${point.name}"` : point.name}
            </span>
            <span className="text-[20px] font-extrabold text-brand-navy leading-tight">
              {point.city?.name || 'Україна'}
            </span>
            <span className="text-gray-500 font-medium mt-1">{point.address}</span>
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
    </CollapsibleSection>
  );
};

export const MaintenanceSection: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CollapsibleSection title="Останнє ТО та стан" icon={<ToolOutlined />}>
    {children}
  </CollapsibleSection>
);

export const CarSpecsGrid: React.FC<{ car: ICar }> = ({ car }) => {
  const specs = [
    {
      icon: <Image src="/dispenser.png" alt="fuel" width={24} height={24} />,
      label: 'Паливо',
      value: car.fuelType?.name,
    },
    {
      icon: <Image src="/corobka.png" alt="transmission" width={24} height={24} />,
      label: 'КПП',
      value: car.transmissionType?.name,
    },
    {
      icon: <Image src="/engine-motor.png" alt="engine" width={24} height={24} />,
      label: 'Двигун',
      value: `${car.engineCapacity} L`,
    },
    { icon: <CalendarOutlined className="text-black" />, label: 'Рік', value: car.year },
    {
      icon: <Image src="/seat.png" alt="seats" width={24} height={24} />,
      label: 'Місць',
      value: car.seatsCount || 5,
    },
    {
      icon: <BgColorsOutlined className="text-black" />,
      label: 'Колір',
      value: car.color || 'Сріблястий',
    },
    {
      icon: <Image src="/car-icon.svg" alt="type" width={24} height={24} />,
      label: 'Тип',
      value: car.type?.name,
    },
    {
      icon: <DashboardOutlined className="text-black" />,
      label: 'Пробіг',
      value: `${car.mileage?.toLocaleString()} км`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
      {specs.map((spec, i) => (
        <div
          key={i}
          className="bg-white border border-gray-100 p-4 rounded-[20px] flex flex-col gap-2 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="text-xl flex items-center">{spec.icon}</div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              {spec.label}
            </span>
            <span className="text-[14px] font-bold text-brand-navy">{spec.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export const CollapsibleSection: React.FC<{
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
}> = ({ title, children, icon, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-[24px] border border-gray-100 overflow-hidden shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          {icon && <div className="text-brand-accent text-xl">{icon}</div>}
          <h3 className="text-[20px] font-bold text-brand-navy">{title}</h3>
        </div>
        <DownOutlined
          className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="p-6 pt-0 border-t border-gray-50 animate-in fade-in slide-in-from-top-2 duration-300">
          {children}
        </div>
      )}
    </div>
  );
};
