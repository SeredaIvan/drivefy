'use client';

import React, { useState, useMemo } from 'react';
import { Select, Spin } from 'antd';
import type { SelectProps } from 'antd';
import debounce from 'lodash.debounce';
import { geocodingService, GeocodingResult } from '@/services/geocodingService/geocoding.service';

interface SearchableSelectProps extends Omit<SelectProps, 'options' | 'onSearch' | 'onSelect'> {
  onLocationSelect?: (data: GeocodingResult) => void;
  type?: 'all' | 'city';
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({ 
  onLocationSelect, 
  placeholder = "Пошук адреси...",
  type = 'all',
  ...props 
}) => {
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState<GeocodingResult[]>([]);

  const fetchRef = React.useRef(0);

  const debounceFetcher = useMemo(() => {
    const loadOptions = async (value: string) => {
      if (!value || value.length < 3) return;

      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      try {
        const results = type === 'city' 
          ? await geocodingService.searchCities(value)
          : await geocodingService.search(value);
        if (fetchId !== fetchRef.current) return;

        setOptions(results);
      } finally {
        setFetching(false);
      }
    };

    return debounce(loadOptions, 600);
  }, [type]);

  const handleSelect = (value: string) => {
    const selected = options.find(opt => opt.value === value);
    if (selected && onLocationSelect) {
      onLocationSelect(selected);
    }
  };

  const antdOptions = useMemo(() => 
    options.map(opt => ({
      label: opt.label,
      value: opt.value,
    })), [options]);

  return (
    <Select
      showSearch
      labelInValue={false}
      filterOption={false}
      onSearch={debounceFetcher}
      onSelect={handleSelect}
      notFoundContent={fetching ? <Spin size="small" /> : null}
      options={antdOptions}
      placeholder={placeholder}
      allowClear
      {...props}
    />
  );
};

