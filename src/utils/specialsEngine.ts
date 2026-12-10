import { BUILT_IN_SPECIALS, THEME_PRESETS } from '../data/specialsRegistry';
import type { ShowmanStop, SpecialConfig } from '../types/theatre';

const CUSTOM_SPECIALS_KEY = 'theatre_atlas_custom_specials_v1';

export function loadCustomSpecials(): SpecialConfig[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_SPECIALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSpecialConfig);
  } catch {
    return [];
  }
}

export function saveCustomSpecials(specials: SpecialConfig[]): void {
  try {
    window.localStorage.setItem(CUSTOM_SPECIALS_KEY, JSON.stringify(specials));
  } catch {
    // Ignore storage errors
  }
}

export function getAllSpecials(customSpecials: SpecialConfig[]): SpecialConfig[] {
  const customMap = new Map(customSpecials.map((s) => [s.id, s]));
  const mergedBuiltIns = BUILT_IN_SPECIALS.map((b) => customMap.get(b.id) ?? b);
  const builtInIds = new Set(BUILT_IN_SPECIALS.map((b) => b.id));
  const extraCustoms = customSpecials.filter((s) => !builtInIds.has(s.id));
  return [...mergedBuiltIns, ...extraCustoms];
}

export function isValidSpecialConfig(obj: unknown): obj is SpecialConfig {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Record<string, unknown>;
  if (
    typeof candidate.id !== 'string' ||
    !candidate.id.trim() ||
    typeof candidate.titleZh !== 'string' ||
    !candidate.titleZh.trim() ||
    typeof candidate.titleEn !== 'string' ||
    (candidate.kind !== 'show-tour' && candidate.kind !== 'course')
  ) {
    return false;
  }
  if (candidate.kind === 'show-tour') {
    if (!Array.isArray(candidate.stops) || candidate.stops.length === 0) {
      return false;
    }
    for (const stop of candidate.stops) {
      if (
        !stop ||
        typeof stop !== 'object' ||
        typeof (stop as ShowmanStop).lat !== 'number' ||
        typeof (stop as ShowmanStop).lng !== 'number' ||
        typeof (stop as ShowmanStop).venue !== 'string'
      ) {
        return false;
      }
    }
  }
  return true;
}

export interface CreateQuickSpecialInput {
  titleZh: string;
  titleEn: string;
  subtitle: string;
  themePresetId: string;
  cityZh: string;
  countryZh: string;
  venue: string;
  venueZh: string;
  lat: number;
  lng: number;
  dateRange: string;
  ticketRange?: string;
}

export function createCustomTourSpecial(input: CreateQuickSpecialInput): SpecialConfig {
  const slugBase = input.titleEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = `custom-${slugBase || 'show'}-${Date.now().toString(36)}`;
  const theme = THEME_PRESETS[input.themePresetId] ?? THEME_PRESETS.emeraldOz;

  return {
    id,
    kind: 'show-tour',
    titleZh: input.titleZh.trim(),
    titleEn: input.titleEn.trim(),
    kicker: '自定义剧目专题',
    subtitle: input.subtitle.trim() || `${input.titleZh} 巡演与剧场足迹专题`,
    eraLabel: input.dateRange.trim() || '自定义档期',
    locationSummary: `${input.cityZh.trim()} · ${input.venue.trim()}`,
    coverAlt: `${input.titleZh} 专题封面`,
    theme,
    isCustom: true,
    defaultStopIndex: 0,
    stops: [
      {
        id: `${id}-stop-1`,
        step: 1,
        cityZh: input.cityZh.trim(),
        cityEn: input.cityZh.trim(),
        countryZh: input.countryZh.trim() || '巡演站',
        venue: input.venue.trim(),
        venueZh: input.venueZh.trim() || input.venue.trim(),
        lat: input.lat,
        lng: input.lng,
        zoom: 15,
        dateRange: input.dateRange.trim() || '待补充档期',
        status: 'upcoming',
        statusLabel: '自定义站点',
        roleTitle: `${input.titleZh.trim()} 演出站点`,
        description:
          input.subtitle.trim() ||
          `在 ${input.cityZh.trim()} ${input.venue.trim()} 上演的《${input.titleZh.trim()}》专题站点。`,
        highlights: [
          `地点：${input.cityZh.trim()} · ${input.venue.trim()}`,
          `档期：${input.dateRange.trim() || '待补充'}`,
        ],
        ticketRange: input.ticketRange?.trim() || undefined,
      },
    ],
  };
}

export function parseImportedSpecialJson(jsonText: string): {
  special?: SpecialConfig;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    const merged: Record<string, unknown> = {
      ...parsed,
      isCustom: true,
      kind: parsed.kind ?? 'show-tour',
      theme:
        typeof parsed.theme === 'string'
          ? THEME_PRESETS[parsed.theme] ?? THEME_PRESETS.velvetMarquee
          : parsed.theme ?? THEME_PRESETS.velvetMarquee,
      coverAlt: parsed.coverAlt ?? `${parsed.titleZh ?? '自定义专题'} 封面`,
      kicker: parsed.kicker ?? '导入的剧目专题',
      eraLabel: parsed.eraLabel ?? '自定义档期',
      locationSummary:
        parsed.locationSummary ??
        (Array.isArray(parsed.stops)
          ? parsed.stops.map((s: ShowmanStop) => s.cityZh).join(' · ')
          : ''),
    };

    if (!isValidSpecialConfig(merged)) {
      return {
        error:
          'JSON 缺少必填字段：需要包含 id、titleZh、titleEn，且 show-tour 类型至少包含 1 个带 lat/lng/venue 的站点 stops。',
      };
    }

    return { special: merged };
  } catch {
    return { error: 'JSON 格式解析失败，请检查括号与引号是否完整。' };
  }
}

export const SAMPLE_SPECIAL_JSON = JSON.stringify(
  {
    id: 'wicked-tour',
    kind: 'show-tour',
    titleZh: '魔法坏女巫 · 奥兹巡演图谱',
    titleEn: 'Wicked',
    kicker: '经典音乐剧专题 · 双城驻演',
    subtitle: '从百老汇格什温剧院到伦敦阿波罗维多利亚剧院，探索翡翠城舞台视觉传奇。',
    eraLabel: '2003 百老汇 → 伦敦西区热演中',
    theme: 'emeraldOz',
    stops: [
      {
        id: 'wicked-nyc',
        step: 1,
        cityZh: '纽约百老汇',
        cityEn: 'New York',
        countryZh: '美国',
        venue: 'Gershwin Theatre',
        venueZh: '格什温剧院',
        lat: 40.7624,
        lng: -73.9851,
        zoom: 16,
        dateRange: '2003年10月 – 驻演至今',
        status: 'running',
        statusLabel: '百老汇主场',
        roleTitle: '百老汇最大座位数驻演奇迹',
        description: '百老汇长演传奇，《Defying Gravity》响彻 51 街二十余年。',
        highlights: ['1,933 座巨型剧场，大厅设有美国戏剧名人堂'],
        ticketRange: '$89–249',
      },
      {
        id: 'wicked-london',
        step: 2,
        cityZh: '伦敦西区',
        cityEn: 'London',
        countryZh: '英国',
        venue: 'Apollo Victoria Theatre',
        venueZh: '阿波罗维多利亚剧院',
        lat: 51.4957,
        lng: -0.1426,
        zoom: 16,
        dateRange: '2006年9月 – 驻演至今',
        status: 'running',
        statusLabel: '伦敦西区主场',
        roleTitle: '维多利亚站正对面绿光宫殿',
        description: '紧邻 Victoria 交通枢纽，牛津赴伦敦看戏最便捷的剧院之一。',
        highlights: ['牛津窗内参考低价 £28–32.5'],
        ticketRange: '£28–120',
      },
    ],
  },
  null,
  2
);
