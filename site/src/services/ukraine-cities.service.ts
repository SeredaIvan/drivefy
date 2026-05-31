import centersData from './geocodingService/centers.json';
import citiesData from './geocodingService/cities.json';
import regionsData from './geocodingService/regions.json';

export interface CityData {
  ua: string;
  en: string;
}

export const UkraineCitiesService = {
  /**
   * Returns regional centers (обласні центри)
   */
  getRegionalCenters(): CityData[] {
    return (centersData as [string, string][]).map(([ua, en]) => ({ ua, en }));
  },

  /**
   * Returns all cities from cities.json
   */
  getAllCities(): CityData[] {
    return (citiesData as [string, string][]).map(([ua, en]) => ({ ua, en }));
  },

  /**
   * Returns regions (області)
   */
  getRegions(): CityData[] {
    return (regionsData as [string, string][]).map(([ua, en]) => ({ ua, en }));
  },

  /**
   * Returns combined sorted list of regional centers and other cities (excluding regions/oblasts)
   */
  getSortedCities(): CityData[] {
    const centers = this.getRegionalCenters();
    const otherCities = this.getAllCities();
    
    // Combine and deduplicate by Ukrainian name
    const allMap = new Map<string, CityData>();
    [...centers, ...otherCities].forEach(city => {
      if (!allMap.has(city.ua)) {
        allMap.set(city.ua, city);
      }
    });
    
    return Array.from(allMap.values()).sort((a, b) => a.ua.localeCompare(b.ua, 'uk'));
  },

  /**
   * Returns Ukrainian names only
   */
  getUaNames(includeAll = false): string[] {
    const data = includeAll ? citiesData : centersData;
    return (data as [string, string][]).map(([ua]) => ua);
  },

  /**
   * Returns English names only
   */
  getEnNames(includeAll = false): string[] {
    const data = includeAll ? citiesData : centersData;
    return (data as [string, string][]).map(([, en]) => en);
  }
};
