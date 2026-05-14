import { DOMAIN, SEVERITY } from '../types.js';

/** @returns {Array<{ id: string, domain: string, title: string, detail: string, severity: string, tags?: string[] }>} */
export function buildMobilityInsights(normalized, preferences = {}) {
  if (!normalized) return [];
  const { current, hourly } = normalized;
  const out = [];

  const visKm = (current.visibility || 0) / 1000;
  if (visKm > 0 && visKm < 2) {
    out.push({
      id: 'mobility-visibility',
      domain: DOMAIN.MOBILITY,
      title: 'Low visibility',
      detail:
        'Visibility is reduced—driving and cycling may require extra caution.',
      severity: SEVERITY.HIGH,
      tags: ['fog', 'visibility'],
    });
  }

  const next = hourly.slice(0, 8);
  const maxPop = next.length ? Math.max(...next.map((h) => h.pop)) : 0;
  const stormy = current.weather?.some((w) =>
    /thunder|storm|squall/i.test(`${w.main} ${w.description}`)
  );
  if (stormy) {
    out.push({
      id: 'mobility-storm',
      domain: DOMAIN.MOBILITY,
      title: 'Storm-driven travel risk',
      detail:
        'Active storm conditions can disrupt flights, ferries, and road travel—check advisories.',
      severity: SEVERITY.HIGH,
      tags: ['storm'],
    });
  } else if (maxPop >= 0.65) {
    out.push({
      id: 'mobility-rain-commute',
      domain: DOMAIN.MOBILITY,
      title: 'Rain-driven commute risk',
      detail:
        'Forecast shows meaningful rain probability soon—expect slower commutes and slick surfaces.',
      severity: SEVERITY.MEDIUM,
      tags: ['rain', 'commute'],
    });
  }

  if (current.windGust >= 14) {
    out.push({
      id: 'mobility-wind',
      domain: DOMAIN.MOBILITY,
      title: 'Wind gust exposure',
      detail:
        'Strong gusts can affect high-profile vehicles, bikes, and walking near open areas.',
      severity: SEVERITY.MEDIUM,
      tags: ['wind'],
    });
  }

  if (preferences.interests?.includes('travel') && maxPop >= 0.45) {
    out.push({
      id: 'mobility-travel-buffer',
      domain: DOMAIN.MOBILITY,
      title: 'Travel buffer',
      detail:
        'Because you track travel: add buffer time for airport/transit connections if rain arrives.',
      severity: SEVERITY.LOW,
      tags: ['travel'],
    });
  }

  return out;
}
