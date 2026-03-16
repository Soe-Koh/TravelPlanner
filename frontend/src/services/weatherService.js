/**
 * Open-Meteo Weather Service
 * - Forecast API für Prognosen (bis 16 Tage voraus)
 * - Archive API für historische Daten (bis 300 Jahre zurück)
 *
 * Fallback-Logik:
 * - Wenn Enddatum > 14 Tage in Zukunft: Nutze historische Mittelwerte der letzten 5 Jahre
 * - Wenn Startdatum >= heute und <= heute + 14 Tage: Nutze Forecast API
 * - Sonst: Nutze Archive API
 */

import axios from 'axios';

const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_API = 'https://archive-api.open-meteo.com/v1/archive';

const DAILY_PARAMS =
  'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,windspeed_10m_max,sunshine_duration,relative_humidity_2m_max,relative_humidity_2m_min,cloud_cover_mean,uv_index_max';

/**
 * Berechne die Durchschnittsdaten der letzten 5 Jahre für einen Zeitraum
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate - YYYY-MM-DD
 * @param {number} lat - Breitengrad
 * @param {number} lng - Längengrad
 * @returns {Promise<Array>} Array von täglichen Wetter-Daten
 */
async function getHistoricalAverage(startDate, endDate, lat, lng) {
  try {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = String(today.getMonth() + 1).padStart(2, '0');
    const currentDay = String(today.getDate()).padStart(2, '0');

    // Extract month-day from startDate and endDate (e.g., "03-13" from "2026-03-13")
    const monthDay1 = startDate.substring(5);
    const monthDay2 = endDate.substring(5);

    // Sammel Wetterdaten aus den letzten 5 Jahren
    const allData = [];
    const years = [currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4, currentYear - 5];

    for (const year of years) {
      const pastStartDate = `${year}-${monthDay1}`;
      const pastEndDate = `${year}-${monthDay2}`;

      try {
        const response = await axios.get(ARCHIVE_API, {
          params: {
            latitude: lat,
            longitude: lng,
            start_date: pastStartDate,
            end_date: pastEndDate,
            daily: DAILY_PARAMS,
            temperature_unit: 'celsius',
          },
          timeout: 10000,
        });

        if (response.data.daily) {
          allData.push(response.data.daily);
        }
      } catch (error) {
        console.warn(`Fehler beim Abrufen von Daten für ${year}:`, error);
      }
    }

    // Berechne Durchschnittswerte
    if (allData.length === 0) {
      console.error('Keine historischen Daten verfügbar');
      return [];
    }

    // Generiere Basis-Daten für den Zeitraum (nur MM-DD)
    const start = new Date(startDate);
    const end = new Date(endDate);
    const baseDates = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      baseDates.push(`${month}-${day}`);
    }

    // Für jeden Basis-Datum durchschneiden über alle 5 Jahre
    const result = baseDates.map((baseDate) => {
      const temps_max = [];
      const temps_min = [];
      const precips = [];
      const winds = [];
      const sunshine = [];
      const humidity_max = [];
      const humidity_min = [];
      const cloud = [];
      const uv = [];

      // Durchsuche alle 5 Jahre nach diesem Datum
      allData.forEach((data) => {
        for (let i = 0; i < data.time.length; i++) {
          const fullDate = data.time[i]; // z.B. "2025-03-13"
          const datePart = fullDate.substring(5); // z.B. "03-13"

          if (datePart === baseDate) {
            if (data.temperature_2m_max?.[i] !== null && data.temperature_2m_max?.[i] !== undefined)
              temps_max.push(data.temperature_2m_max[i]);
            if (data.temperature_2m_min?.[i] !== null && data.temperature_2m_min?.[i] !== undefined)
              temps_min.push(data.temperature_2m_min[i]);
            if (data.precipitation_sum?.[i] !== null && data.precipitation_sum?.[i] !== undefined)
              precips.push(data.precipitation_sum[i]);
            if (data.windspeed_10m_max?.[i] !== null && data.windspeed_10m_max?.[i] !== undefined)
              winds.push(data.windspeed_10m_max[i]);
            if (data.sunshine_duration?.[i] !== null && data.sunshine_duration?.[i] !== undefined)
              sunshine.push(data.sunshine_duration[i]);
            if (data.relative_humidity_2m_max?.[i] !== null && data.relative_humidity_2m_max?.[i] !== undefined)
              humidity_max.push(data.relative_humidity_2m_max[i]);
            if (data.relative_humidity_2m_min?.[i] !== null && data.relative_humidity_2m_min?.[i] !== undefined)
              humidity_min.push(data.relative_humidity_2m_min[i]);
            if (data.cloud_cover_mean?.[i] !== null && data.cloud_cover_mean?.[i] !== undefined)
              cloud.push(data.cloud_cover_mean[i]);
            if (data.uv_index_max?.[i] !== null && data.uv_index_max?.[i] !== undefined)
              uv.push(data.uv_index_max[i]);
            break; // Nur eine Rolle pro Jahr
          }
        }
      });

      return {
        date: `${new Date().getFullYear()}-${baseDate}`, // Verwende aktuelles Jahr für Anzeige
        temp_max: temps_max.length > 0 ? Math.round((temps_max.reduce((a, b) => a + b) / temps_max.length) * 10) / 10 : null,
        temp_min: temps_min.length > 0 ? Math.round((temps_min.reduce((a, b) => a + b) / temps_min.length) * 10) / 10 : null,
        precipitation: precips.length > 0 ? Math.round((precips.reduce((a, b) => a + b) / precips.length) * 10) / 10 : 0,
        windspeed: winds.length > 0 ? Math.round((winds.reduce((a, b) => a + b) / winds.length) * 10) / 10 : 0,
        sunshine_duration: sunshine.length > 0 ? Math.round((sunshine.reduce((a, b) => a + b) / sunshine.length) * 10) / 10 : 0,
        precipitation_probability: precips.length > 0 ? Math.round((precips.reduce((a, b) => a + b) / precips.length) * 10) / 10 : 0,
        humidity_max: humidity_max.length > 0 ? Math.round((humidity_max.reduce((a, b) => a + b) / humidity_max.length)) : 0,
        humidity_min: humidity_min.length > 0 ? Math.round((humidity_min.reduce((a, b) => a + b) / humidity_min.length)) : 0,
        cloud_cover: cloud.length > 0 ? Math.round((cloud.reduce((a, b) => a + b) / cloud.length)) : 0,
        uv_index: uv.length > 0 ? Math.round((uv.reduce((a, b) => a + b) / uv.length) * 10) / 10 : 0,
        isHistorical: true,
      };
    });

    return result;
  } catch (error) {
    console.error('Fehler bei historischem Durchschnitt:', error);
    return [];
  }
}

/**
 * Prognose-Daten abrufen (bis 16 Tage voraus)
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate - YYYY-MM-DD
 * @param {number} lat - Breitengrad
 * @param {number} lng - Längengrad
 * @returns {Promise<Array>} Array von täglichen Wetter-Daten
 */
async function getForecast(startDate, endDate, lat, lng) {
  try {
    const response = await axios.get(FORECAST_API, {
      params: {
        latitude: lat,
        longitude: lng,
        start_date: startDate,
        end_date: endDate,
        daily: DAILY_PARAMS,
        temperature_unit: 'celsius',
      },
      timeout: 10000,
    });

    if (!response.data.daily) return [];

    const {
      time,
      temperature_2m_max,
      temperature_2m_min,
      precipitation_sum,
      precipitation_probability_max,
      windspeed_10m_max,
      sunshine_duration,
      relative_humidity_2m_max,
      relative_humidity_2m_min,
      cloud_cover_mean,
      uv_index_max,
    } = response.data.daily;

    return time.map((date, index) => ({
      date,
      temp_max: temperature_2m_max[index],
      temp_min: temperature_2m_min[index],
      precipitation: precipitation_sum[index],
      precipitation_probability: precipitation_probability_max?.[index] || 0,
      windspeed: windspeed_10m_max[index],
      sunshine_duration: sunshine_duration?.[index] || 0,
      humidity_max: relative_humidity_2m_max?.[index] || 0,
      humidity_min: relative_humidity_2m_min?.[index] || 0,
      cloud_cover: cloud_cover_mean?.[index] || 0,
      uv_index: uv_index_max?.[index] || 0,
      isHistorical: false,
    }));
  } catch (error) {
    console.error('Fehler beim Abrufen der Prognose:', error);
    return [];
  }
}

/**
 * Archiv-Daten abrufen (historische Daten)
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate - YYYY-MM-DD
 * @param {number} lat - Breitengrad
 * @param {number} lng - Längengrad
 * @returns {Promise<Array>} Array von täglichen Wetter-Daten
 */
async function getArchiveData(startDate, endDate, lat, lng) {
  try {
    const response = await axios.get(ARCHIVE_API, {
      params: {
        latitude: lat,
        longitude: lng,
        start_date: startDate,
        end_date: endDate,
        daily: DAILY_PARAMS,
        temperature_unit: 'celsius',
      },
      timeout: 10000,
    });

    if (!response.data.daily) return [];

    const {
      time,
      temperature_2m_max,
      temperature_2m_min,
      precipitation_sum,
      precipitation_probability_max,
      windspeed_10m_max,
      sunshine_duration,
      relative_humidity_2m_max,
      relative_humidity_2m_min,
      cloud_cover_mean,
      uv_index_max,
    } = response.data.daily;

    return time.map((date, index) => ({
      date,
      temp_max: temperature_2m_max[index],
      temp_min: temperature_2m_min[index],
      precipitation: precipitation_sum[index],
      precipitation_probability: precipitation_probability_max?.[index] || 0,
      windspeed: windspeed_10m_max[index],
      sunshine_duration: sunshine_duration?.[index] || 0,
      humidity_max: relative_humidity_2m_max?.[index] || 0,
      humidity_min: relative_humidity_2m_min?.[index] || 0,
      cloud_cover: cloud_cover_mean?.[index] || 0,
      uv_index: uv_index_max?.[index] || 0,
      isHistorical: true,
    }));
  } catch (error) {
    console.error('Fehler beim Abrufen der Archivdaten:', error);
    return [];
  }
}

/**
 * Intelligente Wetter-Abfrage mit Fallback-Logik
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate - YYYY-MM-DD
 * @param {number} lat - Breitengrad
 * @param {number} lng - Längengrad
 * @returns {Promise<Array>} Array von täglichen Wetter-Daten
 */
export async function fetchWeather(startDate, endDate, lat, lng) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDate);
    const end = new Date(endDate);

    const daysUntilEnd = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    const daysUntilStart = Math.ceil((start - today) / (1000 * 60 * 60 * 24));

    console.log(`Fetch weather for ${startDate} to ${endDate}`);
    console.log(`Days until start: ${daysUntilStart}, Days until end: ${daysUntilEnd}`);

    // Wenn Enddatum zu weit in der Zukunft: Historische Mittelwerte
    if (daysUntilEnd > 16) {
      console.log('Using historical average (more than 16 days in future)');
      return await getHistoricalAverage(startDate, endDate, lat, lng);
    }

    // Wenn Startdatum in der Zukunft und innerhalb von 16 Tagen: Prognose
    if (daysUntilStart >= 0 && daysUntilStart <= 16) {
      console.log('Using forecast');
      return await getForecast(startDate, endDate, lat, lng);
    }

    // Wenn ganz in der Vergangenheit: Archive mit Fallback
    console.log('Using archive data for past dates');
    let archiveData = await getArchiveData(startDate, endDate, lat, lng);

    if (!archiveData || archiveData.length === 0) {
      console.log('Archive data empty, falling back to historical average');
      archiveData = await getHistoricalAverage(startDate, endDate, lat, lng);
    }

    return archiveData;
  } catch (error) {
    console.error('Fehler beim Abrufen von Wetterdaten:', error);
    return [];
  }
}

/**
 * Wetter-Icon basierend auf Bedingungen
 * Returns icon name für Font Awesome (z.B. "cloud-rain")
 * @param {Object} weatherData - Wetter-Daten
 * @returns {string} Font Awesome Icon-Name
 */
export function getWeatherIcon(weatherData) {
  if (!weatherData) return 'cloud-question';

  const { temp_max, precipitation, cloud_cover, uv_index } = weatherData;

  // Heavy rain (>10mm)
  if (precipitation > 10) return 'cloud-rain-heavy';

  // Rain with thunder
  if (precipitation > 5 && uv_index > 4) return 'cloud-bolt';

  // Light to moderate rain
  if (precipitation > 1) return 'cloud-rain';

  // Drizzle
  if (precipitation > 0) return 'cloud-drizzle';

  // Snow
  if (temp_max < 0) return 'snowflake';

  // Cloudy or grey
  if (cloud_cover > 70) return 'cloud';

  // Partly cloudy
  if (cloud_cover > 30) return 'cloud-sun';

  // Clear/sunny
  return 'sun';
}

/**
 * Wetter-Symbol als Emoji (Legacy-Funktion für Kompatibilität)
 * @param {Object} weatherData - Wetter-Daten
 * @returns {string} Emoji oder Icon
 */
export function getWeatherEmoji(weatherData) {
  if (!weatherData) return '❓';

  const { temp_max, precipitation } = weatherData;

  if (precipitation > 5) return '🌧️';
  if (precipitation > 0) return '🌦️';
  if (temp_max < 0) return '❄️';
  if (temp_max < 10) return '☁️';
  if (temp_max < 20) return '🌤️';
  return '☀️';
}

/**
 * Wetter-Beschreibung
 * @param {Object} weatherData - Wetter-Daten
 * @returns {string} Wetter-Beschreibung
 */
export function getWeatherDescription(weatherData) {
  if (!weatherData) return 'Keine Daten';

  const { temp_max, temp_min, precipitation } = weatherData;

  let desc = `${Math.round(temp_min)}°C - ${Math.round(temp_max)}°C`;

  if (precipitation > 5) {
    desc += `, ${Math.round(precipitation)}mm Regen`;
  } else if (precipitation > 0) {
    desc += `, leichter Regen`;
  }

  return desc;
}
