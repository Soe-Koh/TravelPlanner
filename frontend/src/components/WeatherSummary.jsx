import React from 'react';
import WeatherIcon from './WeatherIcon';
import '../styles/WeatherSummary.css';

export default function WeatherSummary({ stages, weatherData, isLoading, onSelectStage = null, selectedStageId = null }) {
  // Sort stages by startDate
  const sortedStages = [...stages].sort((a, b) =>
    new Date(a.startDate) - new Date(b.startDate)
  );

  // Helper function to get display name for location
  const getLocationDisplay = (stage, index, allStages) => {
    if (stage.name.match(/Auf\s+See|auf\s+see/i) || stage.name.includes('zwischen')) {
      // Extract location names from "Westlich (zwischen Hamburg und Haugesund)" format
      const match = stage.name.match(/zwischen\s+(.+?)\s+und\s+(.+)\)/);
      if (match) {
        const from = match[1].trim();
        const to = match[2].trim();
        return `AhS (${from}→${to})`;
      }
      return 'AhS';
    }

    // Wenn es "Unbekannter Ort" ist, könnte es eine See-Etappe zwischen zwei bekannten Orten sein
    if (stage.name.includes('Unbekannter Ort')) {
      if (index > 0 && index < allStages.length - 1) {
        const prevStage = allStages[index - 1];
        const nextStage = allStages[index + 1];

        // Wenn beide Nachbarn bekannte Orte sind, dann ist das wahrscheinlich eine See-Etappe
        if (
          !prevStage.name.includes('Unbekannter Ort') &&
          !nextStage.name.includes('Unbekannter Ort')
        ) {
          return `AhS (${prevStage.name}→${nextStage.name})`;
        }
      }
      return 'AhS';
    }

    return stage.name;
  };

  if (stages.length === 0) {
    return (
      <div className="weather-summary">
        <h3>📊 Wetter-Übersicht</h3>
        <p className="empty-message">Keine Etappen vorhanden</p>
      </div>
    );
  }

  return (
    <div className="weather-summary">
      <h3>📊 Wetter-Übersicht</h3>
      <div className="weather-table-wrapper">
        <table className="weather-table">
          <thead>
            <tr>
              <th>Datum</th>
              <th>Ort</th>
              <th>Wetter</th>
              <th>Temp.</th>
              <th>Regen</th>
              <th>Regen %</th>
              <th>Wind</th>
              <th>Sonne</th>
            </tr>
          </thead>
          <tbody>
            {sortedStages.map((stage, stageIdx) => {
              const stageWeather = weatherData[stage.id] || [];

              if (stageWeather.length === 0) {
                return (
                  <tr
                    key={`${stage.id}-empty`}
                    className={`weather-row empty${selectedStageId === stage.id ? ' selected' : ''}${onSelectStage ? ' clickable' : ''}`}
                    onClick={() => onSelectStage && onSelectStage(stage)}
                  >
                    <td colSpan="8" className="message">
                      {isLoading ? '⏳ Lädt...' : '—'}
                    </td>
                  </tr>
                );
              }

              // Show all days of the stage
              return stageWeather.map((dayData, dayIdx) => {
                const tempRange = `${Math.round(dayData.temp_min || 0)}°–${Math.round(dayData.temp_max || 0)}°`;
                const rain = `${Math.round(dayData.precipitation || 0)}mm`;
                const rainProbability = `${Math.round(dayData.precipitation_probability || 0)}%`;
                const wind = `${Math.round(dayData.windspeed || 0)}km/h`;
                const sun = `${Math.round((dayData.sunshine_duration || 0) / 3600)}h`;
                const locationDisplay = getLocationDisplay(stage, stageIdx, sortedStages);
                // Remove year from date: "2026-04-16" -> "04-16"
                const dateWithoutYear = dayData.date.substring(5);

                return (
                  <tr
                    key={`${stage.id}-${dayIdx}`}
                    className={`weather-row${selectedStageId === stage.id ? ' selected' : ''}${onSelectStage ? ' clickable' : ''}`}
                    onClick={() => onSelectStage && onSelectStage(stage)}
                  >
                    <td className="date">{dateWithoutYear}</td>
                    <td className="location" title={stage.name}>{locationDisplay}</td>
                    <td className="weather-icon"><WeatherIcon weatherData={dayData} /></td>
                    <td className="temp">{tempRange}</td>
                    <td className="rain">{rain}</td>
                    <td className="rain-probability">{rainProbability}</td>
                    <td className="wind">{wind}</td>
                    <td className="sun">{sun}</td>
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

