import React from 'react';
import WeatherIcon from './WeatherIcon';
import { getWeatherDescription } from '../services/weatherService';
import '../styles/components.css';

/**
 * Einzelnes Stage-Listenelement
 */
function StageListItem({
  stage,
  isLast,
  onDelete,
  onSelect,
  onUpdateDates,
  selected = false,
  weather = null,
}) {
  const addDays = (dateStr, days) => {
    // Parse the string directly to avoid timezone issues
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month is 0-indexed
    date.setDate(date.getDate() + days);

    const resultYear = date.getFullYear();
    const resultMonth = String(date.getMonth() + 1).padStart(2, '0');
    const resultDay = String(date.getDate()).padStart(2, '0');
    return `${resultYear}-${resultMonth}-${resultDay}`;
  };

  const handleStartDateChange = (days) => {
    const newStartDate = addDays(stage.startDate, days);
    onUpdateDates(stage.id, newStartDate, stage.endDate);
  };

  const handleEndDateChange = (days) => {
    const newEndDate = addDays(stage.endDate, days);
    onUpdateDates(stage.id, stage.startDate, newEndDate);
  };

  return (
    <div className={`stage-item ${selected ? 'selected' : ''}`}>
      <div className="stage-item-header" onClick={onSelect}>
        <div className="stage-number">{stage.order + 1}</div>
        <div className="stage-info">
          <h5>{stage.name}</h5>
          <div className="stage-dates-edit">
            <div className="date-edit-group">
              <button
                className="btn-date-edit"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartDateChange(-1);
                }}
                title="Startdatum -1 Tag"
              >
                ◀
              </button>
              <span className="stage-dates">{stage.startDate}</span>
              <button
                className="btn-date-edit"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartDateChange(1);
                }}
                title="Startdatum +1 Tag"
              >
                ▶
              </button>
            </div>
            <span className="date-separator">bis</span>
            <div className="date-edit-group">
              <button
                className="btn-date-edit"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEndDateChange(-1);
                }}
                title="Enddatum -1 Tag"
              >
                ◀
              </button>
              <span className="stage-dates">{stage.endDate}</span>
              <button
                className="btn-date-edit"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEndDateChange(1);
                }}
                title="Enddatum +1 Tag"
              >
                ▶
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="btn-delete-header"
          title="Löschen"
        >
          ✕
        </button>
      </div>

      {weather && weather.length > 0 && (
        <div className="stage-weather-detail">
          {getWeatherDescription(weather[0])}
          <span className="weather-type">
            ({weather[0].isHistorical ? 'Historisch' : 'Prognose'})
          </span>
        </div>
      )}

      {weather && weather.length > 0 && (
        <div className="weather-compact-list">
          <div className="weather-symbols-header">
            <span className="header-date"></span>
            <span className="header-icon"></span>
            <span className="header-temp">🌡️</span>
            <span className="header-symbol">☔</span>
            <span className="header-symbol">💨</span>
            <span className="header-symbol">☀️</span>
            <span className="header-symbol">💧</span>
          </div>
          {weather.map((day, idx) => (
            <div key={idx} className="weather-compact-row">
              <span className="compact-date">{day.date}</span>
              <span className="compact-icon"><WeatherIcon weatherData={day} /></span>
              <span className="compact-data">
                {Math.round(day.temp_min)}° - {Math.round(day.temp_max)}°C
              </span>
              <span className="compact-data">
                {Math.round(day.precipitation)}mm
              </span>
              <span className="compact-data">
                {Math.round(day.windspeed)} km/h
              </span>
              <span className="compact-data">
                {Math.round(day.sunshine_duration / 3600)}h
              </span>
              <span className="compact-data">
                {Math.round(day.humidity_min)}-{Math.round(day.humidity_max)}%
              </span>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

/**
 * StageList - Listenansicht aller Etappen
 */
export default function StageList({
  stages = [],
  onDelete,
  onUpdateDates,
  weatherData = {},
  selectedStageId = null,
  onSelectCityInfo = null,
}) {
  if (stages.length === 0) {
    return (
      <div className="stage-list empty">
        <p>Keine Etappen hinzugefügt. Klicken Sie auf die Karte oder nutzen Sie das Formular.</p>
      </div>
    );
  }

  // Sort stages by startDate
  const sortedStages = [...stages].sort((a, b) => {
    const dateA = new Date(a.startDate);
    const dateB = new Date(b.startDate);
    return dateA - dateB;
  });

  return (
    <div className="stage-list">
      <h3>Etappen ({stages.length})</h3>
      <div className="stages-container">
        {sortedStages.map((stage, index) => (
          <StageListItem
            key={stage.id}
            stage={{ ...stage, order: index }}
            isLast={index === sortedStages.length - 1}
            onDelete={() => onDelete(stage.id)}
            onUpdateDates={onUpdateDates}
            onSelect={() => onSelectCityInfo && onSelectCityInfo(stage)}
            selected={stage.id === selectedStageId}
            weather={weatherData[stage.id] || null}
          />
        ))}
      </div>
    </div>
  );
}
