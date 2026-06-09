'use client';

import { useEffect } from 'react';
import { useTrackCarViewMutation } from '../api/cars.api';

// One view per car per browser window per hour.
const TTL_MS = 60 * 60 * 1000;

export function ViewTracker({ carId }: { carId: string }) {
  const [trackView] = useTrackCarViewMutation();

  useEffect(() => {
    const key = `viewed_car_${carId}`;
    const last = localStorage.getItem(key);
    const now = Date.now();

    if (last && now - Number(last) < TTL_MS) return;

    trackView(carId)
      .unwrap()
      .then(() => localStorage.setItem(key, String(now)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carId]);

  return null;
}
