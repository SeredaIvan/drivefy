'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ICar } from "@common";
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { getFullImageUrl } from '@/common/utils/image.utils';

interface CarGalleryProps {
  car: ICar;
  isAvailable: boolean;
}

export const CarGallery: React.FC<CarGalleryProps> = ({ car, isAvailable }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const images = car.images?.length ? car.images : (car.imageUrl ? [car.imageUrl] : []);
  const hasImages = images.length > 0;
  const displayImages = hasImages ? images : ['/no_image.jpg'];

  const next = () => setCurrentIndex((prev) => (prev + 1) % displayImages.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);

  return (
    <div className="relative aspect-[16/9] w-full rounded-[32px] overflow-hidden shadow-sm bg-gray-50 group">
      <Image 
        src={getFullImageUrl(displayImages[currentIndex])}
        alt={`${car.carBrand?.name} ${car.carModel?.name}`}
        fill
        priority
        unoptimized={true}
        className={`object-cover transition-all duration-700 ${!isAvailable ? 'blur-[4px] grayscale-[30%] scale-105' : ''} ${!hasImages ? 'p-20 opacity-30 object-contain' : ''}`}
      />

      {/* Navigation Arrows */}
      {displayImages.length > 1 && (
        <>
          <button 
            onClick={(e) => { e.preventDefault(); prev(); }}
            className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-white/80 hover:bg-white text-brand-navy rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all z-20"
          >
            <LeftOutlined />
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); next(); }}
            className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-white/80 hover:bg-white text-brand-navy rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all z-20"
          >
            <RightOutlined />
          </button>
        </>
      )}

      {/* Dots */}
      {displayImages.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {displayImages.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-brand-accent' : 'w-1.5 bg-white/60 hover:bg-white/80'}`}
            />
          ))}
        </div>
      )}

      {!isAvailable && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center p-6 text-center z-10">
           <div className="bg-white/90 backdrop-blur-md px-8 py-4 rounded-2xl shadow-2xl border border-white/20 transform animate-in zoom-in-95 duration-500">
              <span className="text-brand-navy text-xl md:text-2xl font-black uppercase tracking-widest flex items-center gap-3">
                 <span className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
                 {car.status === 'rented' ? 'Вже орендовано' : 'Недоступно'}
              </span>
           </div>
        </div>
      )}
    </div>
  );
};
