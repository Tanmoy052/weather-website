const titleCase = (str) => str.replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Converts structured signals into a compact narrative (no templating spam).
 */
export function buildNaturalLanguageSummary({
  normalized,
  impact,
  recommendations,
}) {
  if (!normalized?.current) {
    return "Tips will appear with forecast.";
  }

  const parts = [];

  const weather = normalized.current.weather?.[0];
  const temp = Math.round(normalized.current.temp);
  const feels = Math.round(normalized.current.feels_like ?? temp);

  // 🌤 Weather intro (human-like)
  if (weather?.description) {
    let base = `${titleCase(weather.description)}, around ${temp}°C`;
    if (Math.abs(feels - temp) >= 2) {
      base += ` (feels like ${feels}°C)`;
    }
    parts.push(`🌤 ${base}.`);
  }

  // 🚗 Mobility insight (natural tone)
  if (impact?.commute?.risk === "High") {
    parts.push("🚗 Travel may be slower — consider extra buffer time.");
  } else if (impact?.commute?.risk === "Medium") {
    parts.push("🚗 Some travel delays possible.");
  }

  // 🌡 Comfort insight
  if (impact?.health?.risk === "High") {
    parts.push("🌡 It may feel quite uncomfortable — stay hydrated.");
  } else if (impact?.health?.risk === "Medium") {
    parts.push("🌡 Moderate outdoor discomfort expected.");
  }

  // 🌧 Smart recommendation (only 1, clean)
  const rec = (recommendations || []).find((r) => r.severity !== "low");
  if (rec?.message) {
    if (rec.message.toLowerCase().includes("rain")) {
      parts.push("🌧 Carry an umbrella — rain is likely.");
    } else {
      parts.push(`💡 ${rec.message}`);
    }
  }

  if (!parts.length) {
    return "🌤 Calm and stable conditions expected.";
  }

  // 🔥 Final clean sentence flow
  return parts.slice(0, 3).join(" ");
}
