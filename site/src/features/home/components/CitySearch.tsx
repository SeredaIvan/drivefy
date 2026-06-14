'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGetCitiesQuery } from '@/services/features/cities.api';
import { CitiesService } from '@/services/cities.service';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { DateRangePicker } from '@/components/ui/DateRangePicker';

export const CitySearch = () => {
  const router = useRouter();
  const { data, isLoading } = useGetCitiesQuery();
  const [selectedHref, setSelectedHref] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const today = new Date().toISOString().split('T')[0];

  const options = useMemo(() => {
    const cities = data?.items ?? [];
    return CitiesService.toDropdownOptions(CitiesService.sortByPopularity(cities)).map((opt) => ({
      label: CitiesService.formatDisplayName(opt.label),
      value: opt.href,
    }));
  }, [data]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    const base = selectedHref || '/rent';
    router.push(params.toString() ? `${base}?${params}` : base);
  };

  return (
    <div className="w-full bg-white rounded-[24px] shadow-lg border border-gray-100 p-6 md:p-8 flex flex-col md:flex-row items-stretch md:items-end gap-4 -mt-12 relative z-20">
      <Select
        id="home-city"
        label="Місто"
        placeholder={isLoading ? 'Завантаження…' : 'Усі міста'}
        disabled={isLoading}
        options={options}
        value={selectedHref}
        onChange={(value) => setSelectedHref(String(value))}
        containerClassName="flex-1"
      />

      <div className="flex-1">
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          minDate={today}
          onChange={(s, e) => {
            setStartDate(s);
            setEndDate(e);
          }}
        />
      </div>

      <Button
        onClick={handleSearch}
        height="52px"
        className="md:w-[220px] text-[16px] font-bold"
      >
        Знайти авто
      </Button>
    </div>
  );
};
