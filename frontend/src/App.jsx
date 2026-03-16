import React, { useState, useEffect } from 'react';
import Map from './components/Map';
import StageForm from './components/StageForm';
import StageList from './components/StageList';
import ImportCruise from './components/ImportCruise';
import WeatherSummary from './components/WeatherSummary';
import CityInfo from './components/CityInfo';
import * as storageService from './services/storageService';
import * as weatherService from './services/weatherService';
import * as geocodingService from './services/geocodingService';
import * as countryService from './services/countryService';
import './App.css';
import './styles/components.css';
import './styles/Map.css';
import './styles/WeatherSummary.css';
import './styles/CityInfo.css';

/**
 * UUID Generator (da crypto-js das nicht unterstützt, nutzen wir einen einfachen Generator)
 */
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

function App() {
  const [currentRoute, setCurrentRoute] = useState(null);
  const [allRoutes, setAllRoutes] = useState([]);
  const [weatherData, setWeatherData] = useState({});
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [pendingMapStage, setPendingMapStage] = useState(null);
  const [routeName, setRouteName] = useState('');
  const [showRouteNameModal, setShowRouteNameModal] = useState(false);
  const [showImportCruise, setShowImportCruise] = useState(false);
  const [showStageForm, setShowStageForm] = useState(false);
  const [showCityInfo, setShowCityInfo] = useState(false);
  const [selectedCityForInfo, setSelectedCityForInfo] = useState(null);
  const [cityInfo, setCityInfo] = useState(null);
  const [loadingCityInfo, setLoadingCityInfo] = useState(false);
  const [cityInfoError, setCityInfoError] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('travelplanner-darkmode');
    return saved ? JSON.parse(saved) : false;
  });

  // Load routes from localStorage on mount
  useEffect(() => {
    console.log('📦 App mounting - loading from localStorage...');
    const routes = storageService.getAllRoutes();
    console.log('Routes from storage:', routes);
    setAllRoutes(routes);

    let currentRoute = storageService.getCurrentRoute();
    console.log('Current route from storage:', currentRoute);
    if (!currentRoute && routes.length > 0) {
      currentRoute = routes[0];
      storageService.setCurrentRoute(currentRoute.id);
    }

    console.log('Setting currentRoute to:', currentRoute);
    setCurrentRoute(currentRoute);
  }, []);

  // Save dark mode to localStorage and apply to document
  useEffect(() => {
    localStorage.setItem('travelplanner-darkmode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [darkMode]);

  // Fetch city info when selectedCityForInfo changes
  useEffect(() => {
    if (!selectedCityForInfo) {
      setCityInfo(null);
      setCityInfoError(null);
      return;
    }

    const fetchCityInfo = async () => {
      setLoadingCityInfo(true);
      setCityInfoError(null);

      try {
        // Versuche zuerst Cache zu nutzen
        let info = countryService.getCachedCountryInfo(selectedCityForInfo.name);

        if (!info) {
          // Sonst fetch von API
          info = await countryService.getCityCountryInfo(selectedCityForInfo.name, selectedCityForInfo.lat, selectedCityForInfo.lng);
          // Cache speichern
          countryService.setCachedCountryInfo(selectedCityForInfo.name, info);
        }

        setCityInfo(info);
        setShowCityInfo(true);
      } catch (error) {
        console.error('Error fetching city info:', error);
        setCityInfoError(error.message || 'Informationen konnten nicht geladen werden');
      } finally {
        setLoadingCityInfo(false);
      }
    };

    fetchCityInfo();
  }, [selectedCityForInfo]);

  // Save current route to localStorage whenever it changes
  useEffect(() => {
    if (currentRoute) {
      storageService.saveRoute(currentRoute);
    }
  }, [currentRoute]);

  // Fetch weather data for all stages in current route
  useEffect(() => {
    if (!currentRoute || !currentRoute.stages || currentRoute.stages.length === 0) {
      return;
    }

    console.log('🌤️ Fetching weather for stages...');
    const fetchAllWeather = async () => {
      setIsLoadingWeather(true);
      const newWeatherData = { ...weatherData };

      for (const stage of currentRoute.stages) {
        try {
          console.log(`📍 Fetching weather for ${stage.name} at (${stage.lat}, ${stage.lng})`);
          const weather = await weatherService.fetchWeather(
            stage.startDate,
            stage.endDate,
            stage.lat,
            stage.lng
          );
          newWeatherData[stage.id] = weather;
        } catch (error) {
          console.error(`Error fetching weather for ${stage.name}:`, error);
          newWeatherData[stage.id] = [];
        }
      }

      setWeatherData(newWeatherData);
      setIsLoadingWeather(false);
    };

    fetchAllWeather();
  }, [currentRoute?.id, JSON.stringify(currentRoute?.stages)]);

  /**
   * Create new route
   */
  const handleCreateRoute = () => {
    console.log('🔵 handleCreateRoute aufgerufen!');
    console.log('currentState - showRouteNameModal:', showRouteNameModal);
    setShowRouteNameModal(true);
    console.log('🟢 setShowRouteNameModal(true) aufgerufen');
  };

  const handleConfirmRouteName = () => {
    if (!routeName.trim()) {
      alert('Bitte geben Sie einen Namen ein');
      return;
    }

    const newRoute = {
      id: generateId(),
      name: routeName,
      stages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storageService.saveRoute(newRoute);
    const updatedRoutes = [...allRoutes, newRoute];
    setAllRoutes(updatedRoutes);
    setCurrentRoute(newRoute);
    setRouteName('');
    setShowRouteNameModal(false);
  };

  /**
   * Switch to different route
   */
  const handleLoadRoute = (routeId) => {
    const route = storageService.getRoute(routeId);
    if (route) {
      setCurrentRoute(route);
      storageService.setCurrentRoute(routeId);
    }
  };

  /**
   * Delete route
   */
  const handleDeleteRoute = (routeId) => {
    if (!window.confirm('Sind Sie sicher, dass Sie diese Route löschen möchten?')) {
      return;
    }

    storageService.deleteRoute(routeId);
    const updatedRoutes = allRoutes.filter((r) => r.id !== routeId);
    setAllRoutes(updatedRoutes);

    if (currentRoute?.id === routeId) {
      if (updatedRoutes.length > 0) {
        setCurrentRoute(updatedRoutes[0]);
      } else {
        setCurrentRoute(null);
      }
    }
  };

  /**
   * Handle map click - await name/date input
   */
  const handleMapClick = async (lat, lng) => {
    console.log('🗺️ Map clicked at:', lat, lng);
    console.log('🔄 Reverse geocoding...');

    // Reverse geocoding um Namen zu bekommen
    const locationName = await geocodingService.reverseGeocode(lat, lng);
    console.log('📍 Reverse geocode result:', locationName);

    setPendingMapStage({
      lat,
      lng,
      name: locationName?.name || `Ort (${lat.toFixed(3)}, ${lng.toFixed(3)})`
    });
  };

  /**
   * Add stage from coordinates (after map click)
   */
  const handleAddStage = (startDate, endDate) => {
    console.log('➕ handleAddStage called with:', startDate, endDate);
    console.log('pendingMapStage:', pendingMapStage);

    if (!currentRoute) {
      alert('Bitte erstellen Sie zuerst eine Route');
      return;
    }

    if (!pendingMapStage) {
      alert('Bitte klicken Sie auf der Karte um Koordinaten zu erfassen');
      return;
    }

    const newStage = {
      id: generateId(),
      name: pendingMapStage.name,
      lat: pendingMapStage.lat,
      lng: pendingMapStage.lng,
      startDate,
      endDate,
      order: currentRoute.stages.length,
      weather: [],
    };

    console.log('✅ New stage created:', newStage);

    const updatedRoute = { ...currentRoute };
    updatedRoute.stages.push(newStage);
    setCurrentRoute(updatedRoute);
    setPendingMapStage(null);
  };

  /**
   * Add stage from address
   */
  const handleAddStageFromAddress = async (address, startDate, endDate) => {
    if (!currentRoute) {
      alert('Bitte erstellen Sie zuerst eine Route');
      return;
    }

    const geocoded = await geocodingService.geocodeAddress(address);
    if (!geocoded) {
      alert('Adresse nicht gefunden. Bitte versuchen Sie es mit einer anderen Adresse.');
      return;
    }

    const newStage = {
      id: generateId(),
      name: geocoded.name || address,
      lat: geocoded.lat,
      lng: geocoded.lng,
      startDate,
      endDate,
      order: currentRoute.stages.length,
      weather: [],
    };

    const updatedRoute = { ...currentRoute };
    updatedRoute.stages.push(newStage);
    setCurrentRoute(updatedRoute);
  };

  /**
   * Reorder stages
   */
  const handleReorderStages = (reorderedStages) => {
    if (!currentRoute) return;

    const updatedRoute = { ...currentRoute };
    reorderedStages.forEach((stage, index) => {
      stage.order = index;
    });
    updatedRoute.stages = reorderedStages;
    updatedRoute.updatedAt = new Date().toISOString();
    setCurrentRoute(updatedRoute);
  };

  /**
   * Delete stage
   */
  const handleDeleteStage = (stageId) => {
    if (!currentRoute) return;

    const updatedRoute = { ...currentRoute };
    updatedRoute.stages = updatedRoute.stages.filter((s) => s.id !== stageId);
    updatedRoute.stages.forEach((stage, index) => {
      stage.order = index;
    });
    updatedRoute.updatedAt = new Date().toISOString();
    setCurrentRoute(updatedRoute);

    // Remove weather data
    const newWeatherData = { ...weatherData };
    delete newWeatherData[stageId];
    setWeatherData(newWeatherData);
  };

  /**
   * Handle marker drag - updates coordinates and auto-updates name via reverse geocoding
   */
  const handleMarkerDrag = async (stageId, coordinates) => {
    if (!currentRoute) return;

    const updatedRoute = { ...currentRoute };
    const stage = updatedRoute.stages.find((s) => s.id === stageId);
    if (stage) {
      stage.lat = coordinates.lat;
      stage.lng = coordinates.lng;

      // Reverse geocode to update the stage name based on new coordinates
      try {
        console.log(`🔄 Reverse geocoding for dragged marker at (${coordinates.lat}, ${coordinates.lng})`);
        const locationName = await geocodingService.reverseGeocode(coordinates.lat, coordinates.lng);
        stage.name = locationName?.name || `Ort (${coordinates.lat.toFixed(3)}, ${coordinates.lng.toFixed(3)})`;
        console.log(`✅ Stage name updated to: ${stage.name}`);
      } catch (error) {
        console.error('Error reverse geocoding during marker drag:', error);
        // Keep existing name if reverse geocoding fails
      }

      updatedRoute.updatedAt = new Date().toISOString();
      setCurrentRoute(updatedRoute);
    }
  };

  /**
   * Update stage dates
   */
  const handleUpdateStageDates = (stageId, startDate, endDate) => {
    if (!currentRoute) return;

    // Validate dates
    if (new Date(startDate) > new Date(endDate)) {
      alert('Startdatum muss vor Enddatum liegen');
      return;
    }

    const updatedRoute = { ...currentRoute };
    const stage = updatedRoute.stages.find((s) => s.id === stageId);
    if (stage) {
      stage.startDate = startDate;
      stage.endDate = endDate;
      updatedRoute.updatedAt = new Date().toISOString();
      setCurrentRoute(updatedRoute);
      console.log(`✅ Stage dates updated: ${startDate} - ${endDate}`);
    }
  };

  /**
   * Change journey start date - shifts all stages
   */
  const handleChangeJourneyStartDate = (newStartDate) => {
    if (!currentRoute || !currentRoute.stages || currentRoute.stages.length === 0) {
      return;
    }

    const oldStartDate = new Date(currentRoute.stages[0].startDate);
    const newDate = new Date(newStartDate);
    const diffMs = newDate - oldStartDate;
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    const addDays = (dateStr, days) => {
      const [year, month, day] = dateStr.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      date.setDate(date.getDate() + days);
      const resultYear = date.getFullYear();
      const resultMonth = String(date.getMonth() + 1).padStart(2, '0');
      const resultDay = String(date.getDate()).padStart(2, '0');
      return `${resultYear}-${resultMonth}-${resultDay}`;
    };

    const updatedRoute = { ...currentRoute };
    updatedRoute.stages = updatedRoute.stages.map((stage) => ({
      ...stage,
      startDate: addDays(stage.startDate, diffDays),
      endDate: addDays(stage.endDate, diffDays),
    }));
    updatedRoute.updatedAt = new Date().toISOString();
    setCurrentRoute(updatedRoute);
    console.log(`✅ Journey shifted by ${diffDays} days`);
  };

  /**
   * Import cruise with ports - geocode and calculate sea waypoints
   */
  const handleImportCruise = async (cruiseData) => {
    try {
      // Create new route
      const newRoute = {
        id: generateId(),
        name: cruiseData.name,
        stages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // First pass: Geocode all ports (except "Auf See")
      const portCoordinates = {};
      const ports = cruiseData.ports;

      console.log('🌐 Geocoding ports...');
      for (let i = 0; i < ports.length; i++) {
        const port = ports[i];

        if (port.name.match(/Auf See|auf\s+see/i)) {
          console.log(`⛵ Calculating waypoint for: ${port.name}`);
          continue; // Skip "Auf See" for now
        }

        console.log(`🌐 Geocoding port: ${port.name}`);
        const geocoded = await geocodingService.geocodeAddress(port.name);

        if (geocoded) {
          portCoordinates[i] = { lat: geocoded.lat, lng: geocoded.lng, name: geocoded.name || port.name };
          console.log(`✅ Geocoded: ${port.name} -> (${geocoded.lat}, ${geocoded.lng})`);
        } else {
          console.warn(`⚠️ Could not geocode: ${port.name}`);
        }
      }

      // Second pass: Create stages and calculate "Auf See" waypoints
      for (let i = 0; i < ports.length; i++) {
        const port = ports[i];
        const nextPort = ports[i + 1];
        const endDate = nextPort ? nextPort.date : port.date;

        let stageCoords = null;
        let stageName = port.name;

        if (port.name.match(/Auf See|auf\s+see/i)) {
          // Calculate waypoint between previous and next real port
          let prevCoords = null;
          let nextCoords = null;

          // Find previous port coordinates
          for (let j = i - 1; j >= 0; j--) {
            if (portCoordinates[j]) {
              prevCoords = portCoordinates[j];
              break;
            }
          }

          // Find next port coordinates
          for (let j = i + 1; j < ports.length; j++) {
            if (portCoordinates[j]) {
              nextCoords = portCoordinates[j];
              break;
            }
          }

          if (prevCoords && nextCoords) {
            // Calculate midpoint between ports
            const midLat = (prevCoords.lat + nextCoords.lat) / 2;
            const midLng = (prevCoords.lng + nextCoords.lng) / 2;

            stageCoords = { lat: midLat, lng: midLng };

            // Generate name based on direction
            const direction = nextCoords.lng > prevCoords.lng ? 'Westlich' : 'Östlich';
            stageName = `${direction} (zwischen ${prevCoords.name} und ${nextCoords.name})`;

            console.log(`⛵ Waypoint calculated: ${stageName} -> (${midLat}, ${midLng})`);
          } else if (prevCoords) {
            // Only have previous, use same coords
            stageCoords = prevCoords;
            stageName = `Auf See (von ${prevCoords.name})`;
          }
        } else {
          // Regular port
          if (portCoordinates[i]) {
            stageCoords = portCoordinates[i];
            stageName = portCoordinates[i].name;
          } else {
            // Fallback: try to geocode now if not done before
            const geocoded = await geocodingService.geocodeAddress(port.name);
            if (geocoded) {
              stageCoords = { lat: geocoded.lat, lng: geocoded.lng };
              stageName = geocoded.name || port.name;
            }
          }
        }

        if (stageCoords) {
          const newStage = {
            id: generateId(),
            name: stageName,
            lat: stageCoords.lat,
            lng: stageCoords.lng,
            startDate: port.date,
            endDate: endDate,
            order: newRoute.stages.length,
            weather: [],
          };
          newRoute.stages.push(newStage);
          console.log(`✅ Stage added: ${newStage.name}`);
        }
      }

      // Save and activate route
      storageService.saveRoute(newRoute);
      const updatedRoutes = [...allRoutes, newRoute];
      setAllRoutes(updatedRoutes);
      setCurrentRoute(newRoute);
      setShowImportCruise(false);
      alert(`✅ Reise "${cruiseData.name}" importiert mit ${newRoute.stages.length} Etappen!`);
    } catch (error) {
      console.error('Error importing cruise:', error);
      alert(`❌ Fehler beim Import: ${error.message}`);
    }
  };

  if (!currentRoute) {
    console.log('✅ Rendering EMPTY STATE (currentRoute is null)');
    return (
      <div className="app-empty">
        <div className="empty-content">
          <h1>🧳 Travel Planner</h1>
          <p>Planen Sie Ihre Reise mit intelligenten Wetterprognosen</p>
          <button className="btn-primary btn-large" onClick={handleCreateRoute}>
            + Neue Route erstellen
          </button>
          <button className="btn-secondary btn-large" onClick={() => setShowImportCruise(true)}>
            🚢 Reise importieren
          </button>
        </div>

        {/* Import Cruise Dialog */}
        {showImportCruise && (
          <ImportCruise
            onImport={handleImportCruise}
            onCancel={() => setShowImportCruise(false)}
          />
        )}

        {/* Route Name Modal - MUSS AUCH IM EMPTY STATE ANGEZEIGT WERDEN! */}
        {showRouteNameModal && (
          <div className="modal-overlay" onClick={() => setShowRouteNameModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Neue Route</h2>
              <input
                type="text"
                placeholder="z.B. Urlaub 2026"
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleConfirmRouteName();
                }}
                autoFocus
              />
              <div className="modal-actions">
                <button onClick={handleConfirmRouteName} className="btn-primary">
                  Erstellen
                </button>
                <button onClick={() => setShowRouteNameModal(false)} className="btn-secondary">
                  Abbrechen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  console.log('✅ Rendering MAIN APP (currentRoute exists)');
  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>🧳 Travel Planner</h1>
          <div className="route-selector">
            <select
              value={currentRoute.id}
              onChange={(e) => handleLoadRoute(e.target.value)}
              className="route-dropdown"
            >
              {allRoutes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.name}
                </option>
              ))}
            </select>
            <button onClick={handleCreateRoute} className="btn-small" title="Neue Route">
              +
            </button>
            <button
              onClick={() => setShowStageForm(!showStageForm)}
              className="btn-small"
              title="Etappe hinzufügen"
            >
              ✚
            </button>
            <button
              onClick={() => setShowImportCruise(true)}
              className="btn-small"
              title="Reise importieren"
            >
              🚢
            </button>
            <button
              onClick={() => handleDeleteRoute(currentRoute.id)}
              className="btn-small btn-delete"
              title="Route löschen"
            >
              🗑️
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="btn-small"
              title={darkMode ? 'Helles Design' : 'Dunkles Design'}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="app-main">
        {/* Weather Summary Sidebar */}
        <div className="left-sidebar">
          <WeatherSummary
            stages={currentRoute.stages}
            weatherData={weatherData}
            isLoading={isLoadingWeather}
            onSelectStage={(stage) => setSelectedCityForInfo(stage)}
            selectedStageId={selectedCityForInfo?.id || null}
          />
        </div>

        {/* Map Section */}
        <div className="map-section">
          <Map
            stages={currentRoute.stages}
            onMapClick={handleMapClick}
            onStageMarkerDrag={handleMarkerDrag}
            center={currentRoute.stages.length > 0 ? undefined : [51.505, -0.09]}
          />
        </div>

        {/* Right Panel */}
        <div className="right-panel">
          <div className="panel-scroll">
            {currentRoute.stages.length > 0 && (
              <div className="journey-start-date-control">
                <label>Reisestartdatum</label>
                <input
                  type="date"
                  value={currentRoute.stages[0]?.startDate || ''}
                  onChange={(e) => handleChangeJourneyStartDate(e.target.value)}
                  className="date-input-control"
                />
                <p className="control-hint">Verschiebt alle Etappen um diesen Betrag</p>
              </div>
            )}

            {/* Toggle zwischen StageForm und CityInfo */}
            {(showCityInfo || selectedCityForInfo) && (
              <div className="panel-tabs">
                <button
                  className={`tab-button ${!showCityInfo ? 'active' : ''}`}
                  onClick={() => setShowCityInfo(false)}
                >
                  ➕ Etappe erstellen
                </button>
                <button
                  className={`tab-button ${showCityInfo ? 'active' : ''}`}
                  onClick={() => setShowCityInfo(true)}
                  disabled={!selectedCityForInfo}
                >
                  📍 Stadt-Info
                </button>
              </div>
            )}

            {showCityInfo && selectedCityForInfo ? (
              <CityInfo
                cityName={selectedCityForInfo.name}
                countryInfo={cityInfo}
                isLoading={loadingCityInfo}
                error={cityInfoError}
                onBack={() => setShowCityInfo(false)}
              />
            ) : (
              (showStageForm || pendingMapStage) && (
                <StageForm
                  onAddStage={handleAddStage}
                  onAddStageFromAddress={handleAddStageFromAddress}
                  disableFormulars={!pendingMapStage}
                  selectedStage={null}
                />
              )
            )}

            <StageList
              stages={currentRoute.stages}
              onDelete={handleDeleteStage}
              onUpdateDates={handleUpdateStageDates}
              weatherData={weatherData}
              onSelectCityInfo={(stage) => setSelectedCityForInfo(stage)}
            />

            {isLoadingWeather && (
              <div className="loading-indicator">
                <p>⏳ Wetterdaten werden geladen...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pending Map Stage Indicator */}
      {pendingMapStage && (
        <div className="pending-indicator">
          ✅ Koordinaten erfasst: ({pendingMapStage.lat.toFixed(3)}, {pendingMapStage.lng.toFixed(3)})
          <button
            onClick={() => setPendingMapStage(null)}
            className="btn-small"
          >
            ✕
          </button>
        </div>
      )}

      {/* Import Cruise Dialog */}
      {showImportCruise && (
        <ImportCruise
          onImport={handleImportCruise}
          onCancel={() => setShowImportCruise(false)}
        />
      )}
    </div>
  );
}

export default App;
