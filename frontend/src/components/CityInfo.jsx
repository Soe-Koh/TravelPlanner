import React from 'react';
import '../styles/CityInfo.css';

/**
 * CityInfo Komponente
 * Zeigt Land-Informationen: Flagge, Hauptstadt, Währung, etc.
 */
export default function CityInfo({ cityName, countryInfo, isLoading, error, onBack }) {
  if (isLoading) {
    return (
      <div className="city-info">
        <div className="city-info-header">
          <h3>📍 Stadt-Informationen</h3>
          {onBack && (
            <button onClick={onBack} className="btn-back" title="Zurück zum Formular">
              ← Zurück
            </button>
          )}
        </div>
        <div className="city-info-content">
          <div className="loading">⏳ Informationen werden geladen...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="city-info">
        <div className="city-info-header">
          <h3>📍 Stadt-Informationen</h3>
          {onBack && (
            <button onClick={onBack} className="btn-back" title="Zurück zum Formular">
              ← Zurück
            </button>
          )}
        </div>
        <div className="city-info-content">
          <div className="error">
            ⚠️ {error}
          </div>
        </div>
      </div>
    );
  }

  if (!countryInfo) {
    return (
      <div className="city-info">
        <div className="city-info-header">
          <h3>📍 Stadt-Informationen</h3>
          {onBack && (
            <button onClick={onBack} className="btn-back" title="Zurück zum Formular">
              ← Zurück
            </button>
          )}
        </div>
        <div className="city-info-content">
          <div className="empty">Keine Informationen verfügbar</div>
        </div>
      </div>
    );
  }

  return (
    <div className="city-info">
      <div className="city-info-header">
        <h3>📍 Stadt-Informationen</h3>
        {onBack && (
          <button onClick={onBack} className="btn-back" title="Zurück zum Formular">
            ← Zurück
          </button>
        )}
      </div>

      <div className="city-info-content">
        {/* Flag */}
        {countryInfo.flag && (
          <div className="info-flag">
            <img src={countryInfo.flag} alt={countryInfo.country} />
          </div>
        )}

        {/* Info Grid */}
        <div className="info-grid">
          {/* Country */}
          <div className="info-row">
            <span className="info-label">🌍 Land</span>
            <span className="info-value">{countryInfo.country}</span>
          </div>

          {/* Capital */}
          <div className="info-row">
            <span className="info-label">🏛️ Hauptstadt</span>
            <span className="info-value">{countryInfo.capital}</span>
          </div>

          {/* Currency */}
          <div className="info-row">
            <span className="info-label">💱 Währung</span>
            <span className="info-value">{countryInfo.currencies}</span>
          </div>

          {/* Region */}
          <div className="info-row">
            <span className="info-label">🗺️ Region</span>
            <span className="info-value">{countryInfo.region}</span>
          </div>

          {/* Languages */}
          <div className="info-row">
            <span className="info-label">🗣️ Sprachen</span>
            <span className="info-value">{countryInfo.languages}</span>
          </div>

          {/* Timezone */}
          <div className="info-row">
            <span className="info-label">⏰ Zeitzone</span>
            <span className="info-value">{countryInfo.timezone}</span>
          </div>

          {/* Population */}
          {countryInfo.population > 0 && (
            <div className="info-row">
              <span className="info-label">👥 Bevölkerung</span>
              <span className="info-value">{(countryInfo.population / 1000000).toFixed(1)}M</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
