'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/uk';
import { CalendarOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';

dayjs.locale('uk');

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  minDate?: string;
  label?: string;
  placeholder?: string;
  className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  minDate,
  label,
  placeholder = 'Оберіть дату',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(dayjs(value || undefined));
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = useMemo(() => (value ? dayjs(value) : null), [value]);
  const min = useMemo(() => (minDate ? dayjs(minDate) : null), [minDate]);

  useEffect(() => {
    if (value) setViewDate(dayjs(value));
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const daysInMonth = useMemo(() => {
    const startOfMonth = viewDate.startOf('month');
    const endOfMonth = viewDate.endOf('month');
    const days = [];

    // Fill previous month trailing days
    const firstDayOfWeek = startOfMonth.day();
    const prevMonth = startOfMonth.subtract(1, 'day');
    for (let i = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; i >= 1; i--) {
      days.push({ date: startOfMonth.subtract(i, 'day'), isCurrentMonth: false });
    }

    // Fill current month days
    for (let i = 1; i <= startOfMonth.daysInMonth(); i++) {
      days.push({ date: startOfMonth.date(i), isCurrentMonth: true });
    }

    // Fill next month leading days
    const remainingSlots = 42 - days.length;
    for (let i = 1; i <= remainingSlots; i++) {
      days.push({ date: endOfMonth.add(i, 'day'), isCurrentMonth: false });
    }

    return days;
  }, [viewDate]);

  const handleDateSelect = (date: dayjs.Dayjs) => {
    if (min && date.isBefore(min, 'day')) return;
    onChange(date.format('YYYY-MM-DD'));
    setIsOpen(false);
  };

  const changeMonth = (offset: number) => {
    setViewDate(viewDate.add(offset, 'month'));
  };

  const formattedValue = selectedDate ? selectedDate.format('DD.MM.YYYY') : '';

  return (
    <div className={`flex flex-col gap-1.5 relative ${className}`} ref={containerRef}>
      {label && <span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">{label}</span>}

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
        className={`h-[52px] w-full px-4 rounded-xl border flex items-center justify-between bg-gray-50 transition-all
          ${isOpen ? 'border-brand-accent ring-4 ring-brand-accent/5' : 'border-gray-200 hover:border-gray-300'}
        `}
      >
        <span
          className={`text-sm font-bold ${formattedValue ? 'text-brand-navy' : 'text-gray-400'}`}
        >
          {formattedValue || placeholder}
        </span>
        <CalendarOutlined
          className={`text-lg transition-colors ${isOpen ? 'text-brand-accent' : 'text-gray-400'}`}
        />
      </button>

      {/* Calendar Popup */}
      {isOpen && (
        <>
          {/* Mobile Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 z-[999] lg:hidden backdrop-blur-[2px]"
            onClick={() => setIsOpen(false)}
          />

          <div
            className={`
            fixed inset-x-4 top-1/2 -translate-y-1/2 lg:translate-y-0
            lg:absolute lg:inset-auto lg:top-[calc(100%+8px)] lg:left-0 
            z-[1000] w-auto max-w-[320px] mx-auto lg:w-[300px] lg:mx-0
            bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 
            animate-in fade-in zoom-in-95 duration-200 origin-center lg:origin-top-left
          `}
          >
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-4 px-1">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  changeMonth(-1);
                }}
                className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
              >
                <LeftOutlined className="text-[10px] text-gray-500" />
              </button>
              <span className="font-extrabold text-brand-navy uppercase tracking-widest text-[11px]">
                {viewDate.format('MMMM YYYY')}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  changeMonth(1);
                }}
                className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
              >
                <RightOutlined className="text-[10px] text-gray-500" />
              </button>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 mb-3">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => (
                <span
                  key={d}
                  className="text-[9px] font-black text-gray-400 text-center uppercase tracking-tighter"
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {daysInMonth.map((day, i) => {
                const isSelected = selectedDate?.isSame(day.date, 'day');
                const isToday = dayjs().isSame(day.date, 'day');
                const isDisabled = !!min && day.date.isBefore(min, 'day');

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={isDisabled}
                    onClick={(e) => {
                      e.preventDefault();
                      handleDateSelect(day.date);
                    }}
                    className={`
                      h-10 w-10 lg:h-9 lg:w-9 rounded-xl flex items-center justify-center text-[12px] font-bold transition-all
                      ${!day.isCurrentMonth ? 'text-gray-200' : 'text-brand-navy'}
                      ${isSelected ? '!bg-brand-accent !text-white shadow-lg shadow-brand-accent/30 scale-105 z-10' : 'hover:bg-brand-accent/10 hover:text-brand-accent'}
                      ${isToday && !isSelected ? 'text-brand-accent ring-1 ring-inset ring-brand-accent/30' : ''}
                      ${isDisabled ? 'opacity-10 cursor-not-allowed grayscale' : 'cursor-pointer'}
                    `}
                  >
                    {day.date.date()}
                  </button>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center px-1">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  handleDateSelect(dayjs());
                }}
                className="text-[11px] font-black text-brand-accent uppercase tracking-wider hover:opacity-80 transition-opacity"
              >
                Сьогодні
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setIsOpen(false);
                }}
                className="text-[11px] font-bold text-gray-400 hover:text-brand-navy transition-colors uppercase tracking-wider"
              >
                Закрити
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
