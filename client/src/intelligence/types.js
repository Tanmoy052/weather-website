/**
 * Shared shapes for the decision engine (rule-based today, ML-ready via `features`).
 */

export const SEVERITY = /** @type {const} */ ({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

export const RISK = /** @type {const} */ ({
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
});

export const DOMAIN = /** @type {const} */ ({
  HEALTH: 'health',
  MOBILITY: 'mobility',
  ACTIVITY: 'activity',
  LIFESTYLE: 'lifestyle',
});
