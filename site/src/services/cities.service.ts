import { ICity } from '@common/types';
import { capitalize } from '@/common/utils/string.utils';
import { UkraineCitiesService } from './ukraine-cities.service';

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
   * Uses Latin names for URLs if available for better SEO.
   */
  toDropdownOptions(cities: ICity[]) {
    return cities.map((city) => {
      const latinName = UkraineCitiesService.findLatinName(city.name);
      // We still encode it, but Latin names usually don't change much
      const slug = latinName || city.name.toLowerCase();
      
      return {
        label: city.name,
        value: city.id,
        href: `/rent/${encodeURIComponent(slug)}`
      };
    });
  },

  /**
   * Finds a city in the list by either Ukrainian or Latin name.
   * Handles URL-encoded names and different languages.
   */
  findCityInList(cities: ICity[], searchName: string): ICity | undefined {
    if (!searchName) return undefined;
    
    // 1. Decode and normalize search term
    const decodedSearch = decodeURIComponent(searchName).toLowerCase().trim();
    
    // 2. Try direct match (usually Ukrainian in DB)
    let city = cities.find(c => c.name.toLowerCase().trim() === decodedSearch);
    
    if (!city) {
      // 3. Try match by Latin translation (if search was Ukrainian but DB has Latin - unlikely here but for completeness)
      // or if search was Latin and DB has Ukrainian
      const uaTranslation = UkraineCitiesService.findUkrainianName(decodedSearch);
      if (uaTranslation) {
        city = cities.find(c => c.name.toLowerCase().trim() === uaTranslation.toLowerCase());
      }
    }
    
    // 4. Try reverse translation (in case search was Ukrainian but we want to be sure)
    if (!city) {
      const enTranslation = UkraineCitiesService.findLatinName(decodedSearch);
      if (enTranslation) {
        city = cities.find(c => c.name.toLowerCase().trim() === enTranslation.toLowerCase());
      }
    }
    
    return city;
  }
};
