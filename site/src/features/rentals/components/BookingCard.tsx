'use client';

import React from 'react';
import { useBookingLogic } from '../hooks/useBookingLogic';
import { Button } from '@/components/ui/Button';
import dayjs from 'dayjs';

interface BookingCardProps {
  dailyPrice: string | number;
  className?: string;
  disabled?: boolean;
  disabledMessage?: string;
}

export const BookingCard: React.FC<BookingCardProps> = ({ 
  dailyPrice, 
  className = '', 
  disabled = false,
  disabledMessage = 'Автомобіль наразі недоступний для бронювання'
}) => {
  const { state, setStartDate, setEndDate, handleBooking } = useBookingLogic(dailyPrice);

  return (
    <div className={`relative bg-white rounded-[32px] p-6 shadow-xl border border-gray-100 flex flex-col gap-6 ${className}`}>
      {disabled && (
        <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[2px] rounded-[32px] flex items-center justify-center p-6 text-center">
          <div className="bg-white shadow-xl border border-gray-100 p-6 rounded-2xl flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-300">
            <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-brand-navy font-bold leading-tight">{disabledMessage}</p>
          </div>
        </div>
      )}

      <div className={disabled ? 'pointer-events-none opacity-50' : ''}>
        <div className="flex items-baseline gap-1 border-b border-gray-50 pb-6">
          <span className="text-[32px] font-extrabold text-brand-navy">${parseFloat(dailyPrice.toString()).toFixed(0)}</span>
          <span className="text-gray-400 text-lg">/ день</span>
        </div>

        <div className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-bold text-brand-navy ml-1 uppercase tracking-wider">Дата бронювання</label>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">Від</span>
                <input 
                  type="date" 
                  value={state.startDate}
                  min={dayjs().format('YYYY-MM-DD')}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-[52px] px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm font-bold text-brand-navy focus:outline-none focus:border-brand-accent transition-all cursor-pointer"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">До</span>
                <input 
                  type="date" 
                  value={state.endDate}
                  min={state.startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-[52px] px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm font-bold text-brand-navy focus:outline-none focus:border-brand-accent transition-all cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="bg-brand-navy/5 p-4 rounded-2xl flex flex-col gap-3 mt-2">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="text-gray-500">Оренда за {state.days} {state.days === 1 ? 'день' : 'дні'}</span>
              <span className="text-brand-navy">${state.rentalTotal.toFixed(0)}</span>
            </div>
            <div className="flex justify-between items-center text-sm font-medium text-gray-400 border-b border-brand-navy/10 pb-3">
              <span>Сервісний збір</span>
              <span>${state.serviceFee + state.insuranceFee}</span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-lg font-bold text-brand-navy">Разом</span>
              <span className="text-[24px] font-extrabold text-brand-accent">${state.totalAmount.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 mt-6">
          <Button 
            width="100%" 
            height="64px" 
            className="text-xl font-bold rounded-2xl shadow-lg shadow-brand-accent/20"
            onClick={handleBooking}
            disabled={!state.isValid || disabled}
          >
            Продовжити
          </Button>
          <p className="text-[12px] text-gray-400 text-center font-medium">
            Гроші поки не знімаються
          </p>
        </div>
      </div>
    </div>
  );
};
