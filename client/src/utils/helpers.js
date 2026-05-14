import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WIND_DIRECTIONS, WEATHER_CONDITIONS, AQI_LEVELS, UV_INDEX_LEVELS } from './constants';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatTemp(temp, unit = 'celsius') {
  const t = unit === 'fahrenheit' ? (temp * 9/5) + 32 : temp;
  return `${Math.round(t)}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}

export function formatSpeed(speed, unit = 'metric') {
  const s = unit === 'imperial' ? speed * 2.237 : speed * 3.6;
  return `${Math.round(s)} ${unit === 'imperial' ? 'mph' : 'km/h'}`;
}

export function getWindDirection(deg) {
  const index = Math.round(deg / 22.5) % 16;
  return WIND_DIRECTIONS[index];
}

export function getWeatherInfo(iconCode) {
  return WEATHER_CONDITIONS[iconCode] || { name: 'Unknown', emoji: '❓', gradient: 'cloudy' };
}

export function getAQIInfo(aqi) {
  return AQI_LEVELS[aqi] || AQI_LEVELS[1];
}

export function getUVLevel(uvi) {
  return UV_INDEX_LEVELS.find(level => uvi <= level.max) || UV_INDEX_LEVELS[UV_INDEX_LEVELS.length - 1];
}

export function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date, format = 'short') {
  const d = new Date(date);
  if (format === 'short') {
    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  }
  return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

export function formatRelativeTime(date) {
  const now = new Date();
  const d = new Date(date);
  const diff = d - now;
  const minutes = Math.round(diff / 60000);
  
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  return `${days}d`;
}

export function debounce(func, wait) {
  let timeout;
  const debounced = function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
  debounced.cancel = () => {
    clearTimeout(timeout);
  };
  return debounced;
}

export function formatVisibility(meters) {
  if (meters >= 10000) return '10+ km';
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatPressure(hPa) {
  return `${Math.round(hPa)} hPa`;
}

export function formatHumidity(percent) {
  return `${percent}%`;
}
