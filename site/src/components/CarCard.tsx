'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ICar } from '@common';
import { Button } from './ui/Button';
import { getFullImageUrl } from '@/common/utils/image.utils';

interface CarCardProps {
  car: ICar;
  priority?: boolean;
}

export const CarCard: React.FC<CarCardProps> = ({ car, priority = false }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const images = car.images?.length ? car.images : car.imageUrl ? [car.imageUrl] : [];
  const hasImages = images.length > 0;
  const displayImages = hasImages ? images : ['/no_image.jpg'];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isHovered && displayImages.length > 1) {
      interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % displayImages.length);
      }, 1500);
    } else {
      setCurrentImageIndex(0);
    }
    return () => clearInterval(interval);
  }, [isHovered, displayImages.length]);

  return (
    <div
      className="w-full max-w-[366px] min-h-[481px] bg-white rounded-[16px] shadow-sm border border-gray-100 flex flex-col overflow-hidden group transition-shadow hover:shadow-md relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Photo Section */}
      <div className="relative w-full h-[234px] bg-gray-50 flex items-center justify-center">
        <Image
          src={getFullImageUrl(displayImages[currentImageIndex])}
          alt={`${car.carBrand?.name} ${car.carModel?.name}`}
          fill
          priority={priority}
          unoptimized={true}
          loading={priority ? undefined : 'lazy'}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 366px"
          className={`rounded-[16px] transition-opacity duration-300 ${hasImages ? 'object-cover' : 'object-contain p-8 opacity-40'}`}
        />

        {/* Indicators for multiple images */}
        {hasImages && displayImages.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {displayImages.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentImageIndex ? 'w-4 bg-brand-accent' : 'w-1.5 bg-white/60'}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 px-5 py-4">
        {/* Row 1: Brand Model and Year/Rating */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[24px] font-bold text-brand-navy truncate pr-2">
            {car.carBrand?.name} {car.carModel?.name}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[16px] text-gray-500">{car.year}</span>
            {car.averageRating != null && (
              <>
                <Image src="/star.png" alt="rating" width={24} height={24} />
                <span className="text-[15px] font-bold text-brand-navy">
                  {Number(car.averageRating).toFixed(1)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Row 2: Features/Icons */}
        <div className="grid grid-cols-4 items-center justify-between mb-5 px-1 gap-1">
          {/* Location */}
          <div className="flex flex-col items-center gap-1">
            <Image src="/location-pin.svg" alt="location" width={40} height={40} />
            <span className="text-[10px] text-gray-500 text-center line-clamp-1">
              {car.pickupPoint?.city?.name ? `${car.pickupPoint.city.name}, ` : ''}
              {car.pickupPoint?.address || 'Адреса'}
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
        <div className="w-full h-[1px] bg-gray-100 self-center mb-5" />

        {/* Row 3: Price and Action */}
        <div className="flex items-center justify-between mt-auto pb-2">
          <div className="flex items-baseline gap-1">
            <span className="text-[24px] font-bold text-brand-navy">
              ${parseFloat(car.dailyPrice).toFixed(0)}
            </span>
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
