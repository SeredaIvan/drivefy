import centersData from './geocodingService/centers.json';
import citiesData from './geocodingService/cities.json';
import regionsData from './geocodingService/regions.json';
import { capitalize } from '@/common/utils/string.utils';

export interface CityData {
  ua: string;
  en: string;
}

const ALL_CITIES_MAP = new Map<string, string>(); // EN -> UA and UA -> EN for fast lookup

const initializeMaps = () => {
  if (ALL_CITIES_MAP.size > 0) return;
  
  const allData = [
    ...(centersData as [string, string][]),
    ...(citiesData as [string, string][]),
    ...(regionsData as [string, string][])
  ];

  allData.forEach(([ua, en]) => {
    ALL_CITIES_MAP.set(ua.toLowerCase().trim(), en.toLowerCase().trim());
    ALL_CITIES_MAP.set(en.toLowerCase().trim(), ua.toLowerCase().trim());
  });
};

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
   * Fast lookup of Ukrainian name by Latin name
   */
  findUkrainianName(latinName: string): string | undefined {
    if (!latinName) return undefined;
    initializeMaps();
    const uaName = ALL_CITIES_MAP.get(latinName.toLowerCase().trim());
    return uaName ? capitalize(uaName) : undefined;
  },

  /**
   * Fast lookup of Latin name by Ukrainian name
   */
  findLatinName(uaName: string): string | undefined {
    if (!uaName) return undefined;
    initializeMaps();
    const latinName = ALL_CITIES_MAP.get(uaName.toLowerCase().trim());
    return latinName ? capitalize(latinName) : undefined;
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
