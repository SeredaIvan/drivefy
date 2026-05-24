import React from 'react';
import { getPopularCities } from '@/services/server/cities';
import { HeaderClient } from './HeaderClient';

export const Header: React.FC = async () => {
  // Direct server-side fetch (Next.js native fetch)
  const cities = await getPopularCities(5);

  return (
    <HeaderClient initialCities={cities} />
  );
};
