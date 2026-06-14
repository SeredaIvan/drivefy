import { MetadataRoute } from 'next';
import { getCars } from '@/services/server/cars';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://drivefy.com.ua';

  let carsData;
  try {
    carsData = await getCars({ limit: 1000, status: 'available' });
  } catch (error) {
    console.error('Failed to fetch cars for sitemap:', error);
  }

  const carUrls: MetadataRoute.Sitemap = (carsData?.items || []).map((car) => ({
    url: `${baseUrl}/cars/${car.id}`,
    lastModified: car.updatedAt ? new Date(car.updatedAt) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/rent`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/partners/owners`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...carUrls,
  ];
}