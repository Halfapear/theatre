import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddSpecialModal } from './components/AddSpecialModal';
import { ExportModal } from './components/ExportModal';
import { ItineraryView } from './components/ItineraryView';
import { OxfordScheduleView } from './components/OxfordScheduleView';
import { SpecialsHubView } from './components/SpecialsHubView';
import { TheatreAtlasView } from './components/TheatreAtlasView';
import { ThematicTourView } from './components/ThematicTourView';
import { TopBar } from './components/TopBar';
import { THEATRES } from './data/theatresData';
import type {
  CityId,
  PrimarySection,
  SavedItineraryItem,
  ScheduledPerformance,
  SpecialConfig,
  TheatreVenue,
} from './types/theatre';
import {
  getAllSpecials,
  loadCustomSpecials,
  saveCustomSpecials,
} from './utils/specialsEngine';
import {
  loadItinerary,
  loadStringList,
  saveItinerary,
  saveStringList,
} from './utils/storage';

export default function App() {
  const [activeSection, setActiveSection] = useState<PrimarySection>('map');
  const [activeSpecialId, setActiveSpecialId] = useState<string | null>(null);
  const [activeCityId, setActiveCityId] = useState<CityId>('london');
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
    zoom: number;
    nonce: number;
  } | null>(null);
  const [pendingOxfordShowQuery, setPendingOxfordShowQuery] = useState<string | null>(
    null
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [addSpecialOpen, setAddSpecialOpen] = useState(false);

  const [customSpecials, setCustomSpecials] = useState<SpecialConfig[]>(() =>
    loadCustomSpecials()
  );
  const [itinerary, setItinerary] = useState<SavedItineraryItem[]>(() =>
    loadItinerary()
  );
  const [favoriteVenueList, setFavoriteVenueList] = useState<string[]>(() =>
    loadStringList('favorites')
  );
  const [visitedVenueList, setVisitedVenueList] = useState<string[]>(() =>
    loadStringList('visited')
  );

  useEffect(() => {
    saveCustomSpecials(customSpecials);
  }, [customSpecials]);

  useEffect(() => {
    saveItinerary(itinerary);
  }, [itinerary]);

  useEffect(() => {
    saveStringList('favorites', favoriteVenueList);
  }, [favoriteVenueList]);

  useEffect(() => {
    saveStringList('visited', visitedVenueList);
  }, [visitedVenueList]);

  const allSpecials = useMemo(
    () => getAllSpecials(customSpecials),
    [customSpecials]
  );

  const activeSpecial = useMemo(
    () => allSpecials.find((s) => s.id === activeSpecialId) ?? null,
    [allSpecials, activeSpecialId]
  );

  const favoriteVenueIds = useMemo(
    () => new Set(favoriteVenueList),
    [favoriteVenueList]
  );
  const visitedVenueIds = useMemo(
    () => new Set(visitedVenueList),
    [visitedVenueList]
  );

  const handleToggleFavoriteVenue = useCallback((venueId: string) => {
    setFavoriteVenueList((prev) =>
      prev.includes(venueId)
        ? prev.filter((id) => id !== venueId)
        : [...prev, venueId]
    );
  }, []);

  const handleToggleVisitedVenue = useCallback((venueId: string) => {
    setVisitedVenueList((prev) =>
      prev.includes(venueId)
        ? prev.filter((id) => id !== venueId)
        : [...prev, venueId]
    );
  }, []);

  const handleToggleItinerary = useCallback((perf: ScheduledPerformance) => {
    setItinerary((prev) => {
      const exists = prev.some((item) => item.performanceId === perf.id);
      if (exists) {
        return prev.filter((item) => item.performanceId !== perf.id);
      }
      return [
        ...prev,
        {
          performanceId: perf.id,
          date: perf.date,
          time: perf.time,
          slot: perf.slot,
          showId: perf.showId,
          lowPrice: perf.lowPrice,
          addedAt: new Date().toISOString(),
        },
      ];
    });
  }, []);

  const handleRemoveItineraryItem = useCallback((performanceId: string) => {
    setItinerary((prev) =>
      prev.filter((item) => item.performanceId !== performanceId)
    );
  }, []);

  const handleClearItinerary = useCallback(() => {
    setItinerary([]);
  }, []);

  const handleFlyToVenue = useCallback((venue: TheatreVenue) => {
    setFlyTarget({
      lat: venue.lat,
      lng: venue.lng,
      zoom: 16,
      nonce: Date.now(),
    });
  }, []);

  const handleJumpToTheatreOnMap = useCallback((theatreId: string) => {
    const venue = THEATRES.find((v) => v.id === theatreId);
    if (!venue) return;
    setActiveCityId(venue.cityId);
    setSelectedVenueId(venue.id);
    setActiveSection('map');
    setFlyTarget({
      lat: venue.lat,
      lng: venue.lng,
      zoom: 16,
      nonce: Date.now(),
    });
  }, []);

  const handleJumpToOxfordShow = useCallback((showId: string) => {
    setPendingOxfordShowQuery(showId);
    setActiveSection('specials');
    setActiveSpecialId('oxford-course');
  }, []);

  const handleOpenSpecial = useCallback((specialId: string) => {
    setActiveSection('specials');
    setActiveSpecialId(specialId);
  }, []);

  const handleAddCustomSpecial = useCallback((special: SpecialConfig) => {
    setCustomSpecials((prev) => [
      ...prev.filter((item) => item.id !== special.id),
      special,
    ]);
    setActiveSection('specials');
    setActiveSpecialId(special.id);
  }, []);

  const handleDeleteCustomSpecial = useCallback((specialId: string) => {
    setCustomSpecials((prev) => prev.filter((item) => item.id !== specialId));
    setActiveSpecialId((curr) => (curr === specialId ? null : curr));
  }, []);

  const clearPendingOxfordShowQuery = useCallback(() => {
    setPendingOxfordShowQuery(null);
  }, []);

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      <TopBar
        activeSection={activeSection}
        activeSpecialTitle={activeSpecial?.titleZh.split('·')[0].trim() ?? null}
        onSelectMap={() => setActiveSection('map')}
        onSelectSpecialsHub={() => {
          setActiveSection('specials');
          setActiveSpecialId(null);
        }}
        onSelectItinerary={() => setActiveSection('itinerary')}
        itineraryCount={itinerary.length}
      />

      {activeSection === 'map' && (
        <TheatreAtlasView
          activeCityId={activeCityId}
          onSelectCity={setActiveCityId}
          selectedVenueId={selectedVenueId}
          onSelectVenue={setSelectedVenueId}
          favoriteVenueIds={favoriteVenueIds}
          visitedVenueIds={visitedVenueIds}
          onToggleFavoriteVenue={handleToggleFavoriteVenue}
          onToggleVisitedVenue={handleToggleVisitedVenue}
          onJumpToOxfordShow={handleJumpToOxfordShow}
          flyTarget={flyTarget}
          onFlyToVenue={handleFlyToVenue}
        />
      )}

      {activeSection === 'specials' && !activeSpecial && (
        <SpecialsHubView
          specials={allSpecials}
          onOpenSpecial={handleOpenSpecial}
          onOpenAddModal={() => setAddSpecialOpen(true)}
          onDeleteCustomSpecial={handleDeleteCustomSpecial}
        />
      )}

      {activeSection === 'specials' &&
        activeSpecial &&
        activeSpecial.kind === 'show-tour' && (
          <ThematicTourView
            special={activeSpecial}
            onBackToHub={() => setActiveSpecialId(null)}
            onOpenTheatreInAtlas={handleJumpToTheatreOnMap}
            onOpenShowInOxford={handleJumpToOxfordShow}
          />
        )}

      {activeSection === 'specials' &&
        activeSpecial &&
        activeSpecial.kind === 'course' && (
          <OxfordScheduleView
            itinerary={itinerary}
            onToggleItinerary={handleToggleItinerary}
            onJumpToTheatreOnMap={handleJumpToTheatreOnMap}
            onBackToHub={() => setActiveSpecialId(null)}
            initialShowQuery={pendingOxfordShowQuery}
            onClearInitialShowQuery={clearPendingOxfordShowQuery}
          />
        )}

      {activeSection === 'itinerary' && (
        <ItineraryView
          itinerary={itinerary}
          favoriteVenueIds={favoriteVenueIds}
          visitedVenueIds={visitedVenueIds}
          onRemoveItineraryItem={handleRemoveItineraryItem}
          onClearItinerary={handleClearItinerary}
          onToggleFavoriteVenue={handleToggleFavoriteVenue}
          onJumpToTheatreOnMap={handleJumpToTheatreOnMap}
          onGoToOxfordSchedule={() => {
            setActiveSection('specials');
            setActiveSpecialId('oxford-course');
          }}
          onGoToMap={() => setActiveSection('map')}
          onOpenExport={() => setExportOpen(true)}
        />
      )}

      <AddSpecialModal
        isOpen={addSpecialOpen}
        onClose={() => setAddSpecialOpen(false)}
        onAddSpecial={handleAddCustomSpecial}
      />

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        itinerary={itinerary}
        favoriteVenueIds={favoriteVenueList}
        visitedVenueIds={visitedVenueList}
      />
    </div>
  );
}
