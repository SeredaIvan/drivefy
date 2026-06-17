export enum RentCarCategory {
  ECONOMY = 'economy',
  BUSINESS = 'business',
  PREMIUM = 'premium',
  /*  MINIVAN = 'minivan',
  MICROBUS = 'microbus',*/
}

export interface IRentCarCategoryInfo {
  id: RentCarCategory;
  name: string;
  minPrice?: number;
  maxPrice?: number;
  typeIds?: number[]; // Mapping to backend car type IDs if needed
}

export const RENT_CAR_CATEGORIES: Record<RentCarCategory, IRentCarCategoryInfo> = {
  [RentCarCategory.ECONOMY]: {
    id: RentCarCategory.ECONOMY,
    name: 'Економ',
    maxPrice: 30,
  },
  [RentCarCategory.BUSINESS]: {
    id: RentCarCategory.BUSINESS,
    name: 'Бізнес',
    minPrice: 31,
    maxPrice: 80,
  },
  [RentCarCategory.PREMIUM]: {
    id: RentCarCategory.PREMIUM,
    name: 'Преміум',
    minPrice: 81,
  },
  /*  [RentCarCategory.MINIVAN]: {
    id: RentCarCategory.MINIVAN,
    name: 'Мінівен',
    // Could also filter by typeId if backend has one for minivan
  },
  [RentCarCategory.MICROBUS]: {
    id: RentCarCategory.MICROBUS,
    name: 'Мікроавтобус',
  },*/
};
