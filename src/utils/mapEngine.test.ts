import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOWMAN_STOPS, THEATRES } from '../data/theatresData';
import {
  clusterVenuesByZoom,
  computeRouteSegments,
  filterTheatres,
  getVenueCountsByCity,
  haversineKm,
} from './mapEngine';

test('haversineKm computes realistic Bristol to London distance', () => {
  const km = haversineKm(51.4535, -2.5966, 51.5129, -0.1203);
  assert.ok(km > 165 && km < 180, `Expected ~171km, got ${km}`);
});

test('computeRouteSegments returns N-1 ordered segments for Greatest Showman stops', () => {
  const segments = computeRouteSegments(SHOWMAN_STOPS);
  assert.equal(segments.length, SHOWMAN_STOPS.length - 1);
  assert.equal(segments[0].fromId, 'showman-bristol');
  assert.equal(segments[0].toId, 'showman-drury-lane');
  assert.ok(segments[0].distanceKm > 150);
});

test('clusterVenuesByZoom keeps all London theatres unclustered at street zoom 15+', () => {
  const london = THEATRES.filter((t) => t.cityId === 'london');
  const streetLevel = clusterVenuesByZoom(london, 15);
  assert.equal(streetLevel.length, london.length);
  assert.ok(streetLevel.every((c) => !c.isCluster));
});

test('clusterVenuesByZoom clusters dense venues at world zoom 4', () => {
  const worldClusters = clusterVenuesByZoom(THEATRES, 4);
  assert.ok(worldClusters.length < THEATRES.length);
  const totalVenuesPreserved = worldClusters.reduce((sum, c) => sum + c.venues.length, 0);
  assert.equal(totalVenuesPreserved, THEATRES.length);
});

test('filterTheatres filters accurately by city, category, search query, and favorites', () => {
  const munichOpera = filterTheatres(THEATRES, {
    cityId: 'munich',
    category: 'opera',
    query: '',
  });
  assert.ok(munichOpera.length >= 2);
  assert.ok(munichOpera.every((v) => v.cityId === 'munich' && v.category === 'opera'));

  const wickedSearch = filterTheatres(THEATRES, {
    cityId: 'world',
    category: 'all',
    query: '魔法坏女巫',
  });
  assert.equal(wickedSearch.length, 2); // London Apollo Victoria + NYC Gershwin

  const favFiltered = filterTheatres(THEATRES, {
    cityId: 'world',
    category: 'all',
    query: '',
    onlyFavorites: true,
    favoriteIds: ['lon-sondheim'],
  });
  assert.equal(favFiltered.length, 1);
  assert.equal(favFiltered[0].id, 'lon-sondheim');
});

test('getVenueCountsByCity accounts for every theatre', () => {
  const counts = getVenueCountsByCity(THEATRES);
  assert.equal(counts.world, THEATRES.length);
  assert.equal(
    counts.london + counts.munich + counts.milan + counts.paris + counts.newyork + counts.tokyo,
    THEATRES.length
  );
});
