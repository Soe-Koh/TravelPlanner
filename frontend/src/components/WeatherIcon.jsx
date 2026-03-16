import React from 'react';

/**
 * WeatherIcon Component
 * Renders weather icons based on weather conditions
 * Uses a professional icon set with clean SVG symbols
 */
export default function WeatherIcon({ weatherData, className = '' }) {
  if (!weatherData) {
    return <span className={`weather-icon ${className}`}>?</span>;
  }

  const { temp_max, precipitation, cloud_cover, uv_index } = weatherData;

  // Determine icon based on conditions
  let icon = null;
  let title = '';

  // Heavy rain (>10mm)
  if (precipitation > 10) {
    icon = '⛈️';
    title = 'Hagel/Gewitter';
  }
  // Rain with thunder
  else if (precipitation > 5 && uv_index > 4) {
    icon = '⛈️';
    title = 'Gewitter';
  }
  // Light to moderate rain
  else if (precipitation > 1) {
    icon = '🌧️';
    title = 'Regen';
  }
  // Drizzle
  else if (precipitation > 0) {
    icon = '🌦️';
    title = 'Nieselregen';
  }
  // Snow
  else if (temp_max < 0) {
    icon = '❄️';
    title = 'Schnee';
  }
  // Cloudy or grey
  else if (cloud_cover > 70) {
    icon = '☁️';
    title = 'Bewölkt';
  }
  // Partly cloudy
  else if (cloud_cover > 30) {
    icon = '⛅';
    title = 'Teilweise bewölkt';
  }
  // Clear/sunny
  else {
    icon = '☀️';
    title = 'Sonnig';
  }

  return (
    <span className={`weather-icon ${className}`} title={title}>
      {icon}
    </span>
  );
}
