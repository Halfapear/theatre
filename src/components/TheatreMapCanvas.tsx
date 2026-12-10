import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import type {
  CityConfig,
  MapTileTheme,
  ShowmanStop,
  TheatreCategory,
  TheatreVenue,
} from '../types/theatre';
import { clusterVenuesByZoom } from '../utils/mapEngine';

interface TourMarkerPalette {
  markerBg: string;
  markerBorder: string;
  polylineColor: string;
}

interface TheatreMapCanvasProps {
  mode: 'atlas' | 'showman';
  venues?: TheatreVenue[];
  selectedVenueId?: string | null;
  onSelectVenue?: (venueId: string) => void;
  activeCity?: CityConfig;
  showmanStops?: ShowmanStop[];
  activeShowmanStopId?: string | null;
  onSelectShowmanStop?: (stopId: string) => void;
  showmanFitAllTrigger?: number;
  tourPalette?: TourMarkerPalette;
  tileTheme: MapTileTheme;
  favoriteIds?: Set<string>;
  visitedIds?: Set<string>;
  flyTarget?: { lat: number; lng: number; zoom: number; nonce: number } | null;
}

const TILE_CONFIGS: Record<MapTileTheme, { url: string; attribution: string }> = {
  editorial: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  osm: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  night: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
};

const CATEGORY_COLORS: Record<TheatreCategory, { bg: string; ring: string }> = {
  musical: { bg: '#881337', ring: '#FDE8EE' },
  play: { bg: '#1E3A8A', ring: '#E0EAFF' },
  opera: { bg: '#78350F', ring: '#FEF3C7' },
  special: { bg: '#B45309', ring: '#FEF3C7' },
};

const DEFAULT_TOUR_PALETTE: TourMarkerPalette = {
  markerBg: '#881337',
  markerBorder: '#F59E0B',
  polylineColor: '#881337',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createVenueDivIcon(
  venue: TheatreVenue,
  isSelected: boolean,
  isFavorite: boolean,
  isVisited: boolean
): L.DivIcon {
  const palette = CATEGORY_COLORS[venue.category];
  const size = isSelected ? 34 : 26;
  const strokeColor = isSelected ? '#1C1917' : '#FFFFFF';
  const badgeMark = isFavorite ? '★' : isVisited ? '✓' : '';

  const html = `
    <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;">
      ${
        isSelected
          ? `<div style="position:absolute;inset:-6px;border-radius:9999px;background:${palette.bg};opacity:0.22;"></div>`
          : ''
      }
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${palette.bg};
        border:2.5px solid ${strokeColor};
        box-shadow:0 4px 10px rgba(28,25,23,0.28);
        display:flex;
        align-items:center;
        justify-content:center;
        color:#FFFFFF;
        font-size:${isSelected ? '13px' : '11px'};
        font-weight:700;
        font-family:'Plus Jakarta Sans',sans-serif;
      ">
        ${badgeMark || (venue.category === 'musical' ? '♪' : venue.category === 'play' ? '剧' : venue.category === 'opera' ? '歌' : '★')}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'theatre-pin-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

function createClusterDivIcon(count: number, label: string): L.DivIcon {
  const size = count >= 10 ? 44 : 38;
  const html = `
    <div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:#1C1917;
      border:3px solid #FBF9F5;
      box-shadow:0 6px 16px rgba(28,25,23,0.32);
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      color:#FBF9F5;
      font-family:'JetBrains Mono',monospace;
      line-height:1;
    " title="${escapeHtml(label)}">
      <span style="font-size:13px;font-weight:700;">${count}</span>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'theatre-cluster-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createTourStopIcon(
  stop: ShowmanStop,
  isActive: boolean,
  palette: TourMarkerPalette
): L.DivIcon {
  const size = isActive ? 42 : 34;
  const bg = isActive ? palette.markerBg : '#1C1917';
  const border = isActive ? palette.markerBorder : '#FFFFFF';
  const html = `
    <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;">
      ${
        isActive
          ? `<div style="position:absolute;inset:-7px;border-radius:9999px;background:${palette.markerBg};opacity:0.25;"></div>`
          : ''
      }
      <div style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${bg};
        border:3px solid ${border};
        box-shadow:0 6px 16px rgba(28,25,23,0.36);
        display:flex;
        align-items:center;
        justify-content:center;
        color:#FFFFFF;
        font-family:'Cinzel','Playfair Display',serif;
        font-size:${isActive ? '16px' : '14px'};
        font-weight:700;
      ">
        ${stop.step}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'theatre-pin-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

export function TheatreMapCanvas({
  mode,
  venues = [],
  selectedVenueId = null,
  onSelectVenue,
  activeCity,
  showmanStops = [],
  activeShowmanStopId = null,
  onSelectShowmanStop,
  showmanFitAllTrigger = 0,
  tourPalette = DEFAULT_TOUR_PALETTE,
  tileTheme,
  favoriteIds,
  visitedIds,
  flyTarget,
}: TheatreMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(activeCity?.zoom ?? 15);
  const onSelectVenueRef = useRef(onSelectVenue);
  const onSelectShowmanStopRef = useRef(onSelectShowmanStop);

  onSelectVenueRef.current = onSelectVenue;
  onSelectShowmanStopRef.current = onSelectShowmanStop;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const firstStop = showmanStops[0];
    const initialCenter: [number, number] =
      mode === 'showman' && firstStop
        ? [firstStop.lat, firstStop.lng]
        : activeCity?.center ?? [51.5112, -0.1286];
    const initialZoom =
      mode === 'showman' && firstStop ? firstStop.zoom : activeCity?.zoom ?? 15;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: false,
      preferCanvas: true,
      minZoom: 2,
      maxZoom: 18,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });

    mapRef.current = map;
    setCurrentZoom(initialZoom);

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_CONFIGS[tileTheme];
    const layer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    });
    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [tileTheme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'atlas' || !activeCity) return;

    map.flyTo(activeCity.center, activeCity.zoom, {
      animate: true,
      duration: 0.85,
      easeLinearity: 0.25,
    });
  }, [mode, activeCity?.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyTarget) return;

    map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom, {
      animate: true,
      duration: 0.8,
      easeLinearity: 0.25,
    });
  }, [flyTarget?.nonce]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'showman' || showmanStops.length === 0) return;

    if (showmanFitAllTrigger > 0) {
      if (showmanStops.length === 1) {
        map.flyTo([showmanStops[0].lat, showmanStops[0].lng], showmanStops[0].zoom, {
          duration: 0.85,
        });
      } else {
        const bounds = L.latLngBounds(
          showmanStops.map((s) => [s.lat, s.lng] as [number, number])
        );
        map.flyToBounds(bounds, {
          padding: [64, 64],
          duration: 0.9,
          maxZoom: 8,
        });
      }
    }
  }, [mode, showmanFitAllTrigger, showmanStops]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (mode === 'showman') {
      if (showmanStops.length > 1) {
        const latlngs = showmanStops.map((s) => [s.lat, s.lng] as [number, number]);
        L.polyline(latlngs, {
          color: tourPalette.polylineColor,
          weight: 3,
          opacity: 0.78,
          dashArray: '8 8',
        }).addTo(layer);
      }

      for (const stop of showmanStops) {
        const isActive = stop.id === activeShowmanStopId;
        const marker = L.marker([stop.lat, stop.lng], {
          icon: createTourStopIcon(stop, isActive, tourPalette),
          zIndexOffset: isActive ? 600 : 100,
        });

        const popupHtml = `
          <div style="padding:12px 14px;">
            <div style="font-size:11px;color:${tourPalette.polylineColor};font-weight:600;">第 ${stop.step} 站 · ${escapeHtml(stop.statusLabel)}</div>
            <div style="font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:#1C1917;margin-top:2px;">${escapeHtml(stop.venue)}</div>
            <div style="font-size:12px;color:#57534E;margin-top:2px;">${escapeHtml(stop.cityZh)} · ${escapeHtml(stop.venueZh)}</div>
            <div style="font-size:12px;color:#78716C;margin-top:6px;">${escapeHtml(stop.dateRange)}</div>
          </div>
        `;

        marker.bindPopup(popupHtml, { closeButton: true });
        marker.on('click', () => {
          onSelectShowmanStopRef.current?.(stop.id);
        });
        marker.addTo(layer);
      }
      return;
    }

    const clusters = clusterVenuesByZoom(venues, currentZoom);

    for (const item of clusters) {
      if (item.isCluster) {
        const firstCity = item.venues[0]?.cityId ?? '';
        const marker = L.marker([item.lat, item.lng], {
          icon: createClusterDivIcon(
            item.venues.length,
            `${item.venues.length} 座剧场 (${firstCity})`
          ),
        });
        marker.on('click', () => {
          const bounds = L.latLngBounds(
            item.venues.map((v) => [v.lat, v.lng] as [number, number])
          );
          map.flyToBounds(bounds, {
            padding: [70, 70],
            maxZoom: 16,
            duration: 0.75,
          });
        });
        marker.addTo(layer);
      } else {
        const venue = item.venues[0];
        const isSelected = venue.id === selectedVenueId;
        const isFav = favoriteIds?.has(venue.id) ?? false;
        const isVis = visitedIds?.has(venue.id) ?? false;

        const marker = L.marker([venue.lat, venue.lng], {
          icon: createVenueDivIcon(venue, isSelected, isFav, isVis),
          zIndexOffset: isSelected ? 700 : 100,
        });

        const popupHtml = `
          <div style="padding:12px 14px;">
            <div style="font-size:11px;color:#881337;font-weight:600;">${escapeHtml(venue.categoryLabel)} · ${venue.capacity} 座</div>
            <div style="font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:#1C1917;margin-top:2px;">${escapeHtml(venue.name)}</div>
            <div style="font-size:12px;color:#57534E;">${escapeHtml(venue.nameZh)}</div>
            ${
              venue.currentShow
                ? `<div style="margin-top:6px;padding-top:6px;border-top:1px solid #EFECE6;font-size:12px;color:#1C1917;"><strong>${escapeHtml(venue.currentShow)}</strong> ${venue.currentShowZh ? escapeHtml(venue.currentShowZh) : ''}</div>`
                : ''
            }
            <div style="margin-top:4px;font-size:11px;color:#78716C;">距 ${escapeHtml(venue.walkOrigin)} 约 ${venue.walkMinutes} 分钟${venue.priceRange ? ` · ${escapeHtml(venue.priceRange)}` : ''}</div>
          </div>
        `;

        marker.bindPopup(popupHtml, { closeButton: true });
        marker.on('click', () => {
          onSelectVenueRef.current?.(venue.id);
        });
        marker.addTo(layer);
      }
    }
  }, [
    mode,
    venues,
    currentZoom,
    selectedVenueId,
    favoriteIds,
    visitedIds,
    showmanStops,
    activeShowmanStopId,
    tourPalette,
  ]);

  const themeClass =
    tileTheme === 'editorial'
      ? 'map-theme-editorial'
      : tileTheme === 'night'
        ? 'map-theme-night'
        : '';

  return (
    <div
      data-testid={mode === 'showman' ? 'showman-map-canvas' : 'atlas-map-canvas'}
      className={`relative h-full w-full overflow-hidden bg-[#EFECE6] ${themeClass}`}
      style={{
        backgroundImage:
          'radial-gradient(rgba(120, 113, 108, 0.16) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
