import type { SavedItineraryItem } from '../types/theatre';

const ITINERARY_KEY = 'theatre_atlas_itinerary_v1';
const FAVORITE_THEATRES_KEY = 'theatre_atlas_favorite_theatres_v1';
const VISITED_THEATRES_KEY = 'theatre_atlas_visited_theatres_v1';

export function loadItinerary(): SavedItineraryItem[] {
  try {
    const raw = window.localStorage.getItem(ITINERARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveItinerary(items: SavedItineraryItem[]): void {
  try {
    window.localStorage.setItem(ITINERARY_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function loadStringList(key: 'favorites' | 'visited'): string[] {
  const storageKey = key === 'favorites' ? FAVORITE_THEATRES_KEY : VISITED_THEATRES_KEY;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveStringList(key: 'favorites' | 'visited', ids: string[]): void {
  const storageKey = key === 'favorites' ? FAVORITE_THEATRES_KEY : VISITED_THEATRES_KEY;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}
