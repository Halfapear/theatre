import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILT_IN_SPECIALS, HAMILTON_STOPS } from '../data/specialsRegistry';
import { computeRouteSegments } from './mapEngine';
import {
  SAMPLE_SPECIAL_JSON,
  createCustomTourSpecial,
  getAllSpecials,
  parseImportedSpecialJson,
} from './specialsEngine';

test('BUILT_IN_SPECIALS includes Showman, Hamilton, and Oxford Course with distinct art themes', () => {
  const ids = BUILT_IN_SPECIALS.map((s) => s.id);
  assert.deepEqual(ids, ['showman', 'hamilton', 'oxford-course']);

  const hamilton = BUILT_IN_SPECIALS.find((s) => s.id === 'hamilton')!;
  assert.equal(hamilton.theme.fontStyle, 'hamilton');
  assert.equal(hamilton.stops?.length, 5);
  assert.equal(hamilton.linkedOxfordShowId, 'hamilton');

  const segments = computeRouteSegments(HAMILTON_STOPS);
  assert.equal(segments.length, 4);
  // NYC Trinity to London Victoria Palace is transatlantic (~5570 km)
  assert.ok(segments[2].distanceKm > 5000);
});

test('createCustomTourSpecial generates a valid custom special merged into getAllSpecials', () => {
  const custom = createCustomTourSpecial({
    titleZh: '剧院魅影 · 巴黎与伦敦',
    titleEn: 'The Phantom of the Opera',
    subtitle: '从加尼叶歌剧院地下湖到国王陛下剧院。',
    themePresetId: 'midnightOpera',
    cityZh: '伦敦西区',
    countryZh: '英国',
    venue: "His Majesty's Theatre",
    venueZh: '国王陛下剧院',
    lat: 51.5082,
    lng: -0.1317,
    dateRange: '1986 – 驻演至今',
    ticketRange: '£30–145',
  });

  assert.equal(custom.isCustom, true);
  assert.equal(custom.stops?.length, 1);
  assert.equal(custom.theme.id, 'midnightOpera');

  const merged = getAllSpecials([custom]);
  assert.equal(merged.length, BUILT_IN_SPECIALS.length + 1);
});

test('parseImportedSpecialJson validates sample JSON and rejects malformed payloads', () => {
  const ok = parseImportedSpecialJson(SAMPLE_SPECIAL_JSON);
  assert.equal(ok.error, undefined);
  assert.ok(ok.special);
  assert.equal(ok.special.id, 'wicked-tour');
  assert.equal(ok.special.stops?.length, 2);

  const badSyntax = parseImportedSpecialJson('{not valid json');
  assert.ok(badSyntax.error);

  const missingStops = parseImportedSpecialJson(
    JSON.stringify({ id: 'empty', kind: 'show-tour', titleZh: '空', titleEn: 'Empty', stops: [] })
  );
  assert.ok(missingStops.error);
});
