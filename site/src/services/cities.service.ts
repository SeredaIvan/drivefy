import { ICity } from '@common/types';
import { capitalize } from '@/common/utils/string.utils';

export const CitiesService = {
  /**
   * Sorts cities by their view count in descending order.
   */
  sortByPopularity(cities: ICity[]): ICity[] {
    return [...cities].sort((a, b) => b.viewsCount - a.viewsCount);
  },

  /**
   * Formats city name for display (e.g., ensuring proper capitalization if needed).
   */
  formatDisplayName(name: string): string {
    if (!name) return '';
    return capitalize(name.toLowerCase()) || '';
  },

  /**
   * Filters cities based on a search string.
   */
  filterBySearch(cities: ICity[], search: string): ICity[] {
    const term = search.toLowerCase().trim();
    if (!term) return cities;
    return cities.filter((city) => city.name.toLowerCase().includes(term));
  },

  /**
   * Returns a simplified object for dropdown components.
   */
  toDropdownOptions(cities: ICity[]) {
    return cities.map((city) => ({
      label: city.name,
      value: city.id,
      href: `/rent/${city.name.toLowerCase()}`
    }));
  }
};
