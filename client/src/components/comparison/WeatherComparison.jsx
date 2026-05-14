import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { X } from 'lucide-react';
import { WeatherIcon } from '../weather/WeatherIcon';
import { formatTemp, getWeatherInfo } from '../../utils/helpers';
import { useTheme } from '../../context/ThemeContext';
import { comfortScore } from '../../intelligence';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function WeatherComparison({ locations, onRemoveLocation }) {
  const { temperatureUnit } = useTheme();

  if (!locations || locations.length === 0) {
    return null;
  }

  const chartData = locations.map((location) => {
    const w = location.weatherData;
    const c = w?.current;
    const score = c
      ? comfortScore(c.temp, c.humidity, c.windSpeed)
      : 0;
    return {
      id: location.id,
      name: location.name,
      comfort: score,
      temp: Math.round(c?.temp ?? 0),
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Comparative analytics</CardTitle>
          <p className="text-sm text-slate-400 font-normal mt-1">
            Side-by-side conditions plus a comfort index (higher is generally nicer
            for casual outdoor exposure).
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {locations.map((location, index) => {
              const weatherData = location.weatherData;
              if (!weatherData?.current) return null;

              const iconCode = weatherData.current.weather[0]?.icon || '01d';
              const weatherInfo = getWeatherInfo(iconCode);
              const comfort = comfortScore(
                weatherData.current.temp,
                weatherData.current.humidity,
                weatherData.current.windSpeed,
              );

              return (
                <motion.div
                  key={`${location.id}-${index}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`glass p-6 rounded-xl relative overflow-hidden`}
                >
                  <div
                    className={`absolute inset-0 weather-gradient-${weatherInfo.gradient} opacity-10`}
                  />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-white">
                          {location.name}
                          {location.country && (
                            <span className="text-slate-400 text-sm ml-1">
                              , {location.country}
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 capitalize">
                          {weatherInfo.name}
                        </p>
                      </div>
                      <button
                        onClick={() => onRemoveLocation(location.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors"
                      >
                        <X className="w-4 h-4 text-red-400" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <WeatherIcon iconCode={iconCode} size="lg" />
                        <div className="text-4xl font-light text-white">
                          {formatTemp(
                            weatherData.current.temp,
                            temperatureUnit
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 glass rounded-lg px-3 py-2 border border-white/10">
                      <p className="text-xs text-slate-400">Comfort index</p>
                      <p className="text-lg font-semibold text-white">{comfort}/100</p>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Feels Like</span>
                        <span className="text-white font-medium">
                          {formatTemp(
                            weatherData.current.feelsLike,
                            temperatureUnit
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Humidity</span>
                        <span className="text-white font-medium">
                          {weatherData.current.humidity}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Wind</span>
                        <span className="text-white font-medium">
                          {Math.round(weatherData.current.windSpeed)} m/s
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Pressure</span>
                        <span className="text-white font-medium">
                          {Math.round(weatherData.current.pressure)} mb
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="glass p-4 rounded-xl border border-white/10">
            <p className="text-sm font-semibold text-white mb-3">
              Comfort comparison (bar chart)
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 12 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#fff' }}
                    formatter={(value, name, props) => {
                      const payload = props?.payload;
                      return [`${value}/100 (temp ~${payload?.temp}°C)`, 'Comfort'];
                    }}
                  />
                  <Bar dataKey="comfort" fill="#38bdf8" radius={[8, 8, 0, 0]} name="Comfort" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
