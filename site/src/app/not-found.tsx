import React from 'react';
import { Button } from '@/components/ui/Button';
import { NotFoundIllustration } from '@/components/error/NotFoundIllustration';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center py-20">
      <NotFoundIllustration />

      <h2 className="text-[32px] md:text-[42px] font-bold text-brand-navy mb-4">
        Дорога закінчилася не там
      </h2>

      <p className="text-gray-500 text-[18px] max-w-[550px] mb-12 leading-relaxed">
        Схоже, ви натрапили на бездоріжжя. Сторінка, яку ви шукаєте, не існує або була переміщена.
        Поверніться на головну, щоб продовжити свою подорож з Drivefy.
      </p>

      <Button
        link="/"
        width="280px"
        height="60px"
        className="text-[18px] shadow-lg shadow-brand-accent/20"
      >
        Повернутися на головну
      </Button>

      <div className="mt-16 flex items-center gap-4 text-brand-navy/30">
        <div className="h-px w-12 bg-current" />
        <span className="font-bold tracking-widest uppercase text-xs">Drivefy Security</span>
        <div className="h-px w-12 bg-current" />
      </div>
    </div>
  );
}
