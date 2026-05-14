/**
 * Heat index approximation (°C) — good enough for UX risk scoring (not clinical).
 * Rothfusz regression is defined for °F; we convert around a reasonable band.
 */
export function approxHeatIndexC(tempC, relativeHumidity) {
  const T = (tempC * 9) / 5 + 32;
  const RH = Math.max(0, Math.min(100, relativeHumidity));
  if (T < 80) return tempC;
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
}

/**
 * 0–100 comfort score (higher is more comfortable for typical outdoor exposure).
 */
export function comfortScore(tempC, humidityPct, windMs) {
  const hi = approxHeatIndexC(tempC, humidityPct);
  const windKmh = Math.max(0, windMs) * 3.6;
  let score = 72;

  const heatStress = Math.max(0, hi - 24);
  score -= heatStress * 2.1;

  const coldStress = Math.max(0, 18 - tempC);
  score -= coldStress * 1.6;

  const humidityStress = Math.max(0, humidityPct - 65);
  score -= humidityStress * 0.35;

  score += Math.min(10, windKmh * 0.08);

  return Math.max(0, Math.min(100, Math.round(score)));
}
