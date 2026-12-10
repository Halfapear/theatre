import type { PrimarySection } from '../types/theatre';

interface TopBarProps {
  activeSection: PrimarySection;
  activeSpecialTitle?: string | null;
  onSelectMap: () => void;
  onSelectSpecialsHub: () => void;
  onSelectItinerary: () => void;
  itineraryCount: number;
}

export function TopBar({
  activeSection,
  activeSpecialTitle,
  onSelectMap,
  onSelectSpecialsHub,
  onSelectItinerary,
  itineraryCount,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E0D6] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-element editorial brand wordmark */}
        <button
          type="button"
          onClick={onSelectMap}
          className="font-editorial shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight text-[#1C1917] transition-colors hover:text-[#881337] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#881337]"
        >
          Theatre Atlas
        </button>

        {/* Zone 2: Exactly 2 top-level sections: 剧场地图 | 专题馆 */}
        <nav
          aria-label="主导航"
          className="flex items-center gap-6 sm:gap-8"
        >
          <button
            type="button"
            onClick={onSelectMap}
            aria-current={activeSection === 'map' ? 'page' : undefined}
            className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#881337] ${
              activeSection === 'map'
                ? 'text-[#881337]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            剧场地图
            {activeSection === 'map' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#881337]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onSelectSpecialsHub}
            aria-current={activeSection === 'specials' ? 'page' : undefined}
            className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#881337] ${
              activeSection === 'specials'
                ? 'text-[#881337]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <span>专题馆</span>
            {activeSection === 'specials' && activeSpecialTitle && (
              <span className="hidden text-xs font-normal text-[#78716C] lg:inline">
                {' / '}
                {activeSpecialTitle}
              </span>
            )}
            {activeSection === 'specials' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#881337]"
              />
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary action (Itinerary & Export) */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onSelectItinerary}
            aria-current={activeSection === 'itinerary' ? 'page' : undefined}
            className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#881337] sm:px-4 ${
              activeSection === 'itinerary'
                ? 'bg-[#1C1917] text-white'
                : 'bg-[#881337] text-white hover:bg-[#6F0F2D]'
            }`}
          >
            我的行程
            {itineraryCount > 0 && (
              <span className="font-tabular ml-1">({itineraryCount})</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
