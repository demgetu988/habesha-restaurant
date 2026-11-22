import { useEffect, useState } from 'react';
import { roomBookingService } from '../services/roomBookingService';

// Returns { 'Single Room': { available: true, left: 2 }, ... }. Empty if the server cannot answer.
export const useTodayAvailability = (names) => {
  const key = names.join('|');
  const [map, setMap] = useState({});

  useEffect(() => {
    if (!key || typeof roomBookingService.today !== 'function') return undefined;
    let cancelled = false;
    Promise.resolve()
      .then(() => roomBookingService.today(key.split('|')))
      .then((r) => {
        if (!cancelled && r && typeof r === 'object') setMap(r);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key]);

  return map;
};