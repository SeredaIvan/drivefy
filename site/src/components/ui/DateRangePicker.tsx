'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import 'dayjs/locale/uk';
import { CalendarOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';

dayjs.extend(isBetween);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.locale('uk');

export interface IDisabledRange {
  dateFrom: string;
  dateTo: string;
}

interface DateRangePickerProps {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  onChange: (start: string, end: string) => void;
  minDate?: string;
  maxDate?: string;
  disabledRanges?: IDisabledRange[];
  className?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onChange,
  minDate,
  maxDate,
  disabledRanges = [],
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(dayjs(startDate || undefined));
  const [selectionPhase, setSelectionPhase] = useState<'start' | 'end'>('start');
  const [hoverDate, setHoverDate] = useState<dayjs.Dayjs | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const startD = useMemo(() => (startDate ? dayjs(startDate) : null), [startDate]);
  const endD = useMemo(() => (endDate ? dayjs(endDate) : null), [endDate]);
  const minD = useMemo(() => (minDate ? dayjs(minDate) : dayjs().startOf('day')), [minDate]);
  const maxD = useMemo(() => (maxDate ? dayjs(maxDate) : null), [maxDate]);

  useEffect(() => {
    if (isOpen && startD) {
      setViewDate(startD.clone());
    }
  }, [isOpen, startD]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDateDisabled = (date: dayjs.Dayjs) => {
    if (date.isBefore(minD, 'day')) return true;
    // Block dates after the insurance expiry (or any provided max date).
    if (maxD && date.isAfter(maxD, 'day')) return true;
    return disabledRanges.some((range) => {
      return date.isBetween(dayjs(range.dateFrom), dayjs(range.dateTo), 'day', '[]');
    });
  };

  const isRangeValid = (start: dayjs.Dayjs, end: dayjs.Dayjs) => {
    return !disabledRanges.some((range) => {
      const rStart = dayjs(range.dateFrom);
      const rEnd = dayjs(range.dateTo);
      return start.isSameOrBefore(rEnd, 'day') && end.isSameOrAfter(rStart, 'day');
    });
  };

  const handleDateSelect = (date: dayjs.Dayjs) => {
    if (isDateDisabled(date)) return;

    if (selectionPhase === 'start') {
      onChange(date.format('YYYY-MM-DD'), '');
      setSelectionPhase('end');
    } else {
      if (startD && date.isBefore(startD, 'day')) {
        // Restart selection if clicking before start
        onChange(date.format('YYYY-MM-DD'), '');
        setSelectionPhase('end');
      } else if (startD) {
        if (!isRangeValid(startD, date)) {
          // If range contains disabled dates, reset to this date as new start
          onChange(date.format('YYYY-MM-DD'), '');
          setSelectionPhase('end');
        } else {
          onChange(startDate, date.format('YYYY-MM-DD'));
          setSelectionPhase('start');
          setIsOpen(false);
        }
      }
    }
  };

  const handleMouseEnter = (date: dayjs.Dayjs) => {
    if (selectionPhase === 'end' && startD) {
      setHoverDate(date);
    }
  };

  const daysInMonth = useMemo(() => {
    const startOfMonth = viewDate.startOf('month');
    const endOfMonth = viewDate.endOf('month');
    const days = [];

    const firstDayOfWeek = startOfMonth.day();
    const prevMonth = startOfMonth.subtract(1, 'day');
    for (let i = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; i >= 1; i--) {
      days.push({ date: startOfMonth.subtract(i, 'day'), isCurrentMonth: false });
    }

    for (let i = 1; i <= startOfMonth.daysInMonth(); i++) {
      days.push({ date: startOfMonth.date(i), isCurrentMonth: true });
    }

    const remainingSlots = 42 - days.length;
    for (let i = 1; i <= remainingSlots; i++) {
      days.push({ date: endOfMonth.add(i, 'day'), isCurrentMonth: false });
    }

    return days;
  }, [viewDate]);

  const changeMonth = (offset: number) => {
    setViewDate(viewDate.add(offset, 'month'));
  };

  return (
    <div className={`flex flex-col gap-1.5 relative ${className}`} ref={containerRef}>
      <label className="text-[14px] font-bold text-brand-navy ml-1 uppercase tracking-wider">
        Дата бронювання
      </label>
      {/* z-[1000] lifts the buttons above the overlay (z-[999]) when calendar is open */}
      <div className={`grid grid-cols-2 gap-2 ${isOpen ? 'relative z-[1000]' : ''}`}>
        {/* Start Date Button */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">Від</span>
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setSelectionPhase('start');
            }}
            className={`h-[52px] px-4 rounded-[8px] border-2 flex items-center justify-between bg-white transition-all
              ${isOpen && selectionPhase === 'start' ? 'border-brand-accent shadow-[0_0_0_4px_rgba(245,158,11,0.1)]' : 'border-brand-accent-two hover:border-brand-accent'}
            `}
          >
            <span
              className={`text-[16px] font-bold ${startDate ? 'text-brand-navy' : 'text-gray-400'}`}
            >
              {startDate ? dayjs(startDate).format('DD.MM.YYYY') : 'Оберіть дату'}
            </span>
          </button>
        </div>

        {/* End Date Button */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">До</span>
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setSelectionPhase('end');
            }}
            className={`h-[52px] px-4 rounded-[8px] border-2 flex items-center justify-between bg-white transition-all
              ${isOpen && selectionPhase === 'end' ? 'border-brand-accent shadow-[0_0_0_4px_rgba(245,158,11,0.1)]' : 'border-brand-accent-two hover:border-brand-accent'}
            `}
          >
            <span
              className={`text-[16px] font-bold ${endDate ? 'text-brand-navy' : 'text-gray-400'}`}
            >
              {endDate ? dayjs(endDate).format('DD.MM.YYYY') : 'Оберіть дату'}
            </span>
          </button>
        </div>
      </div>

      {/* Calendar Popup */}
      {isOpen && (
        <>
          {/* Full-page dim — no blur, shows on all screen sizes. z-[999] is below the
              buttons wrapper (z-[1000]) and calendar (z-[1001]) so they stay interactive. */}
          <div className="fixed inset-0 bg-black/30 z-[999]" onClick={() => setIsOpen(false)} />
          <div
            className={`
            fixed inset-x-4 top-1/2 -translate-y-1/2 lg:translate-y-0
            lg:absolute lg:inset-auto lg:top-[calc(100%+8px)] lg:left-0 lg:right-0
            z-[1001] w-auto max-w-[340px] mx-auto lg:w-full lg:mx-0
            bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 
            animate-in fade-in zoom-in-95 duration-200 origin-center lg:origin-top
          `}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full"
              >
                <LeftOutlined className="text-[10px] text-gray-500" />
              </button>
              <span className="font-extrabold text-brand-navy uppercase tracking-widest text-[12px]">
                {viewDate.format('MMMM YYYY')}
              </span>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full"
              >
                <RightOutlined className="text-[10px] text-gray-500" />
              </button>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 mb-2">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => (
                <span
                  key={d}
                  className="text-[10px] font-black text-gray-400 text-center uppercase tracking-tighter"
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-y-1" onMouseLeave={() => setHoverDate(null)}>
              {daysInMonth.map((day, i) => {
                const isStart = startD?.isSame(day.date, 'day');
                const isEnd = endD?.isSame(day.date, 'day');
                const isHover =
                  selectionPhase === 'end' &&
                  startD &&
                  hoverDate &&
                  day.date.isAfter(startD, 'day') &&
                  day.date.isSameOrBefore(hoverDate, 'day');
                const isBetweenSelected =
                  startD &&
                  endD &&
                  day.date.isAfter(startD, 'day') &&
                  day.date.isBefore(endD, 'day');
                const isInRange = isBetweenSelected || isHover;
                const isDisabled = isDateDisabled(day.date);

                // Determine background styles for the wrapper to create connected segments
                let wrapperClass = 'w-full h-10 flex items-center justify-center relative ';
                if (isInRange && !isStart && !isEnd) {
                  wrapperClass += 'bg-brand-accent/15';
                } else if (isStart && (endD || hoverDate)) {
                  wrapperClass += 'bg-gradient-to-r from-transparent to-brand-accent/15';
                } else if (isEnd && startD) {
                  wrapperClass += 'bg-gradient-to-l from-transparent to-brand-accent/15';
                }

                return (
                  <div key={i} className={wrapperClass}>
                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleDateSelect(day.date)}
                      onMouseEnter={() => handleMouseEnter(day.date)}
                      className={`
                        w-10 h-10 lg:w-9 lg:h-9 rounded-full flex items-center justify-center text-[13px] font-bold z-10 transition-colors
                        ${!day.isCurrentMonth ? 'text-gray-300' : 'text-brand-navy'}
                        ${isStart || isEnd ? '!bg-brand-accent !text-white shadow-md shadow-brand-accent/40' : ''}
                        ${isInRange && !isStart && !isEnd ? 'text-brand-accent' : ''}
                        ${isDisabled ? 'opacity-20 cursor-not-allowed line-through' : 'hover:bg-brand-accent/20'}
                      `}
                    >
                      {day.date.date()}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-brand-accent/15 border border-brand-accent/30" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Вибраний період
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[11px] font-bold text-brand-navy uppercase tracking-wider hover:text-brand-accent"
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
