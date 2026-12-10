import { useMemo } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Calendar,
  MapPin,
  Trash2,
} from 'lucide-react';
import { OXFORD_SCHEDULE_DAYS, OXFORD_SHOWS } from '../data/oxfordCourseData';
import { THEATRES } from '../data/theatresData';
import type { SavedItineraryItem } from '../types/theatre';
import {
  evaluatePerformanceConflict,
  summarizeItinerary,
} from '../utils/scheduleEngine';

interface ItineraryViewProps {
  itinerary: SavedItineraryItem[];
  favoriteVenueIds: Set<string>;
  visitedVenueIds: Set<string>;
  onRemoveItineraryItem: (performanceId: string) => void;
  onClearItinerary: () => void;
  onToggleFavoriteVenue: (venueId: string) => void;
  onJumpToTheatreOnMap: (theatreId: string) => void;
  onGoToOxfordSchedule: () => void;
  onGoToMap: () => void;
  onOpenExport: () => void;
}

export function ItineraryView({
  itinerary,
  favoriteVenueIds,
  visitedVenueIds,
  onRemoveItineraryItem,
  onClearItinerary,
  onToggleFavoriteVenue,
  onJumpToTheatreOnMap,
  onGoToOxfordSchedule,
  onGoToMap,
  onOpenExport,
}: ItineraryViewProps) {
  const dayMap = useMemo(
    () => new Map(OXFORD_SCHEDULE_DAYS.map((d) => [d.date, d])),
    []
  );

  const sortedItinerary = useMemo(
    () =>
      [...itinerary].sort(
        (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
      ),
    [itinerary]
  );

  const summary = useMemo(
    () => summarizeItinerary(itinerary, OXFORD_SCHEDULE_DAYS),
    [itinerary]
  );

  const favoriteVenues = useMemo(
    () => THEATRES.filter((v) => favoriteVenueIds.has(v.id)),
    [favoriteVenueIds]
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6E0D6] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-medium text-[#881337]">
            离线本地存储 · 随时导出打印
          </div>
          <h1 className="font-editorial mt-1 text-2xl font-semibold text-[#1C1917] sm:text-3xl">
            我的看戏行程与收藏剧场
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            自动保存至本地浏览器，支持牛津期预算核算、时段冲突预警及一键导出 Markdown / JSON / 打印 PDF。
          </p>
        </div>

        <div className="flex items-center gap-2">
          {itinerary.length > 0 && (
            <button
              type="button"
              onClick={onClearItinerary}
              className="rounded-md border border-[#E6E0D6] bg-white px-3.5 py-2 text-xs font-medium text-[#57534E] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
            >
              清空行程
            </button>
          )}
          <button
            type="button"
            onClick={onOpenExport}
            className="rounded-md bg-[#881337] px-4 py-2 text-xs font-medium text-white hover:bg-[#6F0F2D]"
          >
            导出 / 打印行程单
          </button>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E6E0D6] bg-white p-4">
          <div className="text-xs text-[#78716C]">已选牛津期演出</div>
          <div className="font-tabular mt-1 text-2xl font-semibold text-[#1C1917]">
            {summary.totalShows} 场
          </div>
        </div>
        <div className="rounded-xl border border-[#E6E0D6] bg-white p-4">
          <div className="text-xs text-[#78716C]">参考最低票价合计</div>
          <div className="font-tabular mt-1 text-2xl font-semibold text-[#14532D]">
            £{summary.totalBudgetGbp.toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E6E0D6] bg-white p-4">
          <div className="text-xs text-[#78716C]">收藏剧场</div>
          <div className="font-tabular mt-1 text-2xl font-semibold text-[#881337]">
            {favoriteVenueIds.size} 座
          </div>
        </div>
        <div className="rounded-xl border border-[#E6E0D6] bg-white p-4">
          <div className="text-xs text-[#78716C]">已观演打卡</div>
          <div className="font-tabular mt-1 text-2xl font-semibold text-[#1E3A8A]">
            {visitedVenueIds.size} 座
          </div>
        </div>
      </div>

      {/* Conflict Warnings */}
      {(summary.duplicateSlotDates.length > 0 || summary.blockedItems.length > 0) && (
        <div className="mt-6 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            行程冲突检测提醒
          </div>
          <ul className="mt-2 space-y-1 pl-6 list-disc">
            {summary.duplicateSlotDates.length > 0 && (
              <li>
                检测到 {summary.duplicateSlotDates.length} 个同一日期同一时段（下午场/晚场）重复选择的剧目，建议仅保留其一。
              </li>
            )}
            {summary.blockedItems.length > 0 && (
              <li>
                有 {summary.blockedItems.length} 场已选演出与必修课程或剑桥游览存在硬性冲突，请核对下方条目提示。
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Selected Oxford Performances */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold text-[#1C1917]">
            <Calendar className="h-4 w-4 text-[#881337]" aria-hidden="true" />
            牛津期间已选场次
          </h2>
          <button
            type="button"
            onClick={onGoToOxfordSchedule}
            className="text-xs font-medium text-[#881337] hover:underline"
          >
            前往牛津排期继续挑选 →
          </button>
        </div>

        {sortedItinerary.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#E6E0D6] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#1C1917]">
              尚未加入任何牛津期间的演出场次
            </p>
            <p className="mt-1 text-xs text-[#78716C]">
              在“牛津课程排期”中点击任意演出的“+ 行程”按钮，即可自动汇总预算与冲突检测。
            </p>
            <button
              type="button"
              onClick={onGoToOxfordSchedule}
              className="mt-4 rounded-md bg-[#1C1917] px-4 py-2 text-xs font-medium text-white hover:bg-[#332E2A]"
            >
              浏览牛津课程排期
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-[#E6E0D6] bg-white divide-y divide-[#ECE7DE]">
            {sortedItinerary.map((item) => {
              const show = OXFORD_SHOWS[item.showId];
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
                : null;

              return (
                <div
                  key={item.performanceId}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#1C1917]">
                        {day ? `${day.dateDisplay} (${day.weekday})` : item.date}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-tabular">
                        {item.slot === 'matinee' ? '下午场' : '晚场'} {item.time}
                      </span>
                      {conflict && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              conflict.severity === 'blocked'
                                ? 'font-medium text-[#B91C1C]'
                                : conflict.severity === 'tight'
                                  ? 'text-[#92400E]'
                                  : 'text-[#14532D]'
                            }
                          >
                            {conflict.reason}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
                      <span className="font-editorial text-base font-semibold text-[#1C1917]">
                        {show?.titleEn ?? item.showId}
                      </span>
                      <span className="text-sm text-[#57534E]">{show?.titleZh}</span>
                      <span className="text-xs text-[#78716C]">· {show?.venue}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-tabular text-base font-semibold text-[#14532D]">
                      £{item.lowPrice}
                    </span>
                    {show && (
                      <button
                        type="button"
                        onClick={() => onJumpToTheatreOnMap(show.theatreId)}
                        className="flex items-center gap-1 rounded border border-[#D6CEBE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#881337]" aria-hidden="true" />
                        地图
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`移除 ${show?.titleEn ?? item.showId}`}
                      onClick={() => onRemoveItineraryItem(item.performanceId)}
                      className="rounded p-1.5 text-[#78716C] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Favorite Theatres from Atlas */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold text-[#1C1917]">
            <Bookmark className="h-4 w-4 text-[#881337]" aria-hidden="true" />
            收藏的全球剧场
          </h2>
          <button
            type="button"
            onClick={onGoToMap}
            className="text-xs font-medium text-[#881337] hover:underline"
          >
            前往剧场地图探索 →
          </button>
        </div>

        {favoriteVenues.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#E6E0D6] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#1C1917]">
              还没有收藏任何剧场
            </p>
            <p className="mt-1 text-xs text-[#78716C]">
              在“剧场地图”中浏览伦敦、慕尼黑、米兰或东京剧场，点击“收藏剧院”即可在此集中管理。
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteVenues.map((venue) => (
              <div
                key={venue.id}
                className="flex flex-col justify-between rounded-xl border border-[#E6E0D6] bg-white p-4"
              >
                <div>
                  <div className="text-xs text-[#881337]">
                    {venue.categoryLabel} · <span className="font-tabular">{venue.capacity} 座</span>
                  </div>
                  <h3 className="font-editorial mt-1 text-base font-semibold text-[#1C1917]">
                    {venue.name}
                  </h3>
                  <p className="text-xs text-[#57534E]">{venue.nameZh}</p>
                  {venue.currentShow && (
                    <p className="mt-2 text-xs text-[#44403C]">
                      {venue.currentShow} {venue.currentShowZh}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#ECE7DE] pt-3">
                  <button
                    type="button"
                    onClick={() => onJumpToTheatreOnMap(venue.id)}
                    className="text-xs font-medium text-[#1E3A8A] hover:underline"
                  >
                    在地图定位 →
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteVenue(venue.id)}
                    className="text-xs text-[#78716C] hover:text-[#B91C1C]"
                  >
                    取消收藏
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
