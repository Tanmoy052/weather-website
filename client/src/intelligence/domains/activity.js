import { DOMAIN, SEVERITY } from '../types.js';
import { comfortScore } from '../comfort.js';

/** @returns {Array<{ id: string, domain: string, title: string, detail: string, severity: string, tags?: string[] }>} */
export function buildActivityInsights(normalized, preferences = {}) {
  if (!normalized) return [];
  const { current, hourly } = normalized;
  const out = [];

  const comfort = comfortScore(
    current.temp,
    current.humidity,
    current.windSpeed,
  );

  const window = hourly.slice(0, 6);
  const minComfort = window.length
    ? Math.min(
        ...window.map((h) =>
          comfortScore(h.temp, h.humidity, h.windSpeed),
        ),
      )
    : comfort;

  const running = preferences.interests?.includes('running');
  const outdoor = preferences.interests?.includes('outdoor');

  if (running) {
    if (minComfort >= 62) {
      out.push({
        id: 'activity-run-good',
        domain: DOMAIN.ACTIVITY,
        title: 'Outdoor running (comfort hint)',
        detail:
          'Comfort looks friendly for easy outdoor miles—still adjust to how you feel.',
        severity: SEVERITY.LOW,
        tags: ['running', 'fitness'],
      });
    } else if (minComfort >= 45) {
      out.push({
        id: 'activity-run-mixed',
        domain: DOMAIN.ACTIVITY,
        title: 'Outdoor running (comfort hint)',
        detail:
          'Comfort may bounce around—shorter loops, slower pace, and extra water are easy wins.',
        severity: SEVERITY.MEDIUM,
        tags: ['running', 'fitness'],
      });
    } else {
      out.push({
        id: 'activity-run-poor',
        domain: DOMAIN.ACTIVITY,
        title: 'Outdoor running (comfort hint)',
        detail:
          'Comfort looks low for long outdoor sessions—consider shorter runs or an indoor option if it feels rough.',
        severity: SEVERITY.MEDIUM,
        tags: ['running', 'fitness'],
      });
    }
  }

  if (outdoor && !running) {
    out.push({
      id: 'activity-outdoor-comfort',
      domain: DOMAIN.ACTIVITY,
      title: 'Outdoor comfort',
      detail: `Comfort index is about ${comfort}/100—treat it as a lightweight planning nudge, not a scorecard.`,
      severity: comfort < 45 ? SEVERITY.MEDIUM : SEVERITY.LOW,
      tags: ['outdoor'],
    });
  }

  if (!running && !outdoor) {
    out.push({
      id: 'activity-generic',
      domain: DOMAIN.ACTIVITY,
      title: 'Outdoor activity index',
      detail: `Comfort index: ${comfort}/100 (higher usually means “nicer” for casual time outside).`,
      severity: SEVERITY.LOW,
      tags: ['activity'],
    });
  }

  return out;
}
