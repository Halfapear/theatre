export type PrimarySection = 'map' | 'specials' | 'itinerary';

export type TheatreCategory = 'musical' | 'play' | 'opera' | 'special';

export type CityId = 'world' | 'london' | 'munich' | 'milan' | 'paris' | 'newyork' | 'tokyo';

export interface CityConfig {
  id: CityId;
  nameZh: string;
  nameEn: string;
  countryZh: string;
  countryEn: string;
  center: [number, number];
  zoom: number;
  anchorLabel: string;
  summary: string;
}

export interface TheatreVenue {
  id: string;
  cityId: Exclude<CityId, 'world'>;
  name: string;
  nameZh: string;
  lat: number;
  lng: number;
  category: TheatreCategory;
  categoryLabel: string;
  capacity: number;
  yearOpened: number;
  address: string;
  transitNote: string;
  walkMinutes: number;
  walkOrigin: string;
  currentShow?: string;
  currentShowZh?: string;
  priceRange?: string;
  highlights: string;
  oxfordShowId?: string;
  officialUrl?: string;
}

export interface ShowmanStop {
  id: string;
  step: number;
  cityZh: string;
  cityEn: string;
  countryZh: string;
  venue: string;
  venueZh: string;
  lat: number;
  lng: number;
  zoom: number;
  dateRange: string;
  status: 'completed' | 'upcoming' | 'running' | 'heritage';
  statusLabel: string;
  roleTitle: string;
  description: string;
  highlights: string[];
  cast?: string[];
  ticketRange?: string;
  linkedTheatreId?: string;
  linkedOxfordShowId?: string;
}

export type SpecialKind = 'show-tour' | 'course';

export type SpecialFontStyle = 'showman' | 'hamilton' | 'editorial';

export interface SpecialThemeTokens {
  id: string;
  name: string;
  pageBg: string;
  panelBg: string;
  surfaceBg: string;
  borderColor: string;
  inkPrimary: string;
  inkSecondary: string;
  accent: string;
  accentSoft: string;
  secondaryAccent: string;
  heroDarkBg: string;
  markerBg: string;
  markerBorder: string;
  polylineColor: string;
  fontStyle: SpecialFontStyle;
}

export interface SpecialConfig {
  id: string;
  kind: SpecialKind;
  titleZh: string;
  titleEn: string;
  kicker: string;
  subtitle: string;
  eraLabel: string;
  locationSummary: string;
  coverImage?: string;
  coverAlt: string;
  theme: SpecialThemeTokens;
  stops?: ShowmanStop[];
  musicalMotifs?: Array<{ title: string; note: string }>;
  linkedOxfordShowId?: string;
  isCustom?: boolean;
  defaultStopIndex?: number;
}

export interface OxfordShowInfo {
  id: string;
  titleEn: string;
  titleZh: string;
  fullTitle: string;
  type: 'musical' | 'play';
  typeName: string;
  venue: string;
  theatreId: string;
  duration: string;
  durationMinutes: number;
  story: string;
  features: string;
  age: string;
  priceRange: string;
  minPrice: number;
}

export interface OxfordCourseEventInfo {
  id: string;
  title: string;
  type: 'course' | 'activity';
  typeName: string;
  time: string;
  startMin?: number;
  endMin?: number;
  location: string;
  detail: string;
  note: string;
  isMandatory?: boolean;
  blocksTheatre?: boolean;
}

export interface ScheduledCourseSlot {
  courseId: string;
  displayTitle: string;
  displayDetail?: string;
  timeRange: string;
  isCambridgeWarning?: boolean;
}

export interface ScheduledPerformance {
  id: string;
  date: string;
  slot: 'matinee' | 'evening';
  time: string;
  showId: string;
  lowPrice: number;
}

export interface OxfordScheduleDay {
  date: string;
  dateDisplay: string;
  weekday: string;
  dayType: 'arrival' | 'course' | 'sunday' | 'cambridge' | 'final';
  dayBadge: string;
  courses: ScheduledCourseSlot[];
  matinee: ScheduledPerformance[];
  evening: ScheduledPerformance[];
}

export interface SavedItineraryItem {
  performanceId: string;
  date: string;
  time: string;
  slot: 'matinee' | 'evening';
  showId: string;
  lowPrice: number;
  addedAt: string;
  note?: string;
}

export type MapTileTheme = 'editorial' | 'osm' | 'night';

export type ConflictSeverity = 'none' | 'tight' | 'blocked';

export interface PerformanceConflict {
  severity: ConflictSeverity;
  reason: string;
}
