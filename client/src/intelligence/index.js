import { normalizeWeather } from './normalize.js';
import { analyzeForecastImpact } from './impact/forecastImpact.js';
import { buildHealthInsights } from './domains/health.js';
import { buildMobilityInsights } from './domains/mobility.js';
import { buildActivityInsights } from './domains/activity.js';
import { buildRecommendations } from './engine/recommendations.js';
import { buildNaturalLanguageSummary } from './nlg/summary.js';
import { comfortScore } from './comfort.js';

/**
 * Single entry point: raw provider payload -> decision intelligence bundle.
 * Designed for caching, auditing, and future server-side scoring.
 */
export function buildDecisionPackage(weatherData, preferences = {}) {
  const normalized = normalizeWeather(weatherData);
  if (!normalized) {
    return {
      normalized: null,
      impact: null,
      domainInsights: [],
      recommendations: [],
      summary:
        'No planning tips yet—waiting for current conditions. Official warnings always win over this panel.',
      comfortNow: null,
    };
  }

  const impact = analyzeForecastImpact(normalized, 12);
  const health = buildHealthInsights(normalized, preferences);
  const mobility = buildMobilityInsights(normalized, preferences);
  const activity = buildActivityInsights(normalized, preferences);
  const domainInsights = [...health, ...mobility, ...activity];

  const recommendations = buildRecommendations({
    normalized,
    preferences,
    impact,
    domainInsights,
  });

  const summary = buildNaturalLanguageSummary({
    normalized,
    impact,
    recommendations,
    domainInsights,
  });

  const comfortNow = comfortScore(
    normalized.current.temp,
    normalized.current.humidity,
    normalized.current.windSpeed,
  );

  return {
    normalized,
    impact,
    domainInsights,
    recommendations,
    summary,
    comfortNow,
  };
}

export { normalizeWeather } from './normalize.js';
export { comfortScore, approxHeatIndexC } from './comfort.js';
export { analyzeForecastImpact } from './impact/forecastImpact.js';
export { buildRecommendations, defaultRules } from './engine/recommendations.js';
export { evaluateProactiveSignals, canEmitAlert, markAlertEmitted } from './alerts/alertPolicy.js';
