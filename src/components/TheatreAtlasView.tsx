import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Compass,
  Layers,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CITIES, THEATRES } from '../data/theatresData';
import type {
  CityId,
  MapTileTheme,
  TheatreCategory,
  TheatreVenue,
} from '../types/theatre';
import { filterTheatres, getVenueCountsByCity } from '../utils/mapEngine';
import { TheatreMapCanvas } from './TheatreMapCanvas';

interface TheatreAtlasViewProps {
  activeCityId: CityId;
  onSelectCity: (cityId: CityId) => void;
  selectedVenueId: string | null;
  onSelectVenue: (venueId: string | null) => void;
  favoriteVenueIds: Set<string>;
  visitedVenueIds: Set<string>;
  onToggleFavoriteVenue: (venueId: string) => void;
  onToggleVisitedVenue: (venueId: string) => void;
  onJumpToOxfordShow: (showId: string) => void;
  flyTarget: { lat: number; lng: number; zoom: number; nonce: number } | null;
  onFlyToVenue: (venue: TheatreVenue) => void;
}

const CATEGORY_OPTIONS: Array<{ id: TheatreCategory | 'all'; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'musical', label: '音乐剧' },
  { id: 'play', label: '话剧' },
  { id: 'opera', label: '歌剧' },
  { id: 'special', label: '特展' },
];

const TILE_THEMES: Array<{ id: MapTileTheme; label: string }> = [
  { id: 'editorial', label: '纸质地图' },
  { id: 'osm', label: '标准 OSM' },
  { id: 'night', label: '夜幕模式' },
];

export function TheatreAtlasView({
  activeCityId,
  onSelectCity,
  selectedVenueId,
  onSelectVenue,
  favoriteVenueIds,
  visitedVenueIds,
  onToggleFavoriteVenue,
  onToggleVisitedVenue,
  onJumpToOxfordShow,
  flyTarget,
  onFlyToVenue,
}: TheatreAtlasViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<TheatreCategory | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [tileTheme, setTileTheme] = useState<MapTileTheme>('editorial');
  const [mobilePanel, setMobilePanel] = useState<'map' | 'list'>('map');

  const activeCity = useMemo(
    () => CITIES.find((c) => c.id === activeCityId) ?? CITIES[1],
    [activeCityId]
  );

  const cityCounts = useMemo(() => getVenueCountsByCity(THEATRES), []);

  const filteredVenues = useMemo(
    () =>
      filterTheatres(THEATRES, {
        cityId: activeCityId,
        category: categoryFilter,
        query: searchQuery,
        onlyFavorites,
        favoriteIds: Array.from(favoriteVenueIds),
      }),
    [activeCityId, categoryFilter, searchQuery, onlyFavorites, favoriteVenueIds]
  );

  const selectedVenue = useMemo(
    () => THEATRES.find((v) => v.id === selectedVenueId) ?? null,
    [selectedVenueId]
  );

  const handleVenuePick = (venue: TheatreVenue) => {
    onSelectVenue(venue.id);
    onFlyToVenue(venue);
    setMobilePanel('map');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setOnlyFavorites(false);
  };

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col overflow-hidden md:flex-row">
      {/* Mobile view toggle between map and venue list */}
      <div className="flex items-center justify-between border-b border-[#E6E0D6] bg-[#FBF9F5] px-4 py-2 md:hidden">
        <div className="text-xs font-medium text-[#57534E]">
          {activeCity.nameZh} · 共 <span className="font-tabular">{filteredVenues.length}</span> 座剧场
        </div>
        <div className="flex items-center gap-1 rounded-md bg-[#EFECE6] p-0.5">
          <button
            type="button"
            onClick={() => setMobilePanel('map')}
            className={`rounded px-3 py-1 text-xs font-medium ${
              mobilePanel === 'map'
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#57534E]'
            }`}
          >
            地图视角
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel('list')}
            className={`rounded px-3 py-1 text-xs font-medium ${
              mobilePanel === 'list'
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#57534E]'
            }`}
          >
            剧场目录
          </button>
        </div>
      </div>

      {/* Left Sidebar Directory (Anitabi-inspired explorer + city rail) */}
      <aside
        aria-label="城市与剧场目录"
        className={`${
          mobilePanel === 'list' ? 'flex' : 'hidden'
        } h-full w-full shrink-0 flex-col border-r border-[#E6E0D6] bg-[#FBF9F5] md:flex md:w-[400px] lg:w-[420px]`}
      >
        {/* City Selector Header */}
        <div className="border-b border-[#E6E0D6] px-5 pb-4 pt-5">
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-editorial text-xl font-semibold text-[#1C1917]">
              {activeCity.nameZh}
            </h1>
            <span className="font-tabular text-xs text-[#78716C]">
              {activeCity.countryZh} · {filteredVenues.length} 座场馆
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
            {activeCity.summary}
          </p>

          {/* City Segmented Navigation */}
          <div
            role="tablist"
            aria-label="选择城市或区域"
            className="mt-4 flex flex-wrap gap-1.5"
          >
            {CITIES.map((city) => {
              const isCurrent = city.id === activeCityId;
              return (
                <button
                  key={city.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => {
                    onSelectCity(city.id);
                    onSelectVenue(null);
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#881337] ${
                    isCurrent
                      ? 'bg-[#1C1917] text-[#FBF9F5]'
                      : 'border border-[#E6E0D6] bg-white text-[#57534E] hover:border-[#C8BFB0] hover:text-[#1C1917]'
                  }`}
                >
                  <span>{city.nameZh}</span>
                  <span className="font-tabular opacity-75">
                    {cityCounts[city.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="border-b border-[#E6E0D6] bg-[#F6F3EC] px-5 py-3">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索剧院、剧目名或街道..."
              aria-label="搜索剧院或剧目"
              className="w-full rounded-md border border-[#E6E0D6] bg-white py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#881337] focus:outline-none"
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = categoryFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategoryFilter(opt.id)}
                    className={`shrink-0 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#881337] text-white'
                        : 'text-[#57534E] hover:bg-[#EAE4D9] hover:text-[#1C1917]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              aria-pressed={onlyFavorites}
              className={`shrink-0 whitespace-nowrap rounded px-2 py-1 text-xs font-medium transition-colors ${
                onlyFavorites
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:bg-[#EAE4D9]'
              }`}
            >
              仅收藏 ({favoriteVenueIds.size})
            </button>
          </div>
        </div>

        {/* Venue List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#ECE7DE]">
          {filteredVenues.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#1C1917]">
                当前筛选条件下未找到匹配剧场
              </p>
              <p className="mt-1 text-xs text-[#78716C]">
                可尝试切换至“全球总览”或清空关键词与收藏筛选。
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            filteredVenues.map((venue) => {
              const isSelected = venue.id === selectedVenueId;
              const isFav = favoriteVenueIds.has(venue.id);
              const isVis = visitedVenueIds.has(venue.id);
              return (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => handleVenuePick(venue)}
                  className={`block w-full px-5 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#881337] ${
                    isSelected
                      ? 'bg-[#881337]/[0.06]'
                      : 'bg-transparent hover:bg-[#F2EFE9]/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="truncate font-semibold text-sm text-[#1C1917]">
                          {venue.name}
                        </span>
                        <span className="shrink-0 text-xs text-[#78716C]">
                          {venue.nameZh}
                        </span>
                      </div>

                      {venue.currentShow && (
                        <p className="mt-1 truncate text-xs text-[#44403C]">
                          {venue.currentShow}
                          {venue.currentShowZh ? ` · ${venue.currentShowZh}` : ''}
                        </p>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#78716C]">
                        <span className="font-medium text-[#881337]">
                          {venue.categoryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-tabular">
                          {venue.capacity > 0 ? `${venue.capacity} 座` : '容量待核'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          距 {venue.walkOrigin} {venue.walkMinutes} 分钟
                        </span>
                        {venue.priceRange && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-tabular font-medium text-[#14532D]">
                              {venue.priceRange}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                      {isFav && (
                        <span
                          aria-label="已收藏"
                          className="text-xs font-medium text-[#881337]"
                        >
                          ★
                        </span>
                      )}
                      {isVis && (
                        <span
                          aria-label="已打卡"
                          className="text-xs font-medium text-[#14532D]"
                        >
                          ✓
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Map Viewport */}
      <main
        className={`${
          mobilePanel === 'map' ? 'flex' : 'hidden'
        } relative min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:flex`}
      >
        {/* Top Floating Map Style & Quick City Reset Bar */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 z-[500] flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-[#E6E0D6] bg-white/95 p-1 shadow-sm backdrop-blur-sm">
            <span className="flex items-center gap-1 px-2 text-xs text-[#78716C]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              底图
            </span>
            {TILE_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setTileTheme(theme.id)}
                className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  tileTheme === theme.id
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:bg-[#F2EFE9]'
                }`}
              >
                {theme.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectVenue(null);
              onSelectCity(activeCityId === 'world' ? 'london' : 'world');
            }}
            className="pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E0D6] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#1C1917] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#F2EFE9]"
          >
            <Compass className="h-3.5 w-3.5 text-[#881337]" aria-hidden="true" />
            {activeCityId === 'world' ? '切入伦敦西区' : '缩放至全球视图'}
          </button>
        </div>

        {/* Leaflet Map Canvas */}
        <TheatreMapCanvas
          mode="atlas"
          venues={filteredVenues}
          selectedVenueId={selectedVenueId}
          onSelectVenue={(id) => {
            const found = THEATRES.find((v) => v.id === id);
            if (found) {
              onSelectVenue(found.id);
              onFlyToVenue(found);
            }
          }}
          activeCity={activeCity}
          tileTheme={tileTheme}
          favoriteIds={favoriteVenueIds}
          visitedIds={visitedVenueIds}
          flyTarget={flyTarget}
        />

        {/* Anitabi-inspired Floating Detail Inspector Drawer */}
        {selectedVenue && (
          <section
            aria-label={`剧场详情：${selectedVenue.name}`}
            className="absolute bottom-4 left-4 right-4 z-[600] max-h-[62vh] overflow-y-auto rounded-xl border border-[#E6E0D6] bg-[#FBF9F5]/98 p-5 shadow-xl backdrop-blur-md md:bottom-6 md:left-auto md:right-14 md:w-[390px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#881337]">
                  {selectedVenue.categoryLabel}
                  <span className="mx-1.5 text-[#C8BFB0]">·</span>
                  <span className="font-tabular">
                    {selectedVenue.capacity > 0 ? `${selectedVenue.capacity} 座` : '容量待核'}
                  </span>
                  {selectedVenue.yearOpened > 0 && (
                    <>
                      <span className="mx-1.5 text-[#C8BFB0]">·</span>
                      <span className="font-tabular">{selectedVenue.yearOpened} 年落成</span>
                    </>
                  )}
                </div>
                <h2 className="font-editorial mt-1 text-xl font-semibold text-[#1C1917]">
                  {selectedVenue.name}
                </h2>
                <p className="text-sm text-[#57534E]">{selectedVenue.nameZh}</p>
              </div>
              <button
                type="button"
                aria-label="关闭剧场详情"
                onClick={() => onSelectVenue(null)}
                className="rounded-md p-1.5 text-[#78716C] hover:bg-[#EAE4D9] hover:text-[#1C1917]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedVenue.currentShow && (
              <div className="mt-4 border-y border-[#E6E0D6] py-3">
                <div className="text-xs text-[#78716C]">当前驻演 / 代表剧目</div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-sm text-[#1C1917]">
                    {selectedVenue.currentShow}
                    {selectedVenue.currentShowZh
                      ? ` · ${selectedVenue.currentShowZh}`
                      : ''}
                  </span>
                  {selectedVenue.priceRange && (
                    <span className="font-tabular shrink-0 text-sm font-semibold text-[#14532D]">
                      {selectedVenue.priceRange}
                    </span>
                  )}
                </div>
              </div>
            )}

            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#78716C]" aria-hidden="true" />
                <div>
                  <dt className="sr-only">地址与交通</dt>
                  <dd className="text-[#1C1917]">{selectedVenue.address}</dd>
                  <dd className="mt-0.5 text-[#57534E]">
                    {selectedVenue.transitNote}（距 {selectedVenue.walkOrigin} 约{' '}
                    <span className="font-tabular font-medium">
                      {selectedVenue.walkMinutes}
                    </span>{' '}
                    分钟）
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#78716C]" aria-hidden="true" />
                <div>
                  <dt className="sr-only">场馆亮点</dt>
                  <dd className="leading-relaxed text-[#44403C]">
                    {selectedVenue.highlights}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavoriteVenue(selectedVenue.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  favoriteVenueIds.has(selectedVenue.id)
                    ? 'bg-[#881337] text-white'
                    : 'border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F2EFE9]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                {favoriteVenueIds.has(selectedVenue.id) ? '已收藏剧院' : '收藏剧院'}
              </button>

              <button
                type="button"
                onClick={() => onToggleVisitedVenue(selectedVenue.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  visitedVenueIds.has(selectedVenue.id)
                    ? 'bg-[#14532D] text-white'
                    : 'border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F2EFE9]'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {visitedVenueIds.has(selectedVenue.id) ? '已观演打卡' : '标记已看'}
              </button>
            </div>

            {selectedVenue.oxfordShowId && (
              <button
                type="button"
                onClick={() => onJumpToOxfordShow(selectedVenue.oxfordShowId!)}
                className="mt-2.5 w-full rounded-md bg-[#1E3A8A] px-3 py-2 text-center text-xs font-medium text-white transition-colors hover:bg-[#172D6B]"
              >
                查看该剧在 2027 牛津课程期间的演出排期 →
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
