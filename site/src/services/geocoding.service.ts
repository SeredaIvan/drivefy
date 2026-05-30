export interface GeocodingResult {
  label: string;
  value: string; // "lat, lng"
  city?: string;
  name?: string;
  street?: string;
  housenumber?: string;
  postcode?: string;
  country?: string;
  type?: string; // 'city', 'street', etc.
}

class GeocodingService {
  private readonly baseUrl = 'https://photon.komoot.io/api/';

  /**
   * Search for any location (streets, points of interest, etc.)
   */
  async search(query: string, limit = 10): Promise<GeocodingResult[]> {
    if (!query || query.length < 3) return [];

    try {
      const url = `${this.baseUrl}?q=${encodeURIComponent(query)}&limit=${limit}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Photon API error: ${response.status}`);
      }

      const data = await response.json();
      return this.mapPhotonToResults(data);
    } catch (error) {
      console.error('Geocoding search failed:', error);
      return [];
    }
  }

  /**
   * Specifically search for cities/towns
   */
  async searchCities(query: string, limit = 5): Promise<GeocodingResult[]> {
    if (!query || query.length < 2) return [];

    try {
      // Add OSM tag filters for cities
      const url = `${this.baseUrl}?q=${encodeURIComponent(query)}&limit=${limit}&osm_tag=place:city&osm_tag=place:town`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Photon API error: ${response.status}`);
      }

      const data = await response.json();
      return this.mapPhotonToResults(data);
    } catch (error) {
      console.error('City geocoding search failed:', error);
      return [];
    }
  }

  /**
   * Reverse geocoding: get address from coordinates
   */
  async reverse(lat: number, lng: number): Promise<GeocodingResult | null> {
    try {
      // Photon doesn't have a great reverse API, using Nominatim as fallback/primary for reverse
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&accept-language=uk`
      );
      const data = await response.json();
      
      if (!data || !data.address) return null;

      const p = data.address;
      const city = p.city || p.town || p.village || p.suburb || '';
      const road = p.road || '';
      const houseNumber = p.house_number || '';
      const fullAddress = `${road}${houseNumber ? ' ' + houseNumber : ''}`.trim();

      return {
        label: data.display_name,
        value: `${lat}, ${lng}`,
        city,
        street: road,
        housenumber: houseNumber,
        country: p.country,
      };
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      return null;
    }
  }

  private mapPhotonToResults(data: any): GeocodingResult[] {
    if (!data || !data.features) return [];

    return data.features.map((feature: any) => {
      const p = feature.properties;
      const coords = feature.geometry.coordinates; // [lng, lat]
      
      const parts = [
        p.city || p.town || p.village,
        p.street || p.name,
        p.housenumber
      ].filter(Boolean);
      
      const label = `${parts.join(', ')}${p.country ? ` (${p.country})` : ''}`;

      return {
        label,
        value: `${coords[1]}, ${coords[0]}`,
        city: p.city || p.town || p.village,
        name: p.name,
        street: p.street,
        housenumber: p.housenumber,
        postcode: p.postcode,
        country: p.country,
        type: p.type,
      };
    });
  }
}

export const geocodingService = new GeocodingService();
