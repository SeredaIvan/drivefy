import type { ICar } from '@/common/types/cars';
import type { ICompany } from '@/common/types/companies';
import type { IReview } from '@/services/server/reviews';

/**
 * Lightweight fixture factories. We only fill fields the components actually
 * read, then cast to the full type — the cast keeps test call-sites tidy
 * without forcing every unrelated field to be present.
 */

export const makeCar = (overrides: Partial<ICar> = {}): ICar =>
  ({
    id: 'car-1',
    year: 2022,
    dailyPrice: '49.50',
    averageRating: 4.6,
    images: ['/uploads/cars/a.jpg', '/uploads/cars/b.jpg'],
    carBrand: { id: 1, name: 'Toyota' },
    carModel: { id: 1, name: 'Corolla', brandId: 1 },
    fuelType: { id: 1, name: 'Бензин' },
    transmissionType: { id: 1, name: 'Автомат' },
    engineCapacity: '1.8',
    pickupPoint: {
      id: 10,
      address: 'вул. Хрещатик 1',
      city: { id: 1, name: 'Київ' },
    },
    ...overrides,
  }) as unknown as ICar;

export const makeReview = (overrides: Partial<IReview> = {}): IReview => ({
  id: 1,
  rating: 5,
  comment: 'Чудовий автомобіль!',
  date: '2026-01-15T10:00:00.000Z',
  author: { name: 'Іван', surname: 'Петренко' },
  ...overrides,
});

export const makeCompany = (overrides: Partial<ICompany> = {}): ICompany =>
  ({
    id: 1,
    name: 'Drivefy Rent',
    address: 'вул. Банкова 5, Київ',
    phone: '+380501234567',
    email: 'info@drivefy.test',
    ...overrides,
  }) as unknown as ICompany;

export interface MakeRentalOverrides {
  // loose shape — RentalSuccessDetails reads a subset of IRental
  [key: string]: unknown;
}

export const makeRental = (overrides: MakeRentalOverrides = {}) =>
  ({
    id: 42,
    carId: 'car-1',
    start_date: '2026-02-01T00:00:00.000Z',
    end_date: '2026-02-05T00:00:00.000Z',
    total_amount: '198.00',
    qrCode: 'data:image/png;base64,AAAA',
    status: 'active',
    car: {
      carBrand: { name: 'Toyota' },
      carModel: { name: 'Corolla' },
      pickupPoint: { id: 10, name: 'Центральний пункт', city: { name: 'Київ' } },
    },
    ...overrides,
  }) as never;

export const makeUser = (role = 'client', overrides: Record<string, unknown> = {}) =>
  ({
    id: 'user-1',
    email: 'user@drivefy.test',
    name: 'Іван',
    surname: 'Петренко',
    role,
    ...overrides,
  }) as never;
