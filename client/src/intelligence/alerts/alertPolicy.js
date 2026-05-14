const STORAGE_PREFIX = 'iwdp_alert_';

function readTs(key) {
  const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

function writeTs(key) {
  sessionStorage.setItem(STORAGE_PREFIX + key, String(Date.now()));
}

/**
 * Anti–alert-fatigue gate. Returns true if an alert may be emitted now.
 * @param {string} key
 * @param {number} cooldownMs
 */
export function canEmitAlert(key, cooldownMs) {
  const last = readTs(key);
  if (!last) return true;
  return Date.now() - last > cooldownMs;
}

export function markAlertEmitted(key) {
  writeTs(key);
}

/**
 * Proactive, threshold-driven alerts (separate from provider "alerts" array).
 * @returns {Array<{ id: string, priority: number, title: string, body: string, severity: string }>}
 */
export function evaluateProactiveSignals(normalized, preferences = {}) {
  if (!normalized) return [];
  const mode = preferences.alertSensitivity || 'balanced'; // balanced | calm | critical
  const items = [];

  const hiWindow = normalized.hourly.slice(0, 8).map((h) => ({
    hi:
      (() => {
        const T = (h.temp * 9) / 5 + 32;
        const RH = h.humidity;
        if (T < 80) return h.temp;
        const HI_F =
          -42.379 +
          2.04901523 * T +
          10.14333127 * RH -
          0.22475541 * T * RH -
          0.00683783 * T * T -
          0.05481717 * RH * RH +
          0.00122874 * T * T * RH +
          0.00085282 * T * RH * RH -
          0.00000199 * T * T * RH * RH;
        return ((HI_F - 32) * 5) / 9;
      })(),
  }));
  const maxHi = Math.max(...hiWindow.map((x) => x.hi), 0);
  if (maxHi >= 34) {
    items.push({
      id: 'proactive-heat-spike',
      priority: 90,
      title: 'Very warm hours ahead',
      body: 'Forecast “feels like” heat looks high—extra water and shade breaks are sensible (general wellness tip).',
      severity: 'high',
    });
  }

  const pops = normalized.hourly.slice(0, 8).map((h) => h.pop);
  const jump = Math.max(...pops) - Math.min(...pops);
  if (jump >= 0.55 && Math.max(...pops) >= 0.65) {
    items.push({
      id: 'proactive-rain-ramp',
      priority: 70,
      title: 'Rain likelihood ramps up',
      body: 'Precipitation probability increases sharply later—carry rain gear and expect slower travel.',
      severity: 'medium',
    });
  }

  if (normalized.current.windGust >= 16) {
    items.push({
      id: 'proactive-wind-gust',
      priority: 75,
      title: 'Strong gusts',
      body: 'Wind gusts are high enough to affect walking, cycling, and loose outdoor items.',
      severity: 'medium',
    });
  }

  if (mode === 'critical') {
    return items.filter((i) => i.severity === 'high');
  }
  if (mode === 'calm') {
    return items.filter((i) => i.priority >= 85);
  }
  return items;
}
