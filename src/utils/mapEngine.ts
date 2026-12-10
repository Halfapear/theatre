import type {
  CityId,
  ShowmanStop,
  TheatreCategory,
  TheatreVenue,
} from '../types/theatre';

export interface MapClusterItem {
  id: string;
  lat: number;
  lng: number;
  isCluster: boolean;
  venues: TheatreVenue[];
}

/**
 * Haversine distance in kilometers between two lat/lng points.
 */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Computes segment distances between consecutive Showman tour stops.
 */
export function computeRouteSegments(stops: ShowmanStop[]): Array<{
  fromId: string;
  toId: string;
  distanceKm: number;
}> {
  const segments: Array<{ fromId: string; toId: string; distanceKm: number }> = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    segments.push({
      fromId: a.id,
      toId: b.id,
      distanceKm: haversineKm(a.lat, a.lng, b.lat, b.lng),
    });
  }
  return segments;
}

/**
 * Filters theatres by selected city, category, favorites flag, and free-text query.
 */
export function filterTheatres(
  venues: TheatreVenue[],
  options: {
    cityId: CityId;
    category: TheatreCategory | 'all';
    query: string;
    onlyFavorites?: boolean;
    favoriteIds?: string[];
  }
): TheatreVenue[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const favSet = new Set(options.favoriteIds ?? []);

  return venues.filter((venue) => {
    if (options.cityId !== 'world' && venue.cityId !== options.cityId) {
      return false;
    }
    if (options.category !== 'all' && venue.category !== options.category) {
      return false;
    }
    if (options.onlyFavorites && !favSet.has(venue.id)) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        venue.name,
        venue.nameZh,
        venue.currentShow ?? '',
        venue.currentShowZh ?? '',
        venue.address,
        venue.categoryLabel,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Anitabi-inspired responsive marker clustering based on current Leaflet zoom level.
 * At high street-level zoom (>= 15), markers stay unclustered so dense West End venues remain individually clickable.
 * At lower city/world zooms, nearby venues smoothly coalesce into numbered cluster hubs.
 */
export function clusterVenuesByZoom(
  venues: TheatreVenue[],
  zoom: number
): MapClusterItem[] {
  if (venues.length === 0) return [];

  if (zoom >= 15) {
    return venues.map((venue) => ({
      id: venue.id,
      lat: venue.lat,
      lng: venue.lng,
      isCluster: false,
      venues: [venue],
    }));
  }

  // Degree threshold scales inversely with zoom level
  const thresholdDeg =
    zoom <= 4
      ? 2.2
      : zoom <= 7
        ? 0.45
        : zoom <= 10
          ? 0.12
          : zoom <= 12
            ? 0.03
            : zoom === 13
              ? 0.012
              : 0.0045;

  const visited = new Set<string>();
  const clusters: MapClusterItem[] = [];

  for (const seed of venues) {
    if (visited.has(seed.id)) continue;
    visited.add(seed.id);

    const group: TheatreVenue[] = [seed];
    for (const candidate of venues) {
      if (visited.has(candidate.id)) continue;
      const dLat = Math.abs(seed.lat - candidate.lat);
      const dLng = Math.abs(seed.lng - candidate.lng);
      if (Math.hypot(dLat, dLng) <= thresholdDeg) {
        visited.add(candidate.id);
        group.push(candidate);
      }
    }

    const avgLat = group.reduce((sum, v) => sum + v.lat, 0) / group.length;
    const avgLng = group.reduce((sum, v) => sum + v.lng, 0) / group.length;

    clusters.push({
      id: group.length === 1 ? group[0].id : `cluster-${group.map((g) => g.id).join('_')}`,
      lat: avgLat,
      lng: avgLng,
      isCluster: group.length > 1,
      venues: group,
    });
  }

  return clusters;
}

export function getVenueCountsByCity(venues: TheatreVenue[]): Record<CityId, number> {
  const counts: Record<CityId, number> = {
    world: venues.length,
    london: 0,
    munich: 0,
    milan: 0,
    paris: 0,
    newyork: 0,
    tokyo: 0,
  };
  for (const v of venues) {
    counts[v.cityId] += 1;
  }
  return counts;
}
