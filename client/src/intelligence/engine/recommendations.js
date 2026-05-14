import { DOMAIN, SEVERITY } from '../types.js';

/**
 * @typedef {{ type: string, domain: string, message: string, severity: string, tags?: string[], features?: Record<string, number> }} Recommendation
 */

/**
 * Rule context passed to each rule function.
 * @typedef {{
 *  normalized: any,
 *  preferences: Record<string, any>,
 *  impact: any,
 *  domainInsights: any[],
 * }} RuleContext
 */

/** @type {Array<(ctx: RuleContext) => Recommendation | null>} */
export const defaultRules = [
  ({ normalized }) => {
    if (!normalized) return null;
    const pop = Math.max(
      ...normalized.hourly.slice(0, 6).map((h) => h.pop),
      0,
    );
    if (pop >= 0.55) {
      return {
        type: 'carry_gear',
        domain: DOMAIN.LIFESTYLE,
        message: 'Carry a compact umbrella or rain shell—rain likelihood is meaningful soon.',
        severity: SEVERITY.MEDIUM,
        tags: ['rain', 'gear'],
        features: { popMax: pop },
      };
    }
    return null;
  },
  ({ normalized }) => {
    if (!normalized) return null;
    if (normalized.current.windGust >= 14) {
      return {
        type: 'wind_safety',
        domain: DOMAIN.LIFESTYLE,
        message:
          'Secure loose items outdoors; gusts can make walking and cycling less predictable.',
        severity: SEVERITY.MEDIUM,
        tags: ['wind'],
        features: { windGust: normalized.current.windGust },
      };
    }
    return null;
  },
  ({ normalized, preferences }) => {
    if (!normalized) return null;
    if (normalized.current.uvi >= 6 && preferences.interests?.includes('running')) {
      return {
        type: 'uv_timing',
        domain: DOMAIN.HEALTH,
        message:
          'If you run midday, pick shaded routes or shift earlier/later—UV is elevated.',
        severity: SEVERITY.MEDIUM,
        tags: ['uv', 'running'],
        features: { uvi: normalized.current.uvi },
      };
    }
    return null;
  },
  ({ impact }) => {
    if (!impact) return null;
    if (impact.commute.risk === 'High') {
      return {
        type: 'commute_buffer',
        domain: DOMAIN.MOBILITY,
        message:
          'Travel looks bumpier in the next window—add buffer time and avoid last-minute departures.',
        severity: SEVERITY.HIGH,
        tags: ['commute'],
        features: { commuteScore: impact.commute.score },
      };
    }
    return null;
  },
];

/**
 * Evaluate rules and dedupe by `type`.
 * @param {RuleContext} ctx
 * @param {Array<(ctx: RuleContext) => Recommendation | null>} [rules]
 */
export function buildRecommendations(ctx, rules = defaultRules) {
  const recs = [];
  for (const rule of rules) {
    try {
      const r = rule(ctx);
      if (r) recs.push(r);
    } catch {
      /* rule failure should never break the UI */
    }
  }
  const seen = new Set();
  return recs.filter((r) => {
    if (seen.has(r.type)) return false;
    seen.add(r.type);
    return true;
  });
}
