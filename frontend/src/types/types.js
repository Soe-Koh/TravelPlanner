/**
 * Core Types/Interfaces für den Travel Planner
 */

/**
 * @typedef {Object} Weather
 * @property {number} temp_max - Maximale Temperatur in °C
 * @property {number} temp_min - Minimale Temperatur in °C
 * @property {number} precipitation - Niederschlag in mm
 * @property {number} windspeed - Windgeschwindigkeit in km/h
 * @property {boolean} isHistorical - true = historische Durchschnittswerte, false = Prognose
 * @property {string} date - Datum im Format YYYY-MM-DD
 */

/**
 * @typedef {Object} Stage
 * @property {string} id - Eindeutige ID (UUID)
 * @property {string} name - Etappen-Name (z.B. "Berlin", "Paris")
 * @property {number} lat - Breitengrad
 * @property {number} lng - Längengrad
 * @property {string} startDate - Startdatum (YYYY-MM-DD)
 * @property {string} endDate - Enddatum (YYYY-MM-DD)
 * @property {number} order - Reihenfolge in der Route (0, 1, 2...)
 * @property {Weather[]} weather - Array von Wetter-Daten pro Tag
 */

/**
 * @typedef {Object} Route
 * @property {string} id - Eindeutige ID (UUID)
 * @property {string} name - Name der Reise (z.B. "Urlaub 2026")
 * @property {Stage[]} stages - Array von Etappen
 * @property {string} createdAt - Erstellungsdatum (ISO String)
 * @property {string} updatedAt - Letztes Update (ISO String)
 */

export {};
