const PREFIX = 'iwdp_weather_cache:';
const LAST_LOC_KEY = 'iwdp_last_location';

function key(lat, lon) {
  return `${PREFIX}${Number(lat).toFixed(3)}_${Number(lon).toFixed(3)}`;
}

export function saveWeatherSnapshot(lat, lon, data) {
  try {
    const payload = {
      savedAt: Date.now(),
      lat: Number(lat),
      lon: Number(lon),
      data,
    };
    localStorage.setItem(key(lat, lon), JSON.stringify(payload));
    // Also save as last known location
    localStorage.setItem(LAST_LOC_KEY, JSON.stringify({ lat: Number(lat), lon: Number(lon) }));
  } catch {
    /* quota / privacy mode */
  }
}

export function loadWeatherSnapshot(lat, lon, maxAgeMs = 12 * 60 * 60 * 1000) {
  try {
    const raw = localStorage.getItem(key(lat, lon));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data) return null;
    if (Date.now() - parsed.savedAt > maxAgeMs) return null;
    return { data: parsed.data, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

export function loadLastKnownLocation() {
  try {
    const raw = localStorage.getItem(LAST_LOC_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
