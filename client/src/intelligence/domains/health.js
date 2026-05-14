import { DOMAIN, SEVERITY } from '../types.js';
import { approxHeatIndexC } from '../comfort.js';

/**
 * @typedef {{ id: string, domain: string, title: string, detail: string, severity: string, tags?: string[] }} DomainInsight
 */

/** @returns {DomainInsight[]} */
export function buildHealthInsights(normalized, preferences = {}) {
  if (!normalized) return [];
  const { current, airQuality, pollen } = normalized;
  const out = [];

  const hi = approxHeatIndexC(current.temp, current.humidity);
  if (hi >= 33) {
    out.push({
      id: 'health-heat-stress',
      domain: DOMAIN.HEALTH,
      title: 'Warm weather reminder',
      detail:
        'It looks hot/humid—think “hydration + shade breaks”, not a medical diagnosis.',
      severity: SEVERITY.HIGH,
      tags: ['heat'],
    });
  } else if (hi >= 29) {
    out.push({
      id: 'health-heat-mild',
      domain: DOMAIN.HEALTH,
      title: 'Warm & humid feel',
      detail:
        'Air may feel sticky—lighter clothing and slower pacing outdoors can feel nicer.',
      severity: SEVERITY.MEDIUM,
      tags: ['heat', 'humidity'],
    });
  }

  if (current.uvi >= 8) {
    out.push({
      id: 'health-uv-extreme',
      domain: DOMAIN.HEALTH,
      title: 'Sun strength (UV)',
      detail:
        'UV is very high—sunscreen and shade are practical if you will be outside for a while.',
      severity: SEVERITY.HIGH,
      tags: ['uv'],
    });
  } else if (current.uvi >= 6) {
    out.push({
      id: 'health-uv-high',
      domain: DOMAIN.HEALTH,
      title: 'Sun strength (UV)',
      detail: 'UV is elevated—sun protection is a sensible default if you are outside midday.',
      severity: SEVERITY.MEDIUM,
      tags: ['uv'],
    });
  }

  const sens = preferences.aqiSensitivity || 'medium';
  const aqi = airQuality?.aqi;
  if (aqi >= 4 && sens !== 'low') {
    out.push({
      id: 'health-aqi',
      domain: DOMAIN.HEALTH,
      title: 'Air quality note',
      detail:
        'AQI looks elevated—if you are sensitive, shorter outdoor spells may feel better.',
      severity: sens === 'high' ? SEVERITY.HIGH : SEVERITY.MEDIUM,
      tags: ['aqi'],
    });
  }

  if (pollen && preferences.interests?.includes('allergies')) {
    const peak = Math.max(
      pollen.grass || 0,
      pollen.birch || 0,
      pollen.alder || 0,
      pollen.ragweed || 0,
      pollen.mugwort || 0,
    );
    if (peak >= 20) {
      out.push({
        id: 'health-pollen',
        domain: DOMAIN.HEALTH,
        title: 'Pollen note',
        detail:
          'Pollen looks elevated in the model—use your usual routines if pollen bothers you.',
        severity: SEVERITY.MEDIUM,
        tags: ['pollen'],
      });
    }
  }

  return out;
}
