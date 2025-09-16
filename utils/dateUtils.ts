import type { Day } from '../types';

export const dayAbbreviations: Day[] = ['D', 'L', 'M', 'X', 'J', 'V', 'S']; // Index 0 = Sunday

/**
 * Generates a 'YYYY-MM-DD' key from a Date object, using the local timezone.
 * This is crucial for correctly identifying days regardless of the user's location.
 * @param date The date to convert.
 * @returns A string in 'YYYY-MM-DD' format.
 */
export const getLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
