import { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

export interface FilterState {
  cityId?: number;
  brandIds?: number[];
  modelIds?: number[];
  typeIds?: number[];
  fuelTypeIds?: number[];
  transmissionTypeIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  minEngineCapacity?: number;
  maxEngineCapacity?: number;
  popularSort?: 'viewsCount' | 'ordersCount';
  startDate?: string;
  endDate?: string;
}

export const useCarFilters = (
  initialFilters?: FilterState,
  lockedFilters?: (keyof FilterState)[],
) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Helper to get array from query param
  const getArrayParam = (key: string): number[] | undefined => {
    const vals = searchParams.getAll(key);
    if (vals.length === 0) return undefined;

    // Handle both ?key=1&key=2 and ?key=1,2
    const allVals = vals
      .flatMap((v) => v.split(','))
      .map(Number)
      .filter((n) => !isNaN(n));
    return allVals.length > 0 ? allVals : undefined;
  };

  // Initialize state from URL params, falling back to initialFilters
  const [filters, setFilters] = useState<FilterState>(() => {
    const initialState: FilterState = { ...initialFilters };

    const cityId = searchParams.get('cityId');
    if (cityId && !lockedFilters?.includes('cityId')) initialState.cityId = Number(cityId);

    const brandIds = getArrayParam('brandIds');
    if (brandIds && !lockedFilters?.includes('brandIds')) initialState.brandIds = brandIds;

    const modelIds = getArrayParam('modelIds');
    if (modelIds && !lockedFilters?.includes('modelIds')) initialState.modelIds = modelIds;

    const typeIds = getArrayParam('typeIds');
    if (typeIds && !lockedFilters?.includes('typeIds')) initialState.typeIds = typeIds;

    const fuelTypeIds = getArrayParam('fuelTypeIds');
    if (fuelTypeIds && !lockedFilters?.includes('fuelTypeIds'))
      initialState.fuelTypeIds = fuelTypeIds;

    const transmissionTypeIds = getArrayParam('transmissionTypeIds');
    if (transmissionTypeIds && !lockedFilters?.includes('transmissionTypeIds'))
      initialState.transmissionTypeIds = transmissionTypeIds;

    const minPrice = searchParams.get('minPrice');
    if (minPrice && !lockedFilters?.includes('minPrice')) initialState.minPrice = Number(minPrice);

    const maxPrice = searchParams.get('maxPrice');
    if (maxPrice && !lockedFilters?.includes('maxPrice')) initialState.maxPrice = Number(maxPrice);

    const minEngineCapacity = searchParams.get('minEngineCapacity');
    if (minEngineCapacity && !lockedFilters?.includes('minEngineCapacity'))
      initialState.minEngineCapacity = Number(minEngineCapacity);

    const maxEngineCapacity = searchParams.get('maxEngineCapacity');
    if (maxEngineCapacity && !lockedFilters?.includes('maxEngineCapacity'))
      initialState.maxEngineCapacity = Number(maxEngineCapacity);

    const popularSort = searchParams.get('popularSort');
    if (popularSort && (popularSort === 'viewsCount' || popularSort === 'ordersCount')) {
      initialState.popularSort = popularSort as any;
    }

    const startDate = searchParams.get('startDate');
    if (startDate && !lockedFilters?.includes('startDate')) initialState.startDate = startDate;

    const endDate = searchParams.get('endDate');
    if (endDate && !lockedFilters?.includes('endDate')) initialState.endDate = endDate;

    return initialState;
  });

  // Keep URL in sync with filters
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    let hasChanges = false;

    Object.entries(filters).forEach(([key, value]) => {
      // Don't update URL for locked filters
      if (lockedFilters?.includes(key as keyof FilterState)) return;

      if (Array.isArray(value)) {
        // Handle multi-value parameters (e.g. brandIds=1&brandIds=2)
        const currentVals = params.getAll(key);
        const nextVals = value.map(String);

        // Compare sorted arrays to check for equality
        if (JSON.stringify([...currentVals].sort()) !== JSON.stringify([...nextVals].sort())) {
          params.delete(key);
          nextVals.forEach((v) => params.append(key, v));
          hasChanges = true;
        }
      } else if (value !== undefined && value !== null && value !== '') {
        if (params.get(key) !== value.toString()) {
          params.set(key, value.toString());
          hasChanges = true;
        }
      } else if (params.has(key)) {
        params.delete(key);
        hasChanges = true;
      }
    });

    if (hasChanges) {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [filters, pathname, router, searchParams, lockedFilters]);

  const updateFilter = useCallback(
    (key: keyof FilterState, value: any) => {
      if (lockedFilters?.includes(key)) return;

      setFilters((prev) => ({
        ...prev,
        [key]: value === '' || (Array.isArray(value) && value.length === 0) ? undefined : value,
      }));
    },
    [lockedFilters],
  );

  const toggleArrayFilter = useCallback(
    (key: keyof FilterState, id: number) => {
      if (lockedFilters?.includes(key)) return;

      setFilters((prev) => {
        const currentArray = (prev[key] as number[]) || [];
        const isSelected = currentArray.includes(id);

        let nextArray: number[];
        if (isSelected) {
          nextArray = currentArray.filter((item) => item !== id);
        } else {
          nextArray = [...currentArray, id];
        }

        const newValue = nextArray.length > 0 ? nextArray : undefined;

        // If we are changing brands, we should probably clear specific models
        // unless we want to keep them (but usually they are brand-dependent)
        if (key === 'brandIds' && isSelected) {
          // One could add logic here to clear models that don't belong to remaining brands
        }

        return {
          ...prev,
          [key]: newValue,
        };
      });
    },
    [lockedFilters],
  );

  const clearFilters = useCallback(() => {
    setFilters((prev) => {
      const next: FilterState = {
        brandIds: undefined,
        modelIds: undefined,
        fuelTypeIds: undefined,
        transmissionTypeIds: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        minEngineCapacity: undefined,
        maxEngineCapacity: undefined,
        startDate: undefined,
        endDate: undefined,
      };
      // Preserve locked filters
      lockedFilters?.forEach((key) => {
        next[key] = prev[key] as any;
      });
      return next;
    });
  }, [lockedFilters]);

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const toggleMobileFilters = () => setIsMobileFiltersOpen((prev) => !prev);

  return {
    filters,
    updateFilter,
    toggleArrayFilter,
    clearFilters,
    isMobileFiltersOpen,
    toggleMobileFilters,
  };
};
