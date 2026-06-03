import { IPickupPoint } from '@/services/features/pickup-points.api';
import { ICity } from '@common/types';

export class LocationService {
  /**
   * Formats a display name for a city (e.g. adding "місто" or similar)
   */
  static formatCityName(name: string): string {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  /**
   * Formats pickup point address for display
   */
  static formatFullAddress(point: IPickupPoint): string {
    const cityStr = point.city?.name ? `${point.city.name}, ` : '';
    return `${cityStr}${point.address}`;
  }

  /**
   * Extracts lat/lng from mapLocation string (assuming "lat,lng" format)
   */
  static parseCoordinates(location?: string): { lat: number; lng: number } | null {
    if (!location) return null;
    const parts = location.split(',').map(p => parseFloat(p.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return { lat: parts[0], lng: parts[1] };
    }
    return null;
  }

  /**
   * Finds a city in a list by its slug or name
   */
  static findCityInList(cities: ICity[], search: string): ICity | undefined {
    const normalizedSearch = search.toLowerCase();
    return cities.find(c => 
      c.name.toLowerCase() === normalizedSearch || 
      c.id.toString() === normalizedSearch
    );
  }
}
