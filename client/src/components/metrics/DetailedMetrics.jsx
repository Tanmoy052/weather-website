import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import {
  Wind,
  Droplets,
  Eye,
  Gauge,
  Sun,
  AlertTriangle,
  Leaf,
} from 'lucide-react';
import { getUVLevel } from '../../utils/helpers';

const WIND_DIRECTIONS = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
];

function getWindDirectionName(degrees) {
  const index = Math.round(degrees / 22.5) % 16;
  return WIND_DIRECTIONS[index];
}

function formatPollenValue(value) {
  if (value == null || Number.isNaN(value)) return '—';
  if (value === 0) return '0';
  return `${Math.round(value)} /m³`;
}

export function DetailedMetrics({ weatherData }) {
  if (!weatherData?.current) {
    return null;
  }

  const { current, airQuality, pollen } = weatherData;
  const windDirection = getWindDirectionName(current.windDeg || 0);
  const uvLevel = getUVLevel(current.uvi || 0);

  const metrics = [
    {
      icon: Wind,
      label: 'Wind Speed',
      value: `${Math.round(current.windSpeed)} m/s`,
      detail: `${windDirection} (${current.windDeg}°)`,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: Wind,
      label: 'Wind Gust',
      value: `${Math.round(current.windGust || 0)} m/s`,
      detail: 'Maximum wind speed',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: Droplets,
      label: 'Humidity',
      value: `${current.humidity}%`,
      detail: 'Moisture in air',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Eye,
      label: 'Visibility',
      value: `${Math.round(current.visibility / 1000)} km`,
      detail: 'How far you can see',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      icon: Gauge,
      label: 'Pressure',
      value: `${Math.round(current.pressure)} mb`,
      detail: 'Atmospheric pressure',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: Sun,
      label: 'UV Index',
      value: Math.round(current.uvi || 0),
      detail: `${uvLevel.label} exposure risk`,
      color: 'from-yellow-500 to-orange-500',
    },
  ];

  if (airQuality?.aqi) {
    const aqiLevels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    metrics.push({
      icon: AlertTriangle,
      label: 'Air Quality',
      value: aqiLevels[Math.min(4, (airQuality.aqi || 1) - 1)],
      detail: `AQI: ${airQuality.aqi}`,
      color: 'from-lime-500 to-green-500',
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.45 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Detailed Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.map((metric, index) => {
              const Icon = metric.icon;
              return (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass p-4 rounded-xl hover:bg-white/10 transition-colors group"
                >
                  <div
                    className={`inline-block p-3 rounded-lg bg-gradient-to-br ${metric.color} bg-opacity-10 group-hover:bg-opacity-20 transition-all mb-3`}
                  >
                    <Icon
                      className={`w-6 h-6 text-transparent bg-gradient-to-br ${metric.color} bg-clip-text`}
                    />
                  </div>
                  <p className="text-slate-400 text-sm font-medium">
                    {metric.label}
                  </p>
                  <p className="text-2xl font-bold text-white mt-2">
                    {metric.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{metric.detail}</p>
                </motion.div>
              );
            })}
          </div>

          {pollen && (
            <div className="mt-8 glass rounded-xl p-5 border border-white/10">
              <div className="flex items-center gap-2 mb-3">
                <Leaf className="w-5 h-5 text-emerald-400" />
                <p className="text-white font-semibold">Pollen (Open-Meteo)</p>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Values are grains/m³ where available (coverage varies by
                region).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                {[
                  { key: 'grass', label: 'Grass' },
                  { key: 'birch', label: 'Birch' },
                  { key: 'alder', label: 'Alder' },
                  { key: 'ragweed', label: 'Ragweed' },
                  { key: 'mugwort', label: 'Mugwort' },
                ].map(({ key, label }) => (
                  <div
                    key={key}
                    className="rounded-lg bg-white/5 px-3 py-2 border border-white/10"
                  >
                    <p className="text-slate-400 text-xs">{label}</p>
                    <p className="text-white font-medium mt-0.5">
                      {formatPollenValue(pollen[key])}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Wind Direction Compass */}
          <div className="mt-8 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="relative w-48 h-48 glass rounded-full p-4 flex items-center justify-center"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full">
                {/* Compass circle */}
                <circle
                  cx="100"
                  cy="100"
                  r="95"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="1"
                />

                {/* Cardinal directions */}
                <text
                  x="100"
                  y="20"
                  textAnchor="middle"
                  className="fill-red-400 font-bold text-sm"
                >
                  N
                </text>
                <text
                  x="180"
                  y="105"
                  textAnchor="middle"
                  className="fill-white text-sm"
                >
                  E
                </text>
                <text
                  x="100"
                  y="190"
                  textAnchor="middle"
                  className="fill-white text-sm"
                >
                  S
                </text>
                <text
                  x="20"
                  y="105"
                  textAnchor="middle"
                  className="fill-white text-sm"
                >
                  W
                </text>

                {/* Wind arrow */}
                <motion.g
                  animate={{ rotate: current.windDeg }}
                  transition={{ type: 'spring', stiffness: 50 }}
                  style={{ transformOrigin: '100px 100px' }}
                >
                  <polygon
                    points="100,30 95,70 100,60 105,70"
                    fill="rgba(59, 130, 246, 0.6)"
                  />
                </motion.g>

                {/* Center dot */}
                <circle cx="100" cy="100" r="8" fill="rgba(255,255,255,0.5)" />
              </svg>

              <div className="absolute bottom-4 left-0 right-0 text-center">
                <p className="text-white font-bold text-lg">{windDirection}</p>
                <p className="text-slate-400 text-xs">Wind Direction</p>
              </div>
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
