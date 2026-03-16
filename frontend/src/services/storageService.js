/**
 * localStorage Service für Routenverwaltung
 */

const STORAGE_KEY = 'travelplanner_routes';
const CURRENT_ROUTE_KEY = 'travelplanner_current_route';

/**
 * Alle Routen aus localStorage laden
 * @returns {Array} Array von Routes
 */
export const getAllRoutes = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Fehler beim Laden von Routen:', error);
    return [];
  }
};

/**
 * Spezifische Route laden
 * @param {string} routeId - Route ID
 * @returns {Object|null} Route oder null
 */
export const getRoute = (routeId) => {
  const routes = getAllRoutes();
  return routes.find((r) => r.id === routeId) || null;
};

/**
 * Aktuelle Route laden
 * @returns {Object|null} Aktuelle Route oder null
 */
export const getCurrentRoute = () => {
  try {
    const routeId = localStorage.getItem(CURRENT_ROUTE_KEY);
    if (!routeId) return null;
    return getRoute(routeId);
  } catch (error) {
    console.error('Fehler beim Laden der aktuellen Route:', error);
    return null;
  }
};

/**
 * Route speichern (erstellen oder aktualisieren)
 * @param {Object} route - Route Objekt
 */
export const saveRoute = (route) => {
  try {
    const routes = getAllRoutes();
    const existingIndex = routes.findIndex((r) => r.id === route.id);

    if (existingIndex !== -1) {
      // Update existing
      route.updatedAt = new Date().toISOString();
      routes[existingIndex] = route;
    } else {
      // Create new
      route.createdAt = new Date().toISOString();
      route.updatedAt = new Date().toISOString();
      routes.push(route);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(routes));
    setCurrentRoute(route.id);
  } catch (error) {
    console.error('Fehler beim Speichern der Route:', error);
  }
};

/**
 * Route löschen
 * @param {string} routeId - Route ID
 */
export const deleteRoute = (routeId) => {
  try {
    const routes = getAllRoutes();
    const filtered = routes.filter((r) => r.id !== routeId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

    // Wenn die gelöschte Route die aktuelle war, clear it
    const currentId = localStorage.getItem(CURRENT_ROUTE_KEY);
    if (currentId === routeId) {
      localStorage.removeItem(CURRENT_ROUTE_KEY);
    }
  } catch (error) {
    console.error('Fehler beim Löschen der Route:', error);
  }
};

/**
 * Aktuelle Route setzen
 * @param {string} routeId - Route ID
 */
export const setCurrentRoute = (routeId) => {
  try {
    localStorage.setItem(CURRENT_ROUTE_KEY, routeId);
  } catch (error) {
    console.error('Fehler beim Setzen der aktuellen Route:', error);
  }
};

/**
 * Etappe zur Route hinzufügen
 * @param {string} routeId - Route ID
 * @param {Object} stage - Stage Objekt
 */
export const addStageToRoute = (routeId, stage) => {
  try {
    const route = getRoute(routeId);
    if (!route) {
      console.error('Route nicht gefunden:', routeId);
      return;
    }

    stage.order = route.stages.length;
    route.stages.push(stage);
    route.updatedAt = new Date().toISOString();
    saveRoute(route);
  } catch (error) {
    console.error('Fehler beim Hinzufügen der Etappe:', error);
  }
};

/**
 * Etappe entfernen
 * @param {string} routeId - Route ID
 * @param {string} stageId - Stage ID
 */
export const removeStageFromRoute = (routeId, stageId) => {
  try {
    const route = getRoute(routeId);
    if (!route) return;

    route.stages = route.stages.filter((s) => s.id !== stageId);
    // Reorder remaining stages
    route.stages.forEach((stage, index) => {
      stage.order = index;
    });
    route.updatedAt = new Date().toISOString();
    saveRoute(route);
  } catch (error) {
    console.error('Fehler beim Entfernen der Etappe:', error);
  }
};

/**
 * Etappe aktualisieren
 * @param {string} routeId - Route ID
 * @param {string} stageId - Stage ID
 * @param {Object} updates - Updated fields
 */
export const updateStage = (routeId, stageId, updates) => {
  try {
    const route = getRoute(routeId);
    if (!route) return;

    const stage = route.stages.find((s) => s.id === stageId);
    if (!stage) return;

    Object.assign(stage, updates);
    route.updatedAt = new Date().toISOString();
    saveRoute(route);
  } catch (error) {
    console.error('Fehler beim Aktualisieren der Etappe:', error);
  }
};

/**
 * Etappen reordern
 * @param {string} routeId - Route ID
 * @param {Array} reorderedStages - Neu geordnete Etappen
 */
export const reorderStages = (routeId, reorderedStages) => {
  try {
    const route = getRoute(routeId);
    if (!route) return;

    reorderedStages.forEach((stage, index) => {
      stage.order = index;
    });
    route.stages = reorderedStages;
    route.updatedAt = new Date().toISOString();
    saveRoute(route);
  } catch (error) {
    console.error('Fehler beim Reordern der Etappen:', error);
  }
};

/**
 * Clear all data
 */
export const clearAllData = () => {
  try {
    if (window.confirm('Sind Sie sicher, dass Sie alle Daten löschen möchten?')) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CURRENT_ROUTE_KEY);
    }
  } catch (error) {
    console.error('Fehler beim Löschen der Daten:', error);
  }
};
