import test from 'node:test';
import assert from 'node:assert/strict';
import { OXFORD_SCHEDULE_DAYS, OXFORD_SHOWS } from '../data/oxfordCourseData';
import {
  DEFAULT_SCHEDULE_FILTER,
  evaluatePerformanceConflict,
  exportItineraryToMarkdown,
  filterOxfordSchedule,
  summarizeItinerary,
} from './scheduleEngine';

test('Cambridge Excursion day blocks all performances', () => {
  const cambridgeDay = OXFORD_SCHEDULE_DAYS.find((d) => d.date === '2027-01-27');
  assert.ok(cambridgeDay);
  assert.ok(cambridgeDay.evening.length > 0);

  const conflict = evaluatePerformanceConflict(cambridgeDay, cambridgeDay.evening[0]);
  assert.equal(conflict.severity, 'blocked');
});

test('Free Sunday and Final Check-Out Day have no conflict', () => {
  const sunday = OXFORD_SCHEDULE_DAYS.find((d) => d.date === '2027-01-24')!;
  const finalDay = OXFORD_SCHEDULE_DAYS.find((d) => d.date === '2027-02-03')!;

  assert.equal(evaluatePerformanceConflict(sunday, sunday.matinee[0]).severity, 'none');
  assert.equal(evaluatePerformanceConflict(finalDay, finalDay.matinee[0]).severity, 'none');
  assert.equal(evaluatePerformanceConflict(finalDay, finalDay.evening[0]).severity, 'none');
});

test('conflictFreeOnly filter removes blocked Cambridge performances and standard weekday matinees', () => {
  const filtered = filterOxfordSchedule(
    OXFORD_SCHEDULE_DAYS,
    OXFORD_SHOWS,
    { ...DEFAULT_SCHEDULE_FILTER, conflictFreeOnly: true },
    new Set()
  );

  const cambridge = filtered.find((d) => d.date === '2027-01-27')!;
  assert.equal(cambridge.filteredMatinee.length, 0);
  assert.equal(cambridge.filteredEvening.length, 0);

  const finalDay = filtered.find((d) => d.date === '2027-02-03')!;
  assert.ok(finalDay.filteredMatinee.length > 0);
  assert.ok(finalDay.filteredEvening.length > 0);
});

test('maxPrice and showType filters work accurately', () => {
  const filtered = filterOxfordSchedule(
    OXFORD_SCHEDULE_DAYS,
    OXFORD_SHOWS,
    { ...DEFAULT_SCHEDULE_FILTER, showType: 'play', maxPrice: 35 },
    new Set()
  );

  for (const day of filtered) {
    for (const p of [...day.filteredMatinee, ...day.filteredEvening]) {
      assert.equal(OXFORD_SHOWS[p.showId].type, 'play');
      assert.ok(p.lowPrice <= 35);
    }
  }
});

test('summarizeItinerary calculates total budget, duplicate slots, and blocked conflicts', () => {
  const items = [
    {
      performanceId: '2027-01-24-mat-wicked',
      date: '2027-01-24',
      time: '14:30',
      slot: 'matinee' as const,
      showId: 'wicked',
      lowPrice: 28,
      addedAt: '2026-12-09T00:00:00Z',
    },
    {
      performanceId: '2027-01-24-mat-lion-king',
      date: '2027-01-24',
      time: '14:30',
      slot: 'matinee' as const,
      showId: 'lion-king',
      lowPrice: 38,
      addedAt: '2026-12-09T00:00:00Z',
    },
    {
      performanceId: '2027-01-27-eve-les-mis',
      date: '2027-01-27',
      time: '19:30',
      slot: 'evening' as const,
      showId: 'les-mis',
      lowPrice: 28,
      addedAt: '2026-12-09T00:00:00Z',
    },
  ];

  const summary = summarizeItinerary(items, OXFORD_SCHEDULE_DAYS);
  assert.equal(summary.totalShows, 3);
  assert.equal(summary.totalBudgetGbp, 94);
  assert.equal(summary.duplicateSlotDates.length, 1);
  assert.equal(summary.blockedItems.length, 1);

  const md = exportItineraryToMarkdown(items, OXFORD_SHOWS, OXFORD_SCHEDULE_DAYS);
  assert.ok(md.includes('Wicked 魔法坏女巫'));
  assert.ok(md.includes('£94.00'));
});
