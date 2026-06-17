import React from 'react';
import { FilterState } from '../hooks/useCarFilters';
import { ICity, ICarBrand, IFuelType, ITransmissionType, ICarType } from '@common';
import { PriceRangeInput } from '@/components/ui/PriceRangeInput';
import { Select } from '@/components/ui/Select';
import { DateRangePicker } from '@/components/ui/DateRangePicker';

interface CarFiltersPanelProps {
  filters: FilterState;
  updateFilter: (key: keyof FilterState, value: any) => void;
  toggleArrayFilter: (key: keyof FilterState, id: number) => void;
  clearFilters: () => void;
  referenceData: {
    cities: ICity[];
    brands: ICarBrand[];
    models: any[];
    types: ICarType[];
    fuelTypes: IFuelType[];
    transmissions: ITransmissionType[];
  };
  isLoading: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  lockedFilters?: (keyof FilterState)[];
}

const today = new Date().toISOString().split('T')[0];

export const CarFiltersPanel: React.FC<CarFiltersPanelProps> = ({
  filters,
  updateFilter,
  toggleArrayFilter,
  clearFilters,
  referenceData,
  isLoading,
  isOpenMobile,
  onCloseMobile,
  lockedFilters = [],
}) => {
  const isCityLocked = lockedFilters.includes('cityId');

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onCloseMobile} />
      )}

      {/* Filter Panel */}
      <div
        className={`
        fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-xl transform transition-transform duration-300 ease-in-out 
        lg:relative lg:inset-auto lg:z-0 lg:w-full lg:shadow-sm lg:bg-white lg:rounded-[24px] lg:border lg:border-gray-100 lg:sticky lg:top-24 lg:h-fit lg:flex lg:flex-col lg:translate-x-0
        ${isOpenMobile ? 'translate-x-0' : '-translate-x-full'}
      `}
      >
        <div className="p-6 flex flex-col gap-6 h-full overflow-y-auto lg:overflow-visible lg:h-auto custom-scrollbar">
          <div className="flex items-center justify-between lg:hidden">
            <h2 className="text-xl font-bold text-brand-navy">Фільтри</h2>
            <button onClick={onCloseMobile} className="p-2 text-gray-500 hover:text-brand-navy">
              ✕
            </button>
          </div>

          <div className="hidden lg:flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-navy">Фільтри</h2>
            <button
              onClick={clearFilters}
              className="text-sm font-medium text-brand-accent hover:underline"
            >
              Скинути
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-4 animate-pulse">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-200 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Popular Sort */}
              <Select
                label="Сортування"
                options={[
                  { label: 'Найпопулярніші (перегляди)', value: 'viewsCount' },
                  { label: 'Найпопулярніші (замовлення)', value: 'ordersCount' },
                ]}
                value={filters.popularSort || 'viewsCount'}
                onChange={(val) => updateFilter('popularSort', val)}
              />

              {/* City Filter */}
              {!isCityLocked && (
                <Select
                  label="Місто"
                  placeholder="Всі міста"
                  options={(referenceData?.cities || []).map((c) => ({
                    label: c.name,
                    value: c.id,
                  }))}
                  value={filters.cityId}
                  onChange={(val) => updateFilter('cityId', val)}
                />
              )}

              {/* Rental Date Range */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-navy">Дати оренди</label>
                <DateRangePicker
                  startDate={filters.startDate || ''}
                  endDate={filters.endDate || ''}
                  minDate={today}
                  onChange={(s, e) => {
                    updateFilter('startDate', s);
                    updateFilter('endDate', e);
                  }}
                />
              </div>

              {/* Brand Filter */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-navy">Марка</label>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {(referenceData?.brands || []).map((b) => (
                    <label key={b.id} className="flex items-center gap-2 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input
                          type="checkbox"
                          className="peer w-5 h-5 rounded border-gray-300 text-brand-accent focus:ring-brand-accent accent-brand-accent transition-all duration-200"
                          checked={filters.brandIds?.includes(b.id) || false}
                          onChange={() => toggleArrayFilter('brandIds', b.id)}
                        />
                        <div className="absolute inset-0 rounded bg-brand-accent/10 scale-0 peer-active:scale-150 transition-transform duration-300 pointer-events-none" />
                      </div>
                      <div className="flex items-center gap-2 flex-1">
                        {b.logoUrl && (
                          <img
                            src={b.logoUrl}
                            alt={b.name}
                            className="w-4 h-4 object-contain opacity-70 group-hover:opacity-100 transition-opacity"
                          />
                        )}
                        <span className="text-sm text-gray-600 group-hover:text-brand-navy transition-colors">
                          {b.name}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Model Filter */}
              {(referenceData?.models || []).length > 0 && (
                <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                  <label className="text-sm font-semibold text-brand-navy">Модель</label>
                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar border-l-2 border-brand-accent/10 pl-2">
                    {referenceData.models.map((m) => (
                      <label key={m.id} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          className="w-5 h-5 rounded border-gray-300 text-brand-accent focus:ring-brand-accent accent-brand-accent transition-all duration-200 hover:scale-110 checked:scale-100"
                          checked={filters.modelIds?.includes(m.id) || false}
                          onChange={() => toggleArrayFilter('modelIds', m.id)}
                        />
                        <span className="text-sm text-gray-600 group-hover:text-brand-navy transition-colors">
                          {m.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Car Type Filter */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-navy">Тип кузова</label>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {(referenceData?.types || []).map((t) => (
                    <label key={t.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent accent-brand-accent transition-all duration-200 hover:scale-110 checked:scale-100"
                        checked={filters.typeIds?.includes(t.id) || false}
                        onChange={() => toggleArrayFilter('typeIds', t.id)}
                      />
                      <span className="text-sm text-gray-600 group-hover:text-brand-navy transition-colors">
                        {t.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <PriceRangeInput
                minPrice={filters.minPrice}
                maxPrice={filters.maxPrice}
                onChange={updateFilter as any}
              />

              {/* Engine Capacity Range */}
              <PriceRangeInput
                label="Об'єм двигуна (л)"
                minPrice={filters.minEngineCapacity}
                maxPrice={filters.maxEngineCapacity}
                onChange={(key, val) =>
                  updateFilter(key === 'minPrice' ? 'minEngineCapacity' : 'maxEngineCapacity', val)
                }
              />

              {/* Fuel Type Filter */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-navy">Тип палива</label>
                <div className="flex flex-col gap-2">
                  {(referenceData?.fuelTypes || []).map((f) => (
                    <label key={f.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent accent-brand-accent transition-all duration-200 hover:scale-110 checked:scale-100"
                        checked={filters.fuelTypeIds?.includes(f.id) || false}
                        onChange={() => toggleArrayFilter('fuelTypeIds', f.id)}
                      />
                      <span className="text-sm text-gray-600 group-hover:text-brand-navy transition-colors">
                        {f.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Transmission Filter */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-brand-navy">Коробка передач</label>
                <div className="flex flex-col gap-2">
                  {(referenceData?.transmissions || []).map((t) => (
                    <label key={t.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-brand-accent focus:ring-brand-accent accent-brand-accent transition-all duration-200 hover:scale-110 checked:scale-100"
                        checked={filters.transmissionTypeIds?.includes(t.id) || false}
                        onChange={() => toggleArrayFilter('transmissionTypeIds', t.id)}
                      />
                      <span className="text-sm text-gray-600 group-hover:text-brand-navy transition-colors">
                        {t.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Mobile Actions */}
              <div className="mt-auto lg:hidden pt-6 border-t border-gray-100 flex flex-col gap-3">
                <button
                  onClick={onCloseMobile}
                  className="w-full bg-brand-accent hover:bg-brand-accent-two text-white font-bold h-12 rounded-[12px] transition-colors"
                >
                  Показати результати
                </button>
                <button
                  onClick={clearFilters}
                  className="w-full bg-brand-light-gray hover:bg-gray-200 text-brand-navy font-bold h-12 rounded-[12px] transition-colors"
                >
                  Скинути фільтри
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
