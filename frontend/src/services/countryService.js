import axios from 'axios';

/**
 * REST Countries API Service
 * Holt Land-Informationen basierend auf Stadtname
 */

const REST_COUNTRIES_API = 'https://restcountries.com/v3.1';
const NOMINATIM_API = 'https://nominatim.openstreetmap.org';

/**
 * Holt Land-Informationen für eine Stadt/Ort
 * @param {string} cityOrCountry - Stadtname oder Landname
 * @param {number} [lat] - Optionale Latitude (bevorzugt für Genauigkeit)
 * @param {number} [lng] - Optionale Longitude
 * @returns {Promise<Object>} { country, capital, currencies, flag, ... }
 */
export async function getCityCountryInfo(cityOrCountry, lat, lng) {
  try {
    if (!cityOrCountry || cityOrCountry.trim() === '') {
      return null;
    }

    let response = null;

    // Step 1: Koordinaten vorhanden → Reverse Geocoding (zuverlässigste Methode)
    if (lat != null && lng != null) {
      const countryNameOrCode = await getCountryFromCoordinates(lat, lng);
      if (countryNameOrCode) {
        if (countryNameOrCode.length === 2) {
          response = await searchCountryByAlphaCode(countryNameOrCode);
        } else {
          response = await searchCountryByName(countryNameOrCode);
        }
      }
    }

    // Step 2: Direkte Suche als Landname
    if (!response) {
      response = await searchCountryByName(cityOrCountry);
    }

    // Step 3: Text-basiertes Nominatim als letzter Fallback
    if (!response) {
      const countryNameOrCode = await getCountryFromNominatim(cityOrCountry);
      if (countryNameOrCode) {
        if (countryNameOrCode.length === 2) {
          response = await searchCountryByAlphaCode(countryNameOrCode);
        } else {
          response = await searchCountryByName(countryNameOrCode);
        }
      }
    }

    if (!response) {
      throw new Error(`Land für "${cityOrCountry}" nicht gefunden`);
    }

    return formatCountryInfo(response);
  } catch (error) {
    console.error('Fehler bei Country Lookup:', error);
    throw error;
  }
}

/**
 * Holt Landname via Nominatim Reverse Geocoding (Koordinaten → Land)
 * @private
 */
async function getCountryFromCoordinates(lat, lng) {
  try {
    const response = await axios.get(
      `${NOMINATIM_API}/reverse`,
      {
        params: {
          lat,
          lon: lng,
          format: 'json',
          accept_language: 'en'
        },
        timeout: 5000,
        headers: {
          'User-Agent': 'TravelPlanner/1.0'
        }
      }
    );

    if (response.data) {
      const result = response.data;
      if (result.address?.country) {
        return result.address.country;
      }
      if (result.address?.country_code) {
        return result.address.country_code.toUpperCase();
      }
    }
    return null;
  } catch (error) {
    console.error('Nominatim reverse geocoding (coords) error:', error);
    return null;
  }
}

/**
 * Holt Landname via Nominatim Reverse Geocoding
 * @private
 */
async function getCountryFromNominatim(cityName) {
  try {
    const response = await axios.get(
      `${NOMINATIM_API}/search`,
      {
        params: {
          q: cityName,
          format: 'json',
          limit: 1,
          accept_language: 'en',
          addressdetails: 1
        },
        timeout: 5000,
        headers: {
          'User-Agent': 'TravelPlanner/1.0'
        }
      }
    );

    if (response.data && response.data.length > 0) {
      const result = response.data[0];
      // Nominatim gibt address mit country_code + country zurück
      if (result.address && result.address.country) {
        return result.address.country;
      }
      // Fallback: Country Code zurückgeben
      if (result.address && result.address.country_code) {
        return result.address.country_code.toUpperCase();
      }
      // Fallback: Letztes Wort aus display_name parsen (z.B. "Bergen, Vestland, Norway" → "Norway")
      if (result.display_name) {
        const parts = result.display_name.split(',');
        const lastPart = parts[parts.length - 1].trim();
        if (lastPart.length > 2) {
          return lastPart;
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Nominatim reverse geocoding error:', error);
    return null;
  }
}

/**
 * Mappt Country Code (ISO 3166-1 alpha-2) zu Landname
 * @private
 */
function countryCodeToName(code) {
  const countryMap = {
    'AD': 'Andorra',
    'AE': 'United Arab Emirates',
    'AF': 'Afghanistan',
    'AG': 'Antigua and Barbuda',
    'AI': 'Anguilla',
    'AL': 'Albania',
    'AM': 'Armenia',
    'AO': 'Angola',
    'AQ': 'Antarctica',
    'AR': 'Argentina',
    'AS': 'American Samoa',
    'AT': 'Austria',
    'AU': 'Australia',
    'AW': 'Aruba',
    'AX': 'Åland Islands',
    'AZ': 'Azerbaijan',
    'BA': 'Bosnia and Herzegovina',
    'BB': 'Barbados',
    'BD': 'Bangladesh',
    'BE': 'Belgium',
    'BF': 'Burkina Faso',
    'BG': 'Bulgaria',
    'BH': 'Bahrain',
    'BI': 'Burundi',
    'BJ': 'Benin',
    'BL': 'Saint Barthélemy',
    'BM': 'Bermuda',
    'BN': 'Brunei',
    'BO': 'Bolivia',
    'BQ': 'Caribbean Netherlands',
    'BR': 'Brazil',
    'BS': 'Bahamas',
    'BT': 'Bhutan',
    'BV': 'Bouvet Island',
    'BW': 'Botswana',
    'BY': 'Belarus',
    'BZ': 'Belize',
    'CA': 'Canada',
    'CC': 'Cocos Islands',
    'CD': 'Democratic Republic of the Congo',
    'CF': 'Central African Republic',
    'CG': 'Republic of the Congo',
    'CH': 'Switzerland',
    'CI': 'Côte d\'Ivoire',
    'CK': 'Cook Islands',
    'CL': 'Chile',
    'CM': 'Cameroon',
    'CN': 'China',
    'CO': 'Colombia',
    'CR': 'Costa Rica',
    'CU': 'Cuba',
    'CV': 'Cape Verde',
    'CW': 'Curaçao',
    'CX': 'Christmas Island',
    'CY': 'Cyprus',
    'CZ': 'Czechia',
    'DE': 'Germany',
    'DJ': 'Djibouti',
    'DK': 'Denmark',
    'DM': 'Dominica',
    'DO': 'Dominican Republic',
    'DZ': 'Algeria',
    'EC': 'Ecuador',
    'EE': 'Estonia',
    'EG': 'Egypt',
    'EH': 'Western Sahara',
    'ER': 'Eritrea',
    'ES': 'Spain',
    'ET': 'Ethiopia',
    'FI': 'Finland',
    'FJ': 'Fiji',
    'FK': 'Falkland Islands',
    'FM': 'Micronesia',
    'FO': 'Faroe Islands',
    'FR': 'France',
    'GA': 'Gabon',
    'GB': 'United Kingdom',
    'GD': 'Grenada',
    'GE': 'Georgia',
    'GF': 'French Guiana',
    'GG': 'Guernsey',
    'GH': 'Ghana',
    'GI': 'Gibraltar',
    'GL': 'Greenland',
    'GM': 'Gambia',
    'GN': 'Guinea',
    'GP': 'Guadeloupe',
    'GQ': 'Equatorial Guinea',
    'GR': 'Greece',
    'GS': 'South Georgia',
    'GT': 'Guatemala',
    'GU': 'Guam',
    'GW': 'Guinea-Bissau',
    'GY': 'Guyana',
    'HK': 'Hong Kong',
    'HM': 'Heard Island',
    'HN': 'Honduras',
    'HR': 'Croatia',
    'HT': 'Haiti',
    'HU': 'Hungary',
    'ID': 'Indonesia',
    'IE': 'Ireland',
    'IL': 'Israel',
    'IM': 'Isle of Man',
    'IN': 'India',
    'IO': 'British Indian Ocean Territory',
    'IQ': 'Iraq',
    'IR': 'Iran',
    'IS': 'Iceland',
    'IT': 'Italy',
    'JE': 'Jersey',
    'JM': 'Jamaica',
    'JO': 'Jordan',
    'JP': 'Japan',
    'KE': 'Kenya',
    'KG': 'Kyrgyzstan',
    'KH': 'Cambodia',
    'KI': 'Kiribati',
    'KM': 'Comoros',
    'KN': 'Saint Kitts and Nevis',
    'KP': 'North Korea',
    'KR': 'South Korea',
    'KW': 'Kuwait',
    'KY': 'Cayman Islands',
    'KZ': 'Kazakhstan',
    'LA': 'Laos',
    'LB': 'Lebanon',
    'LC': 'Saint Lucia',
    'LI': 'Liechtenstein',
    'LK': 'Sri Lanka',
    'LR': 'Liberia',
    'LS': 'Lesotho',
    'LT': 'Lithuania',
    'LU': 'Luxembourg',
    'LV': 'Latvia',
    'LY': 'Libya',
    'MA': 'Morocco',
    'MC': 'Monaco',
    'MD': 'Moldova',
    'ME': 'Montenegro',
    'MF': 'Saint Martin',
    'MG': 'Madagascar',
    'MH': 'Marshall Islands',
    'MK': 'North Macedonia',
    'ML': 'Mali',
    'MM': 'Myanmar',
    'MN': 'Mongolia',
    'MO': 'Macao',
    'MP': 'Northern Mariana Islands',
    'MQ': 'Martinique',
    'MR': 'Mauritania',
    'MS': 'Montserrat',
    'MT': 'Malta',
    'MU': 'Mauritius',
    'MV': 'Maldives',
    'MW': 'Malawi',
    'MX': 'Mexico',
    'MY': 'Malaysia',
    'MZ': 'Mozambique',
    'NA': 'Namibia',
    'NC': 'New Caledonia',
    'NE': 'Niger',
    'NF': 'Norfolk Island',
    'NG': 'Nigeria',
    'NI': 'Nicaragua',
    'NL': 'Netherlands',
    'NO': 'Norway',
    'NP': 'Nepal',
    'NR': 'Nauru',
    'NU': 'Niue',
    'NZ': 'New Zealand',
    'OM': 'Oman',
    'PA': 'Panama',
    'PE': 'Peru',
    'PF': 'French Polynesia',
    'PG': 'Papua New Guinea',
    'PH': 'Philippines',
    'PK': 'Pakistan',
    'PL': 'Poland',
    'PM': 'Saint Pierre and Miquelon',
    'PN': 'Pitcairn Islands',
    'PR': 'Puerto Rico',
    'PS': 'Palestine',
    'PT': 'Portugal',
    'PW': 'Palau',
    'PY': 'Paraguay',
    'QA': 'Qatar',
    'RE': 'Réunion',
    'RO': 'Romania',
    'RS': 'Serbia',
    'RU': 'Russia',
    'RW': 'Rwanda',
    'SA': 'Saudi Arabia',
    'SB': 'Solomon Islands',
    'SC': 'Seychelles',
    'SD': 'Sudan',
    'SE': 'Sweden',
    'SG': 'Singapore',
    'SH': 'Saint Helena',
    'SI': 'Slovenia',
    'SJ': 'Svalbard and Jan Mayen',
    'SK': 'Slovakia',
    'SL': 'Sierra Leone',
    'SM': 'San Marino',
    'SN': 'Senegal',
    'SO': 'Somalia',
    'SR': 'Suriname',
    'SS': 'South Sudan',
    'ST': 'São Tomé and Príncipe',
    'SV': 'El Salvador',
    'SX': 'Sint Maarten',
    'SY': 'Syria',
    'SZ': 'Eswatini',
    'TC': 'Turks and Caicos Islands',
    'TD': 'Chad',
    'TF': 'French Southern Territories',
    'TG': 'Togo',
    'TH': 'Thailand',
    'TJ': 'Tajikistan',
    'TK': 'Tokelau',
    'TL': 'Timor-Leste',
    'TM': 'Turkmenistan',
    'TN': 'Tunisia',
    'TO': 'Tonga',
    'TR': 'Turkey',
    'TT': 'Trinidad and Tobago',
    'TV': 'Tuvalu',
    'TW': 'Taiwan',
    'TZ': 'Tanzania',
    'UA': 'Ukraine',
    'UG': 'Uganda',
    'UM': 'U.S. Minor Islands',
    'US': 'United States',
    'UY': 'Uruguay',
    'UZ': 'Uzbekistan',
    'VA': 'Vatican City',
    'VC': 'Saint Vincent and the Grenadines',
    'VE': 'Venezuela',
    'VG': 'British Virgin Islands',
    'VI': 'U.S. Virgin Islands',
    'VN': 'Vietnam',
    'VU': 'Vanuatu',
    'WF': 'Wallis and Futuna',
    'WS': 'Samoa',
    'YE': 'Yemen',
    'YT': 'Mayotte',
    'ZA': 'South Africa',
    'ZM': 'Zambia',
    'ZW': 'Zimbabwe',
  };

  return countryMap[code?.toUpperCase()] || null;
}

/**
 * Sucht Land in REST Countries API mit Fallbacks
 * @private
 */
async function searchCountryByName(name) {
  try {
    // REST Countries: /name/{name}
    const response = await axios.get(
      `${REST_COUNTRIES_API}/name/${encodeURIComponent(name)}`,
      { timeout: 5000 }
    );

    // API returned Array, nimm first match
    if (response.data && response.data.length > 0) {
      return response.data[0];
    }

    return null;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      // Versuche Alternative Schreibweise
      return await tryAlternativeCountryNames(name);
    }
    throw error;
  }
}

/**
 * Sucht Land über Alpha-Code (ISO 3166-1 alpha-2)
 * @private
 */
async function searchCountryByAlphaCode(code) {
  try {
    const response = await axios.get(
      `${REST_COUNTRIES_API}/alpha/${encodeURIComponent(code)}`,
      { timeout: 5000 }
    );

    if (response.data) {
      return response.data;
    }

    return null;
  } catch (error) {
    // Code nicht gefunden
    return null;
  }
}

/**
 * Versucht alternative Ländernamen
 * @private
 */
async function tryAlternativeCountryNames(name) {
  const alternatives = [
    name.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u'), // Umlaut Varianten
    name.toLowerCase(),
    name.toUpperCase(),
    name.split(' ')[0], // Nur erstes Wort
  ];

  for (const alt of alternatives) {
    if (alt === name) continue; // Skip if same as original

    try {
      const response = await axios.get(
        `${REST_COUNTRIES_API}/name/${encodeURIComponent(alt)}`,
        { timeout: 5000 }
      );

      if (response.data && response.data.length > 0) {
        return response.data[0];
      }
    } catch (err) {
      // Continue to next alternative
      continue;
    }
  }

  return null;
}

/**
 * Formatiert API Response in lesbare Form
 * @private
 */
function formatCountryInfo(data) {
  // Extrahiere Currency Info
  const currencies = data.currencies || {};
  const currencyList = Object.entries(currencies)
    .map(([code, info]) => `${code} (${info.symbol || '-'})`)
    .join(', ') || 'Unbekannt';

  return {
    country: data.name?.common || data.name || 'Unbekannt',
    capital: (data.capital && data.capital.length > 0) ? data.capital[0] : 'Unbekannt',
    currencies: currencyList,
    flag: data.flags?.svg || data.flags?.png || null,
    region: data.region || 'Unbekannt',
    population: data.population || 0,
    languages: data.languages
      ? Object.values(data.languages).join(', ')
      : 'Unbekannt',
    timezone: data.timezones ? data.timezones[0] : 'Unbekannt',
  };
}

/**
 * Cache für Country Infos (localStorage)
 * @private
 */
const CACHE_KEY = 'travelplanner_country_cache';
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 Tage

export function getCachedCountryInfo(cityOrCountry) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    const cached = cache[cityOrCountry];

    if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY) {
      return cached.data;
    }
  } catch (error) {
    console.error('Cache read error:', error);
  }
  return null;
}

export function setCachedCountryInfo(cityOrCountry, data) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    cache[cityOrCountry] = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error('Cache write error:', error);
  }
}
