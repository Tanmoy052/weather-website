import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { WeatherIcon } from './WeatherIcon';
import { useTheme } from '../../context/ThemeContext';
import { formatTemp, formatTime } from '../../utils/helpers';

export function HourlyForecast({ hourly }) {
  const { temperatureUnit } = useTheme();

  if (!hourly?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Hourly Forecast</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2">
            {hourly.slice(0, 24).map((hour, index) => {
              const isNow = index === 0;
              const iconCode = hour.weather[0]?.icon || '01d';

              return (
                <motion.div
                  key={hour.dt}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 + index * 0.02 }}
                  className={`flex-shrink-0 w-24 p-4 rounded-2xl text-center transition-all ${
                    isNow ? 'bg-primary-500/20 border border-primary-500/30' : 'glass'
                  }`}
                >
                  <p className={`text-sm font-medium ${isNow ? 'text-primary-300' : 'text-slate-400'}`}>
                    {isNow ? 'Now' : formatTime(hour.dt)}
                  </p>
                  <div className="my-3">
                    <WeatherIcon iconCode={iconCode} size="sm" />
                  </div>
                  <p className="text-xl font-bold text-white">
                    {formatTemp(hour.temp, temperatureUnit)}
                  </p>
                  {hour.pop > 0 && (
                    <p className="text-xs text-blue-400 mt-1">
                      💧 {Math.round(hour.pop * 100)}%
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
