function asDate(value) {
  if (!value) return new Date();
  return value instanceof Date ? value : new Date(value);
}

function asNumber(n, fallback = 0) {
  const x = typeof n === 'number' ? n : Number(n);
  return Number.isFinite(x) ? x : fallback;
}

/**
 * Normalizes API + mock payloads into a stable structure for engines.
 */
export function normalizeWeather(weatherData) {
  if (!weatherData?.current) return null;

  const current = weatherData.current;
  const hourlyRaw = Array.isArray(weatherData.hourly) ? weatherData.hourly : [];
  const dailyRaw = Array.isArray(weatherData.daily) ? weatherData.daily : [];

  const hourly = hourlyRaw.map((h) => ({
    dt: asDate(h.dt),
    temp: asNumber(h.temp),
    feelsLike: asNumber(h.feelsLike),
    humidity: asNumber(h.humidity),
    windSpeed: asNumber(h.windSpeed),
    windGust: asNumber(h.windGust),
    windDeg: asNumber(h.windDeg),
    pop: Math.min(1, Math.max(0, asNumber(h.pop))),
    pressure: asNumber(h.pressure),
    clouds: asNumber(h.clouds),
    weather: h.weather || [],
    rain: h.rain,
    snow: h.snow,
  }));

  const daily = dailyRaw.map((d) => ({
    dt: asDate(d.dt),
    tempMin: asNumber(d.temp?.min ?? d.temp),
    tempMax: asNumber(d.temp?.max ?? d.temp),
    pop: Math.min(1, Math.max(0, asNumber(d.pop))),
    windSpeed: asNumber(d.windSpeed),
    uvi: asNumber(d.uvi),
    weather: d.weather || [],
  }));

  const loc = weatherData.location || {};
  const lat = asNumber(loc.lat ?? loc.latitude, NaN);
  const lon = asNumber(loc.lon ?? loc.longitude, NaN);

  return {
    location: {
      name: loc.name || 'Unknown',
      country: loc.country,
      state: loc.state,
      lat,
      lon,
    },
    current: {
      dt: asDate(current.dt),
      temp: asNumber(current.temp),
      feelsLike: asNumber(current.feelsLike),
      humidity: asNumber(current.humidity),
      pressure: asNumber(current.pressure),
      visibility: asNumber(current.visibility),
      windSpeed: asNumber(current.windSpeed),
      windGust: asNumber(current.windGust),
      windDeg: asNumber(current.windDeg),
      uvi: asNumber(current.uvi),
      clouds: asNumber(current.clouds),
      weather: current.weather || [],
    },
    hourly,
    daily,
    airQuality: weatherData.airQuality || null,
    pollen: weatherData.pollen || null,
    alerts: Array.isArray(weatherData.alerts) ? weatherData.alerts : [],
  };
}
