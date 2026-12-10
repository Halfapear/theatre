import type {
  OxfordScheduleDay,
  OxfordShowInfo,
  PerformanceConflict,
  SavedItineraryItem,
  ScheduledPerformance,
} from '../types/theatre';

export interface ScheduleFilterState {
  query: string;
  showType: 'all' | 'musical' | 'play' | 'course-only';
  slot: 'all' | 'matinee' | 'evening';
  maxPrice: number | null;
  conflictFreeOnly: boolean;
  savedOnly: boolean;
  selectedDate: string | 'all';
}

export const DEFAULT_SCHEDULE_FILTER: ScheduleFilterState = {
  query: '',
  showType: 'all',
  slot: 'all',
  maxPrice: null,
  conflictFreeOnly: false,
  savedOnly: false,
  selectedDate: 'all',
};

/**
 * Evaluates whether a London West End performance conflicts with the Oxford Worcester College schedule on that day.
 * Factor: Oxford -> London Paddington train + West End transit takes ~75 minutes each way.
 */
export function evaluatePerformanceConflict(
  day: OxfordScheduleDay,
  perf: ScheduledPerformance
): PerformanceConflict {
  if (day.dayType === 'cambridge') {
    return {
      severity: 'blocked',
      reason: '剑桥全天游览（08:15–19:00+），当天无法往返伦敦观演',
    };
  }

  if (day.dayType === 'arrival') {
    if (perf.slot === 'matinee') {
      return {
        severity: 'blocked',
        reason: '与到达日 15:00–19:00 校园及牛津市区导览冲突',
      };
    }
    return {
      severity: 'tight',
      reason: '与到达日晚餐及欢迎酒会（19:00–22:00）时间重叠，需提前报备',
    };
  }

  if (day.dayType === 'final') {
    return {
      severity: 'none',
      reason: '10:00 退房后全天自由，可轻松赶赴伦敦下午场与晚场',
    };
  }

  if (day.date === '2027-01-24') {
    return {
      severity: 'none',
      reason: '周日全天无必修课，最宽松的伦敦西区看戏黄金窗口',
    };
  }

  if (day.date === '2027-01-31') {
    if (perf.slot === 'matinee') {
      return {
        severity: 'tight',
        reason: '与周日下午 14:00–17:00 学院参观重叠（可选活动，可自行协调）',
      };
    }
    return {
      severity: 'none',
      reason: '周日晚场相对宽松，学院参观结束后可乘 17:30 火车赴伦敦',
    };
  }

  if (day.date === '2027-02-02') {
    if (perf.slot === 'matinee') {
      return {
        severity: 'tight',
        reason: '12:15 考核结束后立即乘火车赴伦敦，时间紧凑（建议选 14:30 及以后场次）',
      };
    }
    return {
      severity: 'none',
      reason: '下午无课，可从容赴伦敦观演晚场（注意与结业晚餐时间协调）',
    };
  }

  // Standard course days: 09:00-12:15 mandatory lecture + 14:00-17:00 afternoon activity + 19:00 dinner
  if (perf.slot === 'matinee') {
    const hasPacking = day.courses.some((c) => c.courseId === 'packing');
    if (hasPacking) {
      return {
        severity: 'tight',
        reason: '上午 12:15 下课后赴伦敦时间较紧，下午整理行李时间相对弹性',
      };
    }
    return {
      severity: 'blocked',
      reason: '与下午 14:00–17:00 学院安排活动时间冲突，且上午 12:15 才下课',
    };
  }

  // Evening show on standard course days
  const [hourStr, minStr] = perf.time.split(':');
  const startMinutes = Number(hourStr) * 60 + Number(minStr);
  if (startMinutes <= 19 * 60) {
    return {
      severity: 'tight',
      reason: '19:00 开演需在 17:15 前出发并放弃学院晚餐，衔接偏紧',
    };
  }

  return {
    severity: 'tight',
    reason: '下午活动 17:00 结束可赶 17:30 火车赴伦敦，需提前请假缺席 19:00 学院晚餐',
  };
}

export interface FilteredOxfordDay extends OxfordScheduleDay {
  filteredMatinee: ScheduledPerformance[];
  filteredEvening: ScheduledPerformance[];
}

export function filterOxfordSchedule(
  days: OxfordScheduleDay[],
  showsMap: Record<string, OxfordShowInfo>,
  filter: ScheduleFilterState,
  savedIds: Set<string>
): FilteredOxfordDay[] {
  const q = filter.query.trim().toLowerCase();

  return days
    .filter((day) => filter.selectedDate === 'all' || day.date === filter.selectedDate)
    .map((day) => {
      const filterList = (list: ScheduledPerformance[]) => {
        if (filter.showType === 'course-only') return [];
        return list.filter((perf) => {
          const show = showsMap[perf.showId];
          if (!show) return false;
          if (filter.slot !== 'all' && perf.slot !== filter.slot) return false;
          if (filter.showType !== 'all' && show.type !== filter.showType) return false;
          if (filter.maxPrice !== null && perf.lowPrice > filter.maxPrice) return false;
          if (filter.savedOnly && !savedIds.has(perf.id)) return false;
          if (filter.conflictFreeOnly) {
            const conflict = evaluatePerformanceConflict(day, perf);
            if (conflict.severity === 'blocked') return false;
          }
          if (q) {
            const haystack = [
              show.titleEn,
              show.titleZh,
              show.venue,
              show.features,
              show.story,
              day.dateDisplay,
            ]
              .join(' ')
              .toLowerCase();
            if (!haystack.includes(q)) return false;
          }
          return true;
        });
      };

      return {
        ...day,
        filteredMatinee: filterList(day.matinee),
        filteredEvening: filterList(day.evening),
      };
    });
}

export interface ItinerarySummary {
  totalShows: number;
  totalBudgetGbp: number;
  duplicateSlotDates: string[];
  blockedItems: SavedItineraryItem[];
}

export function summarizeItinerary(
  items: SavedItineraryItem[],
  days: OxfordScheduleDay[]
): ItinerarySummary {
  const dayMap = new Map(days.map((d) => [d.date, d]));
  const totalBudgetGbp = Number(
    items.reduce((sum, item) => sum + item.lowPrice, 0).toFixed(2)
  );

  const slotCounts = new Map<string, number>();
  const blockedItems: SavedItineraryItem[] = [];

  for (const item of items) {
    const key = `${item.date}::${item.slot}`;
    slotCounts.set(key, (slotCounts.get(key) ?? 0) + 1);

    const day = dayMap.get(item.date);
    if (day) {
      const conflict = evaluatePerformanceConflict(day, {
        id: item.performanceId,
        date: item.date,
        slot: item.slot,
        time: item.time,
        showId: item.showId,
        lowPrice: item.lowPrice,
      });
      if (conflict.severity === 'blocked') {
        blockedItems.push(item);
      }
    }
  }

  const duplicateSlotDates: string[] = [];
  for (const [key, count] of slotCounts.entries()) {
    if (count > 1) {
      duplicateSlotDates.push(key);
    }
  }

  return {
    totalShows: items.length,
    totalBudgetGbp,
    duplicateSlotDates,
    blockedItems,
  };
}

export function exportItineraryToMarkdown(
  items: SavedItineraryItem[],
  showsMap: Record<string, OxfordShowInfo>,
  days: OxfordScheduleDay[]
): string {
  const dayMap = new Map(days.map((d) => [d.date, d]));
  const sorted = [...items].sort(
    (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
  );

  const totalBudget = sorted.reduce((sum, item) => sum + item.lowPrice, 0).toFixed(2);
  const lines: string[] = [
    '# 牛津伍斯特学院 2027 个人看戏行程单',
    '',
    `- 行程窗口：2027年1月22日 – 2月3日`,
    `- 已选演出：${sorted.length} 场`,
    `- 预估最低票价合计：£${totalBudget}`,
    '',
  ];

  if (sorted.length === 0) {
    lines.push('_尚未加入任何演出场次。_');
    return lines.join('\n');
  }

  lines.push('| 日期 | 场次 | 时间 | 剧目 | 剧院 | 参考低价 | 冲突提示 |');
  lines.push('|---|---|---|---|---|---:|---|');

  for (const item of sorted) {
    const show = showsMap[item.showId];
    const day = dayMap.get(item.date);
    const conflict = day
      ? evaluatePerformanceConflict(day, {
          id: item.performanceId,
          date: item.date,
          slot: item.slot,
          time: item.time,
          showId: item.showId,
          lowPrice: item.lowPrice,
        })
      : { severity: 'none', reason: '正常' };
    const slotText = item.slot === 'matinee' ? '下午场' : '晚场';
    lines.push(
      `| ${day ? `${day.dateDisplay} (${day.weekday})` : item.date} | ${slotText} | ${item.time} | ${show?.fullTitle ?? item.showId} | ${show?.venue ?? ''} | £${item.lowPrice} | ${conflict.reason} |`
    );
  }

  return lines.join('\n');
}
