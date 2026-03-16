/**
 * OpenStreetMap Nominatim Geocoding Service
 * - Konvertiert Adressen zu Koordinaten (lat, lng)
 * - Kostenlos, keine API-Keys nötig
 * - Rate-Limit: 1 Anfrage pro Sekunde
 */

import axios from 'axios';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

// Simple rate limiting
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1100; // 1.1 Sekunden

/**
 * Warte bis die nächste Anfrage erlaubt ist (Rate Limiting)
 */
function waitForRateLimit() {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    return new Promise((resolve) => {
      setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest);
    });
  }

  return Promise.resolve();
}

/**
 * Adresse zu Koordinaten konvertieren
 * @param {string} address - z.B. "Berlin, Germany"
 * @returns {Promise<Object|null>} { lat, lng, fullAddress } oder null
 */
export async function geocodeAddress(address) {
  try {
    if (!address || address.trim().length === 0) {
      console.error('Adresse ist leer');
      return null;
    }

    // Rate limiting
    await waitForRateLimit();
    lastRequestTime = Date.now();

    console.log(`Geocoding: ${address}`);

    const response = await axios.get(NOMINATIM_URL, {
      params: {
        q: address,
        format: 'json',
        limit: 1,
        'accept-language': 'de',
      },
      timeout: 10000,
      headers: {
        'User-Agent': 'TravelPlanner-App',
      },
    });

    if (!response.data || response.data.length === 0) {
      console.warn('Keine Ergebnisse für Adresse:', address);
      return null;
    }

    const result = response.data[0];
    return {
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      fullAddress: result.display_name,
      name: result.name || address,
    };
  } catch (error) {
    console.error('Fehler beim Geocoding:', error);
    return null;
  }
}

/**
 * Koordinaten zu Adresse konvertieren (Reverse Geocoding)
 * @param {number} lat - Breitengrad
 * @param {number} lng - Längengrad
 * @returns {Promise<Object|null>} { address, name } oder null
 */
export async function reverseGeocode(lat, lng) {
  try {
    // Rate limiting
    await waitForRateLimit();
    lastRequestTime = Date.now();

    console.log(`Reverse geocoding: ${lat}, ${lng}`);

    const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: {
        format: 'json',
        lat,
        lon: lng,
        'zoom': 10,
        'accept-language': 'de',
      },
      timeout: 10000,
      headers: {
        'User-Agent': 'TravelPlanner-App',
      },
    });

    if (!response.data) {
      console.warn('Keine Ergebnisse für Koordinaten:', lat, lng);
      return null;
    }

    return {
      address: response.data.display_name,
      name: response.data.address?.city ||
            response.data.address?.town ||
            response.data.address?.village ||
            response.data.name ||
            'Unbekannter Ort',
    };
  } catch (error) {
    console.error('Fehler beim Reverse Geocoding:', error);
    return null;
  }
}
