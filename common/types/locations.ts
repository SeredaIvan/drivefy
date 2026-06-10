export interface IPickupPoint {
  id: number;
  name: string;
  address: string;
  cityId?: number;
  city?: { name: string };
  mapLocation?: string;
  isSalon?: boolean;
  phone?: string;
}
