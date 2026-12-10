import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  Clock,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  OXFORD_COURSES,
  OXFORD_SCHEDULE_DAYS,
  OXFORD_SHOWS,
  getOxfordPerformanceSummary,
} from '../data/oxfordCourseData';
import { SPECIAL_ART_ASSETS } from '../data/specialsRegistry';
import type {
  OxfordCourseEventInfo,
  OxfordScheduleDay,
  OxfordShowInfo,
  SavedItineraryItem,
  ScheduledPerformance,
} from '../types/theatre';
import {
  DEFAULT_SCHEDULE_FILTER,
  evaluatePerformanceConflict,
  filterOxfordSchedule,
  type ScheduleFilterState,
} from '../utils/scheduleEngine';

interface OxfordScheduleViewProps {
  itinerary: SavedItineraryItem[];
  onToggleItinerary: (perf: ScheduledPerformance) => void;
  onJumpToTheatreOnMap: (theatreId: string) => void;
  onBackToHub?: () => void;
  initialShowQuery?: string | null;
  onClearInitialShowQuery?: () => void;
}

type SelectedDetail =
  | {
      kind: 'show';
      show: OxfordShowInfo;
      perf?: ScheduledPerformance;
      day?: OxfordScheduleDay;
    }
  | {
      kind: 'course';
      course: OxfordCourseEventInfo;
      day?: OxfordScheduleDay;
    }
  | null;

const DAY_TYPE_STYLES: Record<OxfordScheduleDay['dayType'], string> = {
  arrival: 'text-[#881337]',
  course: 'text-[#1E3A8A]',
  sunday: 'text-[#14532D]',
  cambridge: 'text-[#B91C1C]',
  final: 'text-[#92400E]',
};

export function OxfordScheduleView({
  itinerary,
  onToggleItinerary,
  onJumpToTheatreOnMap,
  onBackToHub,
  initialShowQuery,
  onClearInitialShowQuery,
}: OxfordScheduleViewProps) {
  const [filter, setFilter] = useState<ScheduleFilterState>(DEFAULT_SCHEDULE_FILTER);
  const [selectedDetail, setSelectedDetail] = useState<SelectedDetail>(() => {
    const sunday = OXFORD_SCHEDULE_DAYS.find((d) => d.date === '2027-01-24');
    const wickedPerf = sunday?.matinee.find((p) => p.showId === 'wicked');
    return {
      kind: 'show',
      show: OXFORD_SHOWS['wicked'],
      perf: wickedPerf,
      day: sunday,
    };
  });
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  useEffect(() => {
    if (initialShowQuery) {
      const show = OXFORD_SHOWS[initialShowQuery];
      if (show) {
        setFilter({
          ...DEFAULT_SCHEDULE_FILTER,
          query: show.titleEn,
        });
        setSelectedDetail({ kind: 'show', show });
      }
      onClearInitialShowQuery?.();
    }
  }, [initialShowQuery, onClearInitialShowQuery]);

  const savedIds = useMemo(
    () => new Set(itinerary.map((item) => item.performanceId)),
    [itinerary]
  );

  const savedByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of itinerary) {
      map.set(item.date, (map.get(item.date) ?? 0) + 1);
    }
    return map;
  }, [itinerary]);

  const summary = useMemo(() => getOxfordPerformanceSummary(), []);

  const filteredDays = useMemo(
    () => filterOxfordSchedule(OXFORD_SCHEDULE_DAYS, OXFORD_SHOWS, filter, savedIds),
    [filter, savedIds]
  );

  const visiblePerformanceCount = useMemo(
    () =>
      filteredDays.reduce(
        (sum, d) => sum + d.filteredMatinee.length + d.filteredEvening.length,
        0
      ),
    [filteredDays]
  );

  const selectShow = (
    show: OxfordShowInfo,
    perf?: ScheduledPerformance,
    day?: OxfordScheduleDay
  ) => {
    setSelectedDetail({ kind: 'show', show, perf, day });
    setMobileDetailOpen(true);
  };

  const selectCourse = (courseId: string, day: OxfordScheduleDay) => {
    const course = OXFORD_COURSES[courseId];
    if (!course) return;
    setSelectedDetail({ kind: 'course', course, day });
    setMobileDetailOpen(true);
  };

  const resetFilters = () => {
    setFilter(DEFAULT_SCHEDULE_FILTER);
  };

  const renderDetailContent = () => {
    if (!selectedDetail) {
      return (
        <div className="py-16 text-center text-sm text-[#78716C]">
          点击左侧任意课程或演出条目查看完整详情与交通建议。
        </div>
      );
    }

    if (selectedDetail.kind === 'course') {
      const { course, day } = selectedDetail;
      return (
        <div>
          <div className="text-xs font-medium text-[#1E3A8A]">
            {course.typeName}
            {day && (
              <>
                <span className="mx-1.5 text-[#C8BFB0]">·</span>
                <span>
                  {day.dateDisplay} ({day.weekday})
                </span>
              </>
            )}
          </div>
          <h2 className="font-editorial mt-1.5 text-xl font-semibold text-[#1C1917]">
            {course.title}
          </h2>

          <dl className="mt-5 space-y-4 border-t border-[#E6E0D6] pt-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-[#78716C]">时间</dt>
              <dd className="font-tabular mt-1 font-medium text-[#1C1917]">
                {course.time}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#78716C]">地点</dt>
              <dd className="mt-1 text-[#1C1917]">{course.location}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#78716C]">安排说明</dt>
              <dd className="mt-1 leading-relaxed text-[#44403C]">{course.detail}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-lg border border-[#E6D6B8] bg-[#FDF8EE] p-3.5 text-xs leading-relaxed text-[#78350F]">
            <div className="font-semibold">看戏衔接建议</div>
            <p className="mt-1">{course.note}</p>
          </div>
        </div>
      );
    }

    const { show, perf, day } = selectedDetail;
    const conflict =
      perf && day ? evaluatePerformanceConflict(day, perf) : null;
    const isSaved = perf ? savedIds.has(perf.id) : false;

    return (
      <div>
        <div className="text-xs font-medium text-[#881337]">
          {show.typeName}
          <span className="mx-1.5 text-[#C8BFB0]">·</span>
          <span>{show.age}</span>
          <span className="mx-1.5 text-[#C8BFB0]">·</span>
          <span>{show.duration}</span>
        </div>

        <h2 className="font-editorial mt-1.5 text-2xl font-semibold text-[#1C1917]">
          {show.titleEn}
        </h2>
        <p className="text-sm text-[#57534E]">{show.titleZh}</p>

        <div className="mt-4 flex items-baseline justify-between border-y border-[#E6E0D6] py-3">
          <div>
            <div className="text-xs text-[#78716C]">参考票价区间</div>
            <div className="font-tabular mt-0.5 text-2xl font-semibold text-[#14532D]">
              {perf ? `£${perf.lowPrice}` : show.priceRange}
            </div>
          </div>
          {perf && day && (
            <div className="text-right text-xs text-[#57534E]">
              <div className="font-medium text-[#1C1917]">
                {day.dateDisplay} ({day.weekday})
              </div>
              <div className="font-tabular mt-0.5">
                {perf.slot === 'matinee' ? '下午场' : '晚场'} {perf.time}
              </div>
            </div>
          )}
        </div>

        {conflict && (
          <div
            className={`mt-4 rounded-lg border p-3 text-xs leading-relaxed ${
              conflict.severity === 'blocked'
                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                : conflict.severity === 'tight'
                  ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
            }`}
          >
            <div className="font-semibold">
              {conflict.severity === 'blocked'
                ? '时间冲突：当天无法观演'
                : conflict.severity === 'tight'
                  ? '衔接提示：需协调火车或晚餐'
                  : '推荐窗口：无课程冲突'}
            </div>
            <p className="mt-1">{conflict.reason}</p>
          </div>
        )}

        <dl className="mt-5 space-y-3.5 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#78716C]">演出剧院</dt>
            <dd className="mt-1 font-medium text-[#1C1917]">{show.venue}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#78716C]">剧情简介</dt>
            <dd className="mt-1 leading-relaxed text-[#44403C]">{show.story}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#78716C]">看点特色</dt>
            <dd className="mt-1 text-[#44403C]">{show.features}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-2.5">
          {perf && (
            <button
              type="button"
              onClick={() => onToggleItinerary(perf)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium transition-colors ${
                isSaved
                  ? 'bg-[#14532D] text-white hover:bg-[#114223]'
                  : 'bg-[#881337] text-white hover:bg-[#6F0F2D]'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  已加入我的行程（点击移出）
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  加入我的看戏行程（£{perf.lowPrice}）
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onJumpToTheatreOnMap(show.theatreId)}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-4 py-2.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F2EFE9]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#881337]" aria-hidden="true" />
            在伦敦剧场地图中查看 {show.venue}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
      {/* Art-Directed Oxford Worcester College Architectural Hero Banner */}
      <section className="overflow-hidden rounded-xl border border-[#DFE3EA] bg-white">
        <div className="relative h-48 w-full overflow-hidden bg-[#11224D] sm:h-56">
          <img
            src={SPECIAL_ART_ASSETS.oxford}
            alt="牛津伍斯特学院冬日蜜色石灰岩庭院与湖畔暮色建筑艺术插画"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0E1B3D]/92 via-[#0E1B3D]/48 to-[#0E1B3D]/20"
          />

          {onBackToHub && (
            <div className="no-print absolute left-5 top-4">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 rounded-md bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/65"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                返回专题馆
              </button>
            </div>
          )}

          <div className="absolute inset-x-5 bottom-5 flex flex-col justify-between gap-4 text-white lg:flex-row lg:items-end">
            <div>
              <div className="text-xs font-medium tracking-wider text-[#FDE68A]">
                课程专题 · OXFORD WORCESTER COLLEGE · 2027年1月22日 – 2月3日
              </div>
              <h1 className="font-editorial mt-1 text-2xl font-semibold text-white sm:text-3xl">
                牛津课程与伦敦西区看戏排期
              </h1>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
                整合伍斯特学院官方课表与伦敦西区 16 部热门驻演剧目排期，内置牛津至伦敦通勤与课程冲突检测。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/85">
              <div>
                <span className="text-white/70">课程天数</span>
                <div className="font-tabular mt-0.5 text-lg font-semibold text-white">
                  {summary.totalDays} 天
                </div>
              </div>
              <div className="h-7 w-px bg-white/25" aria-hidden="true" />
              <div>
                <span className="text-white/70">西区总场次</span>
                <div className="font-tabular mt-0.5 text-lg font-semibold text-white">
                  {summary.totalPerformances} 场
                </div>
              </div>
              <div className="h-7 w-px bg-white/25" aria-hidden="true" />
              <div>
                <span className="text-white/70">当前可见</span>
                <div className="font-tabular mt-0.5 text-lg font-semibold text-[#FDE68A]">
                  {visiblePerformanceCount} 场
                </div>
              </div>
              <div className="h-7 w-px bg-white/25" aria-hidden="true" />
              <div>
                <span className="text-white/70">我的已选</span>
                <div className="font-tabular mt-0.5 text-lg font-semibold text-[#86EFAC]">
                  {itinerary.length} 场
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 13-Day Overview Calendar Strip */}
        <div className="no-print border-t border-[#E6E0D6] bg-[#FAF9F5] px-5 py-4">
          <div className="mb-2 flex items-center justify-between text-xs text-[#78716C]">
            <span className="flex items-center gap-1.5 font-medium text-[#44403C]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              13 天排期速览（点击日期快速定位）
            </span>
            {filter.selectedDate !== 'all' && (
              <button
                type="button"
                onClick={() =>
                  setFilter((prev) => ({ ...prev, selectedDate: 'all' }))
                }
                className="font-medium text-[#881337] hover:underline"
              >
                显示全部 13 天
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() =>
                setFilter((prev) => ({ ...prev, selectedDate: 'all' }))
              }
              className={`shrink-0 rounded-lg border px-3 py-2 text-left transition-colors ${
                filter.selectedDate === 'all'
                  ? 'border-[#1C1917] bg-[#1C1917] text-white'
                  : 'border-[#E6E0D6] bg-white text-[#1C1917] hover:border-[#C8BFB0]'
              }`}
            >
              <div className="text-xs font-semibold">全部</div>
              <div className="font-tabular mt-0.5 text-[11px] opacity-75">
                13 天
              </div>
            </button>

            {OXFORD_SCHEDULE_DAYS.map((day) => {
              const isSelected = filter.selectedDate === day.date;
              const savedCount = savedByDate.get(day.date) ?? 0;
              const totalShows = day.matinee.length + day.evening.length;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() =>
                    setFilter((prev) => ({
                      ...prev,
                      selectedDate: isSelected ? 'all' : day.date,
                    }))
                  }
                  className={`min-w-[84px] shrink-0 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? 'border-[#881337] bg-[#881337] text-white'
                      : day.dayType === 'cambridge'
                        ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:border-[#F87171]'
                        : day.dayType === 'sunday' || day.dayType === 'final'
                          ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D] hover:border-[#86EFAC]'
                          : 'border-[#E6E0D6] bg-white text-[#1C1917] hover:border-[#C8BFB0]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="font-tabular text-xs font-semibold">
                      {day.date.slice(5)}
                    </span>
                    <span className="text-[11px] opacity-75">{day.weekday}</span>
                  </div>
                  <div className="font-tabular mt-1 text-[11px] opacity-80">
                    {day.dayType === 'cambridge'
                      ? '剑桥游'
                      : `${totalShows} 场`}
                    {savedCount > 0 ? ` · 选${savedCount}` : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Smart Filter Toolbar */}
      <section
        aria-label="排期筛选控制栏"
        className="no-print mt-5 flex flex-wrap items-center gap-3 border-b border-[#E6E0D6] pb-5"
      >
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
          />
          <input
            type="search"
            value={filter.query}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, query: e.target.value }))
            }
            placeholder="搜索剧目名、中文名或剧院..."
            aria-label="搜索排期剧目"
            className="w-full rounded-md border border-[#E6E0D6] bg-white py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#881337] focus:outline-none"
          />
        </div>

        {/* Type segmented control */}
        <div
          role="group"
          aria-label="演出类型筛选"
          className="flex items-center rounded-md border border-[#E6E0D6] bg-white p-0.5"
        >
          {(
            [
              { id: 'all', label: '全部' },
              { id: 'musical', label: '音乐剧' },
              { id: 'play', label: '话剧' },
              { id: 'course-only', label: '仅课程' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                setFilter((prev) => ({ ...prev, showType: opt.id }))
              }
              className={`whitespace-nowrap rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                filter.showType === opt.id
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Time slot filter */}
        <div
          role="group"
          aria-label="场次时段筛选"
          className="flex items-center rounded-md border border-[#E6E0D6] bg-white p-0.5"
        >
          {(
            [
              { id: 'all', label: '全天' },
              { id: 'matinee', label: '下午场' },
              { id: 'evening', label: '晚场' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter((prev) => ({ ...prev, slot: opt.id }))}
              className={`whitespace-nowrap rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                filter.slot === opt.id
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Price cap selector */}
        <select
          aria-label="最高票价筛选"
          value={filter.maxPrice ?? ''}
          onChange={(e) =>
            setFilter((prev) => ({
              ...prev,
              maxPrice: e.target.value ? Number(e.target.value) : null,
            }))
          }
          className="rounded-md border border-[#E6E0D6] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#881337] focus:outline-none"
        >
          <option value="">不限票价</option>
          <option value="30">最低票价 ≤ £30</option>
          <option value="35">最低票价 ≤ £35</option>
          <option value="45">最低票价 ≤ £45</option>
        </select>

        {/* Conflict-free smart toggle */}
        <button
          type="button"
          onClick={() =>
            setFilter((prev) => ({
              ...prev,
              conflictFreeOnly: !prev.conflictFreeOnly,
            }))
          }
          aria-pressed={filter.conflictFreeOnly}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
            filter.conflictFreeOnly
              ? 'border-[#14532D] bg-[#14532D] text-white'
              : 'border-[#E6E0D6] bg-white text-[#1C1917] hover:bg-[#F2EFE9]'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          避开课程冲突
        </button>

        {/* Saved only toggle */}
        <button
          type="button"
          onClick={() =>
            setFilter((prev) => ({ ...prev, savedOnly: !prev.savedOnly }))
          }
          aria-pressed={filter.savedOnly}
          className={`whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
            filter.savedOnly
              ? 'border-[#881337] bg-[#881337] text-white'
              : 'border-[#E6E0D6] bg-white text-[#1C1917] hover:bg-[#F2EFE9]'
          }`}
        >
          仅看已选 ({itinerary.length})
        </button>
      </section>

      {/* Main Split: Daily Schedule Stream (Left) + Sticky Detail Inspector (Right) */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="print-full-width space-y-6 lg:col-span-8">
          {filteredDays.map((day) => {
            const hasFilteredShows =
              day.filteredMatinee.length > 0 || day.filteredEvening.length > 0;
            const showEmptyHint =
              filter.showType !== 'course-only' &&
              !hasFilteredShows &&
              (filter.query ||
                filter.maxPrice !== null ||
                filter.savedOnly ||
                filter.conflictFreeOnly);

            return (
              <article
                key={day.date}
                id={`day-${day.date}`}
                className="overflow-hidden rounded-xl border border-[#E6E0D6] bg-white"
              >
                {/* Day Header */}
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E6E0D6] bg-[#F7F4EE] px-5 py-3.5">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                      {day.dateDisplay}
                    </h2>
                    <span className="text-sm text-[#57534E]">{day.weekday}</span>
                    <span className="font-tabular text-xs text-[#78716C]">
                      {day.date}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${DAY_TYPE_STYLES[day.dayType]}`}
                  >
                    {day.dayBadge}
                  </span>
                </div>

                {/* Course Schedule Rows */}
                <div className="divide-y divide-[#F1ECE3] bg-[#FDF8F7]/60">
                  {day.courses.map((slot, idx) => (
                    <button
                      key={`${day.date}-${slot.courseId}-${idx}`}
                      type="button"
                      onClick={() => selectCourse(slot.courseId, day)}
                      className={`block w-full px-5 py-3 text-left transition-colors hover:bg-[#F9EFEA] ${
                        slot.isCambridgeWarning ? 'bg-[#FEF2F2] hover:bg-[#FEE2E2]' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {slot.isCambridgeWarning ? (
                            <AlertTriangle
                              className="h-4 w-4 shrink-0 text-[#B91C1C]"
                              aria-hidden="true"
                            />
                          ) : (
                            <BookOpen
                              className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A]"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-sm font-medium ${
                              slot.isCambridgeWarning
                                ? 'text-[#991B1B]'
                                : 'text-[#1C1917]'
                            }`}
                          >
                            {slot.displayTitle}
                          </span>
                        </div>
                        <span className="font-tabular text-xs text-[#57534E]">
                          {slot.timeRange}
                        </span>
                      </div>
                      {slot.displayDetail && (
                        <p
                          className={`mt-1 pl-6 text-xs ${
                            slot.isCambridgeWarning
                              ? 'font-medium text-[#B91C1C]'
                              : 'text-[#78716C]'
                          }`}
                        >
                          {slot.displayDetail}
                        </p>
                      )}
                    </button>
                  ))}
                </div>

                {/* Matinee Performances */}
                {day.filteredMatinee.length > 0 && (
                  <div className="border-t border-[#E6E0D6]">
                    <div className="flex items-center justify-between bg-[#F6F3EC] px-5 py-2 text-xs font-medium text-[#57534E]">
                      <span>伦敦西区 · 下午场 Matinee</span>
                      <span className="font-tabular">
                        {day.filteredMatinee.length} 场
                      </span>
                    </div>
                    <div className="divide-y divide-[#F1ECE3]">
                      {day.filteredMatinee.map((perf) => {
                        const show = OXFORD_SHOWS[perf.showId];
                        const conflict = evaluatePerformanceConflict(day, perf);
                        const isSaved = savedIds.has(perf.id);
                        return (
                          <div
                            key={perf.id}
                            className="flex flex-col gap-2 px-5 py-3 transition-colors hover:bg-[#FBF9F5] sm:flex-row sm:items-center sm:justify-between"
                          >
                            <button
                              type="button"
                              onClick={() => selectShow(show, perf, day)}
                              className="flex min-w-0 flex-1 items-baseline gap-3 text-left"
                            >
                              <span className="font-tabular w-12 shrink-0 text-xs font-semibold text-[#1C1917]">
                                {perf.time}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2">
                                  <span className="font-medium text-sm text-[#1C1917]">
                                    {show.titleEn}
                                  </span>
                                  <span className="text-xs text-[#57534E]">
                                    {show.titleZh}
                                  </span>
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[#78716C]">
                                  <span>{show.venue}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{show.typeName}</span>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      conflict.severity === 'blocked'
                                        ? 'text-[#B91C1C]'
                                        : conflict.severity === 'tight'
                                          ? 'text-[#92400E]'
                                          : 'text-[#14532D]'
                                    }
                                  >
                                    {conflict.severity === 'blocked'
                                      ? '与课程冲突'
                                      : conflict.severity === 'tight'
                                        ? '衔接紧凑'
                                        : '无冲突推荐'}
                                  </span>
                                </div>
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center justify-between gap-3 pl-15 sm:justify-end sm:pl-0">
                              <span className="font-tabular text-sm font-semibold text-[#14532D]">
                                £{perf.lowPrice}
                              </span>
                              <button
                                type="button"
                                aria-label={
                                  isSaved
                                    ? `从行程移出 ${day.dateDisplay} ${perf.time} ${show.titleEn}`
                                    : `加入行程 ${day.dateDisplay} ${perf.time} ${show.titleEn}`
                                }
                                onClick={() => onToggleItinerary(perf)}
                                className={`no-print whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                  isSaved
                                    ? 'bg-[#14532D] text-white hover:bg-[#114223]'
                                    : 'border border-[#D6CEBE] bg-white text-[#1C1917] hover:border-[#881337] hover:text-[#881337]'
                                }`}
                              >
                                {isSaved ? '已选 ✓' : '+ 行程'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Evening Performances */}
                {day.filteredEvening.length > 0 && (
                  <div className="border-t border-[#E6E0D6]">
                    <div className="flex items-center justify-between bg-[#F6F3EC] px-5 py-2 text-xs font-medium text-[#57534E]">
                      <span>伦敦西区 · 晚场 Evening</span>
                      <span className="font-tabular">
                        {day.filteredEvening.length} 场
                      </span>
                    </div>
                    <div className="divide-y divide-[#F1ECE3]">
                      {day.filteredEvening.map((perf) => {
                        const show = OXFORD_SHOWS[perf.showId];
                        const conflict = evaluatePerformanceConflict(day, perf);
                        const isSaved = savedIds.has(perf.id);
                        return (
                          <div
                            key={perf.id}
                            className="flex flex-col gap-2 px-5 py-3 transition-colors hover:bg-[#FBF9F5] sm:flex-row sm:items-center sm:justify-between"
                          >
                            <button
                              type="button"
                              onClick={() => selectShow(show, perf, day)}
                              className="flex min-w-0 flex-1 items-baseline gap-3 text-left"
                            >
                              <span className="font-tabular w-12 shrink-0 text-xs font-semibold text-[#1C1917]">
                                {perf.time}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2">
                                  <span className="font-medium text-sm text-[#1C1917]">
                                    {show.titleEn}
                                  </span>
                                  <span className="text-xs text-[#57534E]">
                                    {show.titleZh}
                                  </span>
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[#78716C]">
                                  <span>{show.venue}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{show.typeName}</span>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      conflict.severity === 'blocked'
                                        ? 'text-[#B91C1C]'
                                        : conflict.severity === 'tight'
                                          ? 'text-[#92400E]'
                                          : 'text-[#14532D]'
                                    }
                                  >
                                    {conflict.severity === 'blocked'
                                      ? '与课程冲突'
                                      : conflict.severity === 'tight'
                                        ? '需协调晚餐'
                                        : '无冲突推荐'}
                                  </span>
                                </div>
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center justify-between gap-3 pl-15 sm:justify-end sm:pl-0">
                              <span className="font-tabular text-sm font-semibold text-[#14532D]">
                                £{perf.lowPrice}
                              </span>
                              <button
                                type="button"
                                aria-label={
                                  isSaved
                                    ? `从行程移出 ${day.dateDisplay} ${perf.time} ${show.titleEn}`
                                    : `加入行程 ${day.dateDisplay} ${perf.time} ${show.titleEn}`
                                }
                                onClick={() => onToggleItinerary(perf)}
                                className={`no-print whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                  isSaved
                                    ? 'bg-[#14532D] text-white hover:bg-[#114223]'
                                    : 'border border-[#D6CEBE] bg-white text-[#1C1917] hover:border-[#881337] hover:text-[#881337]'
                                }`}
                              >
                                {isSaved ? '已选 ✓' : '+ 行程'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {showEmptyHint && (
                  <div className="border-t border-[#E6E0D6] px-5 py-4 text-xs text-[#78716C]">
                    当日无符合当前筛选条件的伦敦西区场次。
                  </div>
                )}
              </article>
            );
          })}

          {visiblePerformanceCount === 0 && filter.showType !== 'course-only' && (
            <div className="rounded-xl border border-[#E6E0D6] bg-white p-10 text-center">
              <p className="text-sm font-medium text-[#1C1917]">
                当前筛选条件下没有匹配的演出场次
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#EFECE6]"
              >
                重置全部筛选
              </button>
            </div>
          )}
        </div>

        {/* Right Sticky Detail Inspector (Desktop) */}
        <aside
          aria-label="项目详情栏"
          className="no-print hidden lg:col-span-4 lg:block"
        >
          <div className="sticky top-20 rounded-xl border border-[#E6E0D6] bg-white p-6">
            <div className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#78716C]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              剧目与课程详情栏
            </div>
            {renderDetailContent()}
          </div>
        </aside>
      </div>

      {/* Mobile Detail Bottom Sheet */}
      {mobileDetailOpen && selectedDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="详情面板"
          className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden"
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            className="max-h-[82vh] w-full overflow-y-auto rounded-t-2xl border-t border-[#E6E0D6] bg-[#FBF9F5] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-[#78716C]">详细信息</span>
              <button
                type="button"
                aria-label="关闭详情面板"
                onClick={() => setMobileDetailOpen(false)}
                className="rounded-md p-1.5 text-[#57534E] hover:bg-[#EAE4D9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderDetailContent()}
          </div>
        </div>
      )}
    </div>
  );
}
