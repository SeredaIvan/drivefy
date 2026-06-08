'use client';

import React from 'react';
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;

export interface IDisabledRange {
  dateFrom: string;
  dateTo: string;
}

interface WorkspaceDateRangePickerProps {
  disabledRanges?: IDisabledRange[];
  value?: any;
  onChange?: (dates: any, dateStrings: [string, string]) => void;
  className?: string;
  placeholder?: [string, string];
}

export const WorkspaceDateRangePicker: React.FC<WorkspaceDateRangePickerProps> = ({
  disabledRanges = [],
  value,
  onChange,
  className,
  placeholder = ['Початок', 'Кінець'],
}) => {
  const disabledDate = (current: dayjs.Dayjs) => {
    if (!current) return false;
    
    return disabledRanges.some((range) => {
      const start = dayjs(range.dateFrom).startOf('day');
      const end = dayjs(range.dateTo).endOf('day');
      return current.isBetween(start, end, 'day', '[]');
    });
  };

  return (
    <RangePicker
      value={value}
      onChange={onChange}
      disabledDate={disabledDate}
      className={`w-full ${className || ''}`}
      format="DD.MM.YYYY"
      placeholder={placeholder}
    />
  );
};
