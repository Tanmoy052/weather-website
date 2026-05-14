import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { WeatherIcon } from './WeatherIcon';
import { useTheme } from '../../context/ThemeContext';
import { useWeather } from '../../context/WeatherContext';
import { formatTemp, getWeatherInfo, formatHumidity, formatPressure, formatVisibility, formatSpeed, getWindDirection, getAQIInfo, getUVLevel } from '../../utils/helpers';
import { Droplets, Wind, Sun, Thermometer, Eye, Gauge, AlertTriangle, RefreshCw } from 'lucide-react';

export function CurrentWeather({ weatherData }) {
  const { temperatureUnit } = useTheme();
  const { isLoading } = useWeather();
  
  if (!weatherData) return null;

  const { location, current, airQuality } = weatherData;
  const weatherIcon = current.weather[0]?.icon || '01d';
  const weatherInfo = getWeatherInfo(weatherIcon);
  const aqiInfo = getAQIInfo(airQuality?.aqi || 1);
  const uvLevel = getUVLevel(current.uvi || 0);

  const stats = [
    { icon: Droplets, label: 'Humidity', value: formatHumidity(current.humidity) },
    { icon: Wind, label: 'Wind', value: `${formatSpeed(current.windSpeed)} ${getWindDirection(current.windDeg)}` },
    { icon: Gauge, label: 'Pressure', value: formatPressure(current.pressure) },
    { icon: Eye, label: 'Visibility', value: formatVisibility(current.visibility) },
    { icon: Sun, label: 'UV Index', value: Math.round(current.uvi || 0), color: uvLevel.color },
    { icon: Thermometer, label: 'Feels Like', value: formatTemp(current.feelsLike, temperatureUnit) }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="relative overflow-hidden">
        <div className={`absolute inset-0 weather-gradient-${weatherInfo.gradient} opacity-10`} />
        
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <CardTitle className="text-2xl md:text-3xl">
                  {location.name}
                  {location.country && <span className="text-slate-400 text-lg ml-2">, {location.country}</span>}
                </CardTitle>
                {isLoading && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="p-1 rounded-full bg-primary-500/10"
                  >
                    <RefreshCw className="w-4 h-4 text-primary-400" />
                  </motion.div>
                )}
              </div>
              <p className="text-slate-400 mt-1 capitalize">
                {weatherInfo.name}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <WeatherIcon iconCode={weatherIcon} size="xl" />
              </motion.div>
              <div>
                <div className="text-7xl md:text-8xl font-light text-white">
                  {formatTemp(current.temp, temperatureUnit)}
                </div>
                <div className="text-xl text-slate-300 mt-2">
                  {current.weather[0]?.description}
                </div>
              </div>
            </div>

            {weatherData.alerts?.length > 0 && (
              <div className="glass-card p-4 border-amber-500/30 bg-amber-500/10">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-amber-200">{weatherData.alerts[0].event}</h4>
                    <p className="text-sm text-amber-100/80 mt-1">{weatherData.alerts[0].description}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="glass p-4 rounded-xl text-center"
              >
                <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color || 'text-primary-400'}`} />
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className={`text-lg font-semibold ${stat.color || 'text-white'}`}>
                  {stat.value}
                </p>
              </motion.div>
            ))}
          </div>

          {airQuality && (
            <div className={`mt-6 glass p-4 rounded-xl ${aqiInfo.bg}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Wind className={`w-6 h-6 ${aqiInfo.color}`} />
                  <div>
                    <p className="text-sm text-slate-400">Air Quality</p>
                    <p className={`font-semibold ${aqiInfo.color}`}>{aqiInfo.label}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">AQI {airQuality.aqi}</p>
                  <p className="text-xs text-slate-400">
                    PM2.5: {Math.round(airQuality.pm2_5)} | PM10: {Math.round(airQuality.pm10)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
