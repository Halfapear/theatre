import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  MapPin,
  Music,
  Route,
  Users,
} from 'lucide-react';
import type { MapTileTheme, ShowmanStop, SpecialConfig } from '../types/theatre';
import { computeRouteSegments } from '../utils/mapEngine';
import { TheatreMapCanvas } from './TheatreMapCanvas';

interface ThematicTourViewProps {
  special: SpecialConfig;
  onBackToHub: () => void;
  onOpenTheatreInAtlas: (theatreId: string) => void;
  onOpenShowInOxford: (showId: string) => void;
}

export function ThematicTourView({
  special,
  onBackToHub,
  onOpenTheatreInAtlas,
  onOpenShowInOxford,
}: ThematicTourViewProps) {
  const stops = special.stops ?? [];
  const defaultIdx = Math.min(
    special.defaultStopIndex ?? 0,
    Math.max(0, stops.length - 1)
  );
  const initialStop = stops[defaultIdx];

  const [activeStopId, setActiveStopId] = useState<string>(initialStop?.id ?? '');
  const [tileTheme, setTileTheme] = useState<MapTileTheme>('editorial');
  const [fitAllTrigger, setFitAllTrigger] = useState<number>(0);
  const [copiedJson, setCopiedJson] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
    zoom: number;
    nonce: number;
  } | null>(
    initialStop
      ? {
          lat: initialStop.lat,
          lng: initialStop.lng,
          zoom: initialStop.zoom,
          nonce: 1,
        }
      : null
  );

  // Reset active stop if switching between different tour specials
  useEffect(() => {
    const nextStop = stops[defaultIdx];
    if (!nextStop) return;
    setActiveStopId(nextStop.id);
    setImgFailed(false);
    setFlyTarget({
      lat: nextStop.lat,
      lng: nextStop.lng,
      zoom: nextStop.zoom,
      nonce: Date.now(),
    });
  }, [special.id]);

  const activeIndex = useMemo(
    () => Math.max(0, stops.findIndex((s) => s.id === activeStopId)),
    [stops, activeStopId]
  );
  const activeStop: ShowmanStop | undefined = stops[activeIndex];
  const segments = useMemo(() => computeRouteSegments(stops), [stops]);

  const { theme } = special;
  const displayFontClass =
    theme.fontStyle === 'hamilton'
      ? 'font-hamilton'
      : theme.fontStyle === 'showman'
        ? 'font-showman'
        : 'font-editorial';

  const focusStop = (stop: ShowmanStop) => {
    setActiveStopId(stop.id);
    setFlyTarget({
      lat: stop.lat,
      lng: stop.lng,
      zoom: stop.zoom,
      nonce: Date.now(),
    });
  };

  const handleStep = (delta: number) => {
    if (stops.length === 0) return;
    const nextIdx = (activeIndex + delta + stops.length) % stops.length;
    focusStop(stops[nextIdx]);
  };

  const handleCopySpecialJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(special, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setCopiedJson(false);
    }
  };

  if (!activeStop) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="text-sm text-[#57534E]">该专题暂无站点数据。</p>
        <button
          type="button"
          onClick={onBackToHub}
          className="mt-4 rounded-md bg-[#1C1917] px-4 py-2 text-xs font-medium text-white"
        >
          返回专题馆
        </button>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: theme.pageBg, color: theme.inkPrimary }}
      className="flex h-[calc(100vh-56px)] flex-col overflow-hidden lg:flex-row"
    >
      {/* Left Art-Directed Monograph Panel */}
      <aside
        style={{
          backgroundColor: theme.panelBg,
          borderColor: theme.borderColor,
        }}
        className="flex h-[48vh] w-full shrink-0 flex-col border-b lg:h-full lg:w-[450px] lg:border-b-0 lg:border-r"
      >
        {/* Bespoke Theatrical Artwork Hero Banner */}
        <div
          style={{ backgroundColor: theme.heroDarkBg }}
          className="relative h-44 shrink-0 overflow-hidden"
        >
          {special.coverImage && !imgFailed ? (
            <img
              src={special.coverImage}
              alt={special.coverAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover opacity-90"
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: `radial-gradient(circle at 78% 25%, ${theme.accent}80 0%, ${theme.heroDarkBg} 75%)`,
              }}
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/45 to-black/30"
          />

          {/* Top Back Breadcrumb + Export JSON */}
          <div className="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 rounded-md bg-black/45 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/65"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              返回专题馆
            </button>

            <button
              type="button"
              onClick={handleCopySpecialJson}
              className="inline-flex items-center gap-1 rounded-md bg-black/45 px-2.5 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-black/65"
            >
              {copiedJson ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  已复制 JSON
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  复制专题配置
                </>
              )}
            </button>
          </div>

          {/* Theatrical Title Overlay */}
          <div className="absolute inset-x-5 bottom-4 text-white">
            <div className="text-[11px] font-medium tracking-wider text-white/80">
              {special.kicker}
            </div>
            <h1
              className={`${displayFontClass} mt-1 text-2xl font-semibold leading-tight text-white`}
            >
              {special.titleEn}
            </h1>
            <p className="mt-0.5 text-xs text-white/80">{special.titleZh}</p>
          </div>
        </div>

        {/* Scrollable Stop Narrative + Musical Motifs */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Stop Stepper */}
          <div className="flex items-center justify-between gap-2">
            <span
              style={{ color: theme.accent }}
              className="font-tabular text-xs font-semibold"
            >
              STOP 0{activeStop.step} / 0{stops.length} · {activeStop.statusLabel}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="上一站"
                onClick={() => handleStep(-1)}
                style={{
                  borderColor: theme.borderColor,
                  backgroundColor: theme.surfaceBg,
                  color: theme.inkPrimary,
                }}
                className="rounded border p-1.5 transition-opacity hover:opacity-80"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="下一站"
                onClick={() => handleStep(1)}
                style={{
                  borderColor: theme.borderColor,
                  backgroundColor: theme.surfaceBg,
                  color: theme.inkPrimary,
                }}
                className="rounded border p-1.5 transition-opacity hover:opacity-80"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <h2
            style={{ color: theme.inkPrimary }}
            className={`${displayFontClass} mt-3 text-xl font-semibold`}
          >
            {activeStop.venue}
          </h2>
          <div
            style={{ color: theme.inkSecondary }}
            className="mt-1 flex flex-wrap items-center gap-x-2 text-xs"
          >
            <span>{activeStop.venueZh}</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeStop.cityZh}, {activeStop.countryZh}
            </span>
          </div>

          {/* Dates & Price Metadata */}
          <div
            style={{ borderColor: theme.borderColor }}
            className="mt-3.5 border-y py-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: theme.inkSecondary }}>演出档期</span>
              <span className="text-right font-medium">{activeStop.dateRange}</span>
            </div>
            {activeStop.ticketRange && (
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span style={{ color: theme.inkSecondary }}>参考票价</span>
                <span
                  style={{ color: theme.accent }}
                  className="font-tabular font-semibold"
                >
                  {activeStop.ticketRange}
                </span>
              </div>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed">{activeStop.description}</p>

          {/* Stop Highlights */}
          <div className="mt-5">
            <h3
              style={{ color: theme.inkSecondary }}
              className="text-xs font-semibold"
            >
              站次亮点与观演贴士
            </h3>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed">
              {activeStop.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: theme.accent }}
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Principal Cast if provided */}
          {activeStop.cast && activeStop.cast.length > 0 && (
            <div
              style={{ borderColor: theme.borderColor }}
              className="mt-5 border-t pt-4"
            >
              <h3
                style={{ color: theme.inkSecondary }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Users
                  className="h-3.5 w-3.5"
                  style={{ color: theme.accent }}
                  aria-hidden="true"
                />
                代表卡司阵容
              </h3>
              <ul className="mt-2 grid grid-cols-1 gap-1 text-xs">
                {activeStop.cast.map((member) => (
                  <li key={member}>{member}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Cross-Link Actions */}
          <div className="mt-5 flex flex-col gap-2">
            {activeStop.linkedTheatreId && (
              <button
                type="button"
                onClick={() => onOpenTheatreInAtlas(activeStop.linkedTheatreId!)}
                style={{ backgroundColor: theme.heroDarkBg }}
                className="flex w-full items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                在剧场地图中定位周边交通
              </button>
            )}

            {(activeStop.linkedOxfordShowId || special.linkedOxfordShowId) && (
              <button
                type="button"
                onClick={() =>
                  onOpenShowInOxford(
                    activeStop.linkedOxfordShowId ?? special.linkedOxfordShowId!
                  )
                }
                style={{ backgroundColor: theme.accent }}
                className="flex w-full items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                查看该剧 2027 牛津课程期西区排期 →
              </button>
            )}
          </div>

          {/* Curated Musical Motifs Section */}
          {special.musicalMotifs && special.musicalMotifs.length > 0 && (
            <div
              style={{ borderColor: theme.borderColor }}
              className="mt-6 border-t pt-5"
            >
              <h3
                style={{ color: theme.inkSecondary }}
                className="flex items-center gap-1.5 text-xs font-semibold"
              >
                <Music
                  className="h-3.5 w-3.5"
                  style={{ color: theme.accent }}
                  aria-hidden="true"
                />
                经典曲目与舞台看点
              </h3>
              <div className="mt-3 space-y-2.5">
                {special.musicalMotifs.map((motif, idx) => (
                  <div
                    key={motif.title}
                    style={{
                      backgroundColor: theme.surfaceBg,
                      borderColor: theme.borderColor,
                    }}
                    className="rounded-lg border px-3.5 py-2.5"
                  >
                    <div className="flex items-baseline gap-2">
                      <span
                        style={{ color: theme.accent }}
                        className="font-tabular text-[11px] font-semibold"
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-editorial text-xs font-semibold">
                        {motif.title}
                      </span>
                    </div>
                    <p
                      style={{ color: theme.inkSecondary }}
                      className="mt-1 text-[11px] leading-relaxed"
                    >
                      {motif.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Right Interactive Themed Route Map + Bottom Stop Rail */}
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute left-4 right-4 top-4 z-[500] flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-[#E6E0D6] bg-white/95 p-1 shadow-sm backdrop-blur-sm">
            {(['editorial', 'osm', 'night'] as MapTileTheme[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTileTheme(t)}
                className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium ${
                  tileTheme === t
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:bg-[#F2EFE9]'
                }`}
              >
                {t === 'editorial' ? '纸质底图' : t === 'osm' ? '标准 OSM' : '夜幕模式'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFitAllTrigger((n) => n + 1)}
            className="pointer-events-auto flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E0D6] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#1C1917] shadow-sm backdrop-blur-sm hover:bg-[#F2EFE9]"
          >
            <Compass
              className="h-3.5 w-3.5"
              style={{ color: theme.accent }}
              aria-hidden="true"
            />
            全景查看全部 {stops.length} 站路线
          </button>
        </div>

        <div className="flex-1">
          <TheatreMapCanvas
            mode="showman"
            showmanStops={stops}
            activeShowmanStopId={activeStopId}
            onSelectShowmanStop={(id) => {
              const found = stops.find((s) => s.id === id);
              if (found) focusStop(found);
            }}
            showmanFitAllTrigger={fitAllTrigger}
            tourPalette={{
              markerBg: theme.markerBg,
              markerBorder: theme.markerBorder,
              polylineColor: theme.polylineColor,
            }}
            tileTheme={tileTheme}
            flyTarget={flyTarget}
          />
        </div>

        {/* Bottom Stop Timeline Strip */}
        <div
          style={{
            backgroundColor: theme.panelBg,
            borderColor: theme.borderColor,
          }}
          className="border-t px-4 py-3"
        >
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {stops.map((stop, idx) => {
              const isActive = stop.id === activeStopId;
              const seg = segments[idx];
              return (
                <div key={stop.id} className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => focusStop(stop)}
                    style={{
                      borderColor: isActive ? theme.accent : theme.borderColor,
                      backgroundColor: isActive ? theme.accentSoft : theme.surfaceBg,
                    }}
                    className="flex min-w-[210px] items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors"
                  >
                    <span
                      style={{
                        backgroundColor: isActive ? theme.accent : '#EFECE6',
                        color: isActive ? '#FFFFFF' : theme.inkPrimary,
                      }}
                      className={`${displayFontClass} flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold`}
                    >
                      {stop.step}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">
                        {stop.cityZh} · {stop.venue}
                      </div>
                      <div
                        style={{ color: theme.inkSecondary }}
                        className="truncate text-[11px]"
                      >
                        {stop.statusLabel}
                      </div>
                    </div>
                  </button>

                  {seg && (
                    <div
                      style={{ color: theme.inkSecondary }}
                      className="flex shrink-0 items-center gap-1 text-[11px]"
                    >
                      <Route className="h-3 w-3" aria-hidden="true" />
                      <span className="font-tabular">
                        {seg.distanceKm >= 1000
                          ? `${Math.round(seg.distanceKm).toLocaleString()} km`
                          : `${seg.distanceKm} km`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
