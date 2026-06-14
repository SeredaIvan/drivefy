import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/workspace/',
        '/account/',
        '/login/',
        '/register/',
        '/api/',
        '/not-found',
        '/error',
      ],
    },
    sitemap: 'https://drivefy.cfd//sitemap.xml',
  };
}