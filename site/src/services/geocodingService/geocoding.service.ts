import centersData from './centers.json';
import citiesData from './cities.json';
import regionsData from './regions.json';
import { capitalize } from '@/common/utils/string.utils';

export interface GeocodingResult {
  label: string;
  value: string; // "lat, lng"
  city?: string;
  name?: string;
  street?: string;
  housenumber?: string;
  postcode?: string;
  country?: string;
  type?: string;
}

/**
 * Singleton storage for geographic lookups
 */
class GeoRegistry {
  private static instance: GeoRegistry;
  
  public readonly centersMap: Map<string, string>;
  public readonly citiesMap: Map<string, string>;
  public readonly regionsMap: Map<string, string>;

  public readonly centralCities: Set<string>;
  public readonly regionalCities: Set<string>;

  private constructor() {
    const normalize = (data: [string, string][]) => 
      new Map(data.map(([k, v]) => [ v.toLowerCase().trim(),k.toLowerCase().trim(),]));

    this.centersMap = normalize(centersData as [string, string][]);
    this.citiesMap = normalize(citiesData as [string, string][]);
    this.regionsMap = normalize(regionsData as [string, string][]);

    this.centralCities = new Set([
      ...Array.from(this.centersMap.keys()),
      ...Array.from(this.centersMap.values()).map(s => s.toLowerCase())
    ]);

    this.regionalCities = new Set([
      ...Array.from(this.citiesMap.keys()),
      ...Array.from(this.citiesMap.values()).map(s => s.toLowerCase())
    ]);
  }

  public isCityAllowed(name: string): boolean {
    const lower = name.toLowerCase().trim();
    return this.centralCities.has(lower) || this.regionalCities.has(lower);
  }

  public static getInstance(): GeoRegistry {
    if (!GeoRegistry.instance) {
      GeoRegistry.instance = new GeoRegistry();
    }
    return GeoRegistry.instance;
  }
  /**
   * Fast lookup in centers first, then cities
   */
  public findUkrainianName(latinName: string): string | undefined {
    if (!latinName) return undefined;
    const notRawLatinName = latinName.toLowerCase()

    const result =
      this.centersMap.get(notRawLatinName) ||
      this.citiesMap.get(notRawLatinName) ||
      this.regionsMap.get(notRawLatinName);

    if (result) return capitalize(result);

    // Fallback: partial match for POIs (Zhytomyr Airport -> Житомир Airport)
    for (const [lat, ukr] of this.centersMap) {
      if (notRawLatinName.includes(lat)) return notRawLatinName.toLowerCase().replace(lat, ukr);
    }

    return undefined;
  }
}

const geoRegistry = GeoRegistry.getInstance();

class GeocodingService {
  private readonly baseUrl = 'https://photon.komoot.io/api/';

  /**
   * 🔎 General search (streets, POI, etc.)
   * Restrict to Ukraine.
   */
  async search(query: string, limit = 10): Promise<GeocodingResult[]> {
    if (!query || query.length < 3) return [];

    try {
      // Adding location bias or country filter if the instance supports it.
      // photon.komoot.io supports filtering by country via bbox or OSM tags, 
      // but some mirrors use &countrycode=UA.
      const url =
          `${this.baseUrl}?q=${encodeURIComponent(query)}` +
          `&limit=${limit * 2}` + // Get more to allow filtering/dedupe
          `&countrycode=UA`; 

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Photon error: ${res.status}`);

      const data = await res.json();
      return this.mapPhotonToResults(data);
    } catch (e) {
      console.error('Geocoding search failed:', e);
      return [];
    }
  }

  /**
   * 🏙 Cities only
   */
  async searchCities(query: string, limit = 5): Promise<GeocodingResult[]> {
    if (!query || query.length < 2) return [];

    try {
      const url =
          `${this.baseUrl}?q=${encodeURIComponent(query)}` +
          `&limit=${limit * 3}` +
          `&countrycode=UA` +
          `&osm_tag=place`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Photon error: ${res.status}`);
      const data = await res.json();



      return this.mapPhotonToResults({ features: data });
    } catch (e) {
      console.error('City search failed:', e);
      return [];
    }
  }

  /**
   * Core mapper with Deduplication
   */
  private mapPhotonToResults(data: any): GeocodingResult[] {
    if (!data?.features) return [];

    const unique = new Map<string, GeocodingResult>();
    console.log(data)
    data.features.forEach((f: any) => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;

      // Filter out non-UA results if countrycode is present (double-check)
      if (p.countrycode && p.countrycode !== 'UA') return;
      if (p.type && p.type === 'other'||p.type === 'district'||p.type==='state'||p.type==='village') return;

      const rawCity = p.city || p.town || p.village;

      const city = this.normalizeCity(rawCity);
      if (!city) return;

      const street = p.street || p.name || '';
      const house = p.housenumber || '';
      
      const label = this.buildLabel({ city, street, house, country: p.country });

      const result: GeocodingResult = {
        label,
        value: `${lat}, ${lng}`,
        city,
        name: p.name,
        street,
        housenumber: house,
        postcode: p.postcode,
        country: (p.country === 'Ukraine' || p.countrycode === 'UA') ? 'Україна' : p.country,
        type: p.type,
      };


      // Deduplicate by simplified coordinates (4 decimal places ~11m precision)
      const key = `${lat.toFixed(4)}-${lng.toFixed(4)}`;
      if (!unique.has(key)) {
        unique.set(key, result);
      }
    });

    return Array.from(unique.values());
  }

  /**
   * 🇺🇦 City normalizer
   */
  private normalizeCity(name?: string): string | undefined {
    if (!name) return undefined;
    const ukrName = geoRegistry.findUkrainianName(name);
    if (ukrName) return ukrName;

    if (geoRegistry.isCityAllowed(name)) {
      return capitalize(name.toLowerCase());
    }

    return undefined;
  }

  /**
   * 🧾 Label builder (strict UX)
   * Pattern: "street housenumber, city, country"
   */
  private buildLabel({
                       city,
                       street,
                       house,
                       country,
                     }: {
    city?: string;
    street?: string;
    house?: string;
    country?: string;
  }) {
    const isUkraine = country === 'Ukraine' || country === 'Україна';
    const streetPart = [street, house].filter(Boolean).join(' ');
    const translatedCountry = isUkraine ? 'Україна' : country;

    return [streetPart, city, translatedCountry].filter(Boolean).join(', ');
  }
}

export const geocodingService = new GeocodingService();