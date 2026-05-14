export const WEATHER_CONDITIONS = {
  '01d': { name: 'Clear', emoji: '☀️', gradient: 'sunny' },
  '01n': { name: 'Clear', emoji: '🌙', gradient: 'night' },
  '02d': { name: 'Few Clouds', emoji: '⛅', gradient: 'sunny' },
  '02n': { name: 'Few Clouds', emoji: '☁️', gradient: 'night' },
  '03d': { name: 'Scattered Clouds', emoji: '☁️', gradient: 'cloudy' },
  '03n': { name: 'Scattered Clouds', emoji: '☁️', gradient: 'cloudy' },
  '04d': { name: 'Broken Clouds', emoji: '☁️', gradient: 'cloudy' },
  '04n': { name: 'Broken Clouds', emoji: '☁️', gradient: 'cloudy' },
  '09d': { name: 'Shower Rain', emoji: '🌧️', gradient: 'rainy' },
  '09n': { name: 'Shower Rain', emoji: '🌧️', gradient: 'rainy' },
  '10d': { name: 'Rain', emoji: '🌦️', gradient: 'rainy' },
  '10n': { name: 'Rain', emoji: '🌧️', gradient: 'rainy' },
  '11d': { name: 'Thunderstorm', emoji: '⛈️', gradient: 'stormy' },
  '11n': { name: 'Thunderstorm', emoji: '⛈️', gradient: 'stormy' },
  '13d': { name: 'Snow', emoji: '❄️', gradient: 'snowy' },
  '13n': { name: 'Snow', emoji: '❄️', gradient: 'snowy' },
  '50d': { name: 'Mist', emoji: '🌫️', gradient: 'cloudy' },
  '50n': { name: 'Mist', emoji: '🌫️', gradient: 'cloudy' }
};

export const AQI_LEVELS = {
  1: { label: 'Good', color: 'text-green-400', bg: 'bg-green-500/20' },
  2: { label: 'Fair', color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  3: { label: 'Moderate', color: 'text-orange-400', bg: 'bg-orange-500/20' },
  4: { label: 'Poor', color: 'text-red-400', bg: 'bg-red-500/20' },
  5: { label: 'Very Poor', color: 'text-purple-400', bg: 'bg-purple-500/20' }
};

export const UV_INDEX_LEVELS = [
  { max: 2, label: 'Low', color: 'text-green-400' },
  { max: 5, label: 'Moderate', color: 'text-yellow-400' },
  { max: 7, label: 'High', color: 'text-orange-400' },
  { max: 10, label: 'Very High', color: 'text-red-400' },
  { max: Infinity, label: 'Extreme', color: 'text-purple-400' }
];

export const WIND_DIRECTIONS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'
];
