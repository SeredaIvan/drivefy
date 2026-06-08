import React, { useState, useEffect } from 'react';

interface PriceRangeInputProps {
  minPrice?: number;
  maxPrice?: number;
  onChange: (key: 'minPrice' | 'maxPrice', value: number | undefined) => void;
  label?: string;
}

export const PriceRangeInput: React.FC<PriceRangeInputProps> = ({ 
  minPrice, 
  maxPrice, 
  onChange, 
  label = 'Ціна ($ / день)' 
}) => {
  const [localMin, setLocalMin] = useState<string>(minPrice?.toString() || '');
  const [localMax, setLocalMax] = useState<string>(maxPrice?.toString() || '');

  // Update local state when props change (e.g. from URL or Clear)
  useEffect(() => {
    setLocalMin(minPrice?.toString() || '');
  }, [minPrice]);

  useEffect(() => {
    setLocalMax(maxPrice?.toString() || '');
  }, [maxPrice]);

  // Debounced emission
  useEffect(() => {
    const timer = setTimeout(() => {
      const parsedMin = localMin === '' ? undefined : Number(localMin);
      if (parsedMin !== minPrice) onChange('minPrice', parsedMin);
    }, 500);
    return () => clearTimeout(timer);
  }, [localMin, onChange, minPrice]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const parsedMax = localMax === '' ? undefined : Number(localMax);
      if (parsedMax !== maxPrice) onChange('maxPrice', parsedMax);
    }, 500);
    return () => clearTimeout(timer);
  }, [localMax, onChange, maxPrice]);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-brand-navy">{label}</label>
      <div className="flex items-center gap-2">
        <input 
          type="number" 
          placeholder="Від"
          className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-brand-accent transition-all"
          value={localMin}
          onChange={(e) => setLocalMin(e.target.value)}
        />
        <span className="text-gray-400">-</span>
        <input 
          type="number" 
          placeholder="До"
          className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-brand-accent transition-all"
          value={localMax}
          onChange={(e) => setLocalMax(e.target.value)}
        />
      </div>
    </div>
  );
};
