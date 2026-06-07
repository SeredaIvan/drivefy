import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ICar } from "@common";
import { Button } from './ui/Button';

interface CarCardProps {
  car: ICar;
  priority?: boolean;
}

export const CarCard: React.FC<CarCardProps> = ({ car, priority = false }) => {
  return (
    <div className="w-[366px] h-[481px] bg-white rounded-[16px] shadow-sm border border-gray-100 flex flex-col overflow-hidden">
      {/* Photo Section */}
      <div className="relative w-[366px] h-[234px]">
        <Image
          src={car.imageUrl || '/bmw_x5.jpg'}
          alt={`${car.carBrand?.name} ${car.carModel?.name}`}
          fill
          priority={priority}
          loading={priority ? undefined : "lazy"}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 366px"
          className="object-cover rounded-[16px]"
        />
      </div>

      <div className="flex flex-col flex-1 px-5 py-4">
        {/* Row 1: Brand Model and Year/Rating */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[24px] font-bold text-brand-navy truncate pr-2">
            {car.carBrand?.name} {car.carModel?.name}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[16px] text-gray-500">{car.year}</span>
            <Image src="/star.png" alt="rating" width={24} height={24} />
          </div>
        </div>

        {/* Row 2: Features/Icons */}
        <div className="grid grid-cols-4 items-center justify-between mb-5 px-1 gap-1">
          {/* Location */}
          <div className="flex flex-col items-center gap-1">
            <Image src="/location-pin.svg" alt="location" width={40} height={40} />
            <span className="text-[10px] text-gray-500 text-center line-clamp-1">
              {car.pickupPoint?.city?.name ? `${car.pickupPoint.city.name}, ` : ''}{car.pickupPoint?.address || 'Адреса'}
            </span>
          </div>

          {/* Fuel */}
          <div className="flex flex-col items-center gap-1">
            <Image src="/dispenser.png" alt="fuel" width={40} height={40} />
            <span className="text-[10px] text-gray-500 text-center line-clamp-1">
              {car.fuelType?.name || 'Паливо'}
            </span>
          </div>

          {/* Transmission */}
          <div className="flex flex-col items-center gap-1">
            <Image src="/corobka.png" alt="transmission" width={40} height={40} />
            <span className="text-[10px] text-gray-500 text-center line-clamp-1">
              {car.transmissionType?.name || 'КПП'}
            </span>
          </div>

          {/* Engine */}
          <div className="flex flex-col items-center gap-1">
            <Image src="/engine-motor.png" alt="engine" width={40} height={40} />
            <span className="text-[10px] text-gray-500 text-center line-clamp-1">
              {car.engineCapacity ? `${car.engineCapacity} л` : '-'}
            </span>
          </div>
        </div>

        {/* Centered Line */}
        <div className="w-[326px] h-[1px] bg-gray-100 self-center mb-5" />

        {/* Row 3: Price and Action */}
        <div className="flex items-center justify-between mt-auto pb-2">
          <div className="flex items-baseline gap-1">
            <span className="text-[24px] font-bold text-brand-navy">${parseFloat(car.dailyPrice).toFixed(0)}</span>
            <span className="text-[16px] text-gray-500">/в день</span>
          </div>
          <Link href={`/cars/${car.id}`}>
            <Button width="140px" height="48px" className="text-[16px]">
              Орендувати
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
