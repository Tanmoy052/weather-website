import { RISK, SEVERITY } from '../types.js';
import { approxHeatIndexC } from '../comfort.js';

function riskFromScore(score) {
  if (score >= 70) return RISK.HIGH;
  if (score >= 40) return RISK.MEDIUM;
  return RISK.LOW;
}

function severityFromRisk(risk) {
  if (risk === RISK.HIGH) return SEVERITY.HIGH;
  if (risk === RISK.MEDIUM) return SEVERITY.MEDIUM;
  return SEVERITY.LOW;
}

/**
 * Next N hours impact: commute disruption + heat-health risk + transition signals.
 */
export function analyzeForecastImpact(normalized, hours = 12) {
  if (!normalized?.hourly?.length) {
    return {
      windowHours: hours,
      commute: { risk: RISK.LOW, score: 0, drivers: [] },
      health: { risk: RISK.LOW, score: 0, drivers: [] },
      transition: { risk: RISK.LOW, detail: 'Insufficient hourly data.' },
      hourly: [],
    };
  }

  const slice = normalized.hourly.slice(0, hours);
  const commuteScores = slice.map((h) => {
    const rain = h.pop * 55 + h.clouds * 0.15;
    const wind = Math.min(35, h.windGust * 4 + h.windSpeed * 2);
    const lowVis = h.weather?.some((w) =>
      /fog|mist|haze|snow|rain|thunder|storm/i.test(`${w.main} ${w.description}`)
    )
      ? 18
      : 0;
    return Math.min(100, rain + wind + lowVis);
  });
  const commuteScore =
    commuteScores.reduce((a, b) => a + b, 0) / commuteScores.length;
  const commuteRisk = riskFromScore(commuteScore);
  const commuteDrivers = [];
  const maxPop = Math.max(...slice.map((h) => h.pop));
  if (maxPop >= 0.55) commuteDrivers.push(`Rain chances peak around ${Math.round(maxPop * 100)}% in this window (model hint, not a guarantee).`);
  if (Math.max(...slice.map((h) => h.windGust)) >= 12)
    commuteDrivers.push('Gusty winds may affect driving and walking routes.');

  const heatIndexes = slice.map((h) => approxHeatIndexC(h.temp, h.humidity));
  const maxHI = Math.max(...heatIndexes);
  const minHI = Math.min(...heatIndexes);
  const uviMax = normalized.current.uvi;

  let healthScore = 0;
  const healthDrivers = [];
  if (maxHI >= 32) {
    healthScore += 55;
    healthDrivers.push(
      'It may feel quite warm and muggy—typical “slow down and drink water” weather.',
    );
  } else if (maxHI >= 28) {
    healthScore += 32;
    healthDrivers.push(
      'Warm, humid air can feel heavy—take it easier than usual if you are outside for long stretches.',
    );
  }
  if (normalized.current.uvi >= 7) {
    healthScore += 22;
    healthDrivers.push(
      'Sun strength is high midday—hats/shade/sunscreen are sensible if you will be outside.',
    );
  } else if (normalized.current.uvi >= 3) {
    healthScore += 10;
  }
  if (normalized.airQuality?.aqi >= 4) {
    healthScore += 28;
    healthDrivers.push(
      'Air quality looks rougher than average—sensitive people may prefer shorter outdoor time.',
    );
  }
  healthScore = Math.min(100, healthScore);
  const healthRisk = riskFromScore(healthScore);

  const early = slice.slice(0, 3);
  const late = slice.slice(Math.max(0, slice.length - 3));
  const earlyAvg =
    early.reduce((s, h) => s + h.temp, 0) / Math.max(1, early.length);
  const lateAvg =
    late.reduce((s, h) => s + h.temp, 0) / Math.max(1, late.length);
  const delta = lateAvg - earlyAvg;
  let transitionRisk = RISK.LOW;
  let transitionDetail = 'Conditions look relatively steady in the next window.';
  if (Math.abs(delta) >= 7) {
    transitionRisk = RISK.MEDIUM;
    transitionDetail =
      delta > 0
        ? 'Temperature is trending notably warmer across the next hours.'
        : 'Temperature is trending notably cooler across the next hours.';
  }
  if (maxPop >= 0.65 && slice[0].pop < 0.25) {
    transitionRisk =
      transitionRisk === RISK.HIGH ? RISK.HIGH : RISK.MEDIUM;
    transitionDetail =
      'Rain chances rise later—carry a layer and expect conditions to shift.';
  }

  const hourly = slice.map((h, i) => ({
    hour: i + 1,
    label: h.dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    commute: Math.round(commuteScores[i] || 0),
    health: Math.round(
      Math.min(
        100,
        (approxHeatIndexC(h.temp, h.humidity) - 24) * 3 + h.pop * 25
      )
    ),
  }));

  return {
    windowHours: hours,
    commute: {
      risk: commuteRisk,
      score: Math.round(commuteScore),
      severity: severityFromRisk(commuteRisk),
      drivers: commuteDrivers,
      suggestedActions:
        commuteRisk === RISK.HIGH
          ? [
              'Add buffer time for travel; slow down if visibility or traction worsens.',
              'Keep a compact rain layer or umbrella within reach.',
            ]
          : commuteRisk === RISK.MEDIUM
            ? ['Check transit delays; roads may be slower if rain arrives.']
            : ['No major travel inconvenience signals in this simple model.'],
    },
    health: {
      risk: healthRisk,
      score: Math.round(healthScore),
      severity: severityFromRisk(healthRisk),
      drivers: healthDrivers,
      suggestedActions:
        healthRisk === RISK.HIGH
          ? [
              'Drink water regularly; seek shade or AC breaks if you feel overheated.',
              'If you will be outside midday, add simple sun protection (hat/shade/SPF).',
            ]
          : healthRisk === RISK.MEDIUM
            ? [
                'Take occasional breaks if you are active outside; prefer shade when you can.',
              ]
            : [
                'No big “watch-outs” from this simple model—still listen to your body and local advisories.',
              ],
      metrics: {
        maxHeatIndexC: Math.round(maxHI * 10) / 10,
        minHeatIndexC: Math.round(minHI * 10) / 10,
        uviMax,
      },
    },
    transition: { risk: transitionRisk, detail: transitionDetail },
    hourly,
  };
}
