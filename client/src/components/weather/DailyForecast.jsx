import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { WeatherIcon } from "./WeatherIcon";
import { useTheme } from "../../context/ThemeContext";
import { formatTemp, formatDate } from "../../utils/helpers";
import { Sunrise, Sunset, CloudRain } from "lucide-react";

export function DailyForecast({ daily }) {
  const { temperatureUnit } = useTheme();

  if (!daily?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>7-Day Forecast</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {daily.map((day, index) => {
            const isToday = index === 0;
            const iconCode = day.weather[0]?.icon || "01d";

            return (
              <motion.div
                key={day.dt}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + index * 0.05 }}
                className={`glass p-4 rounded-xl transition-all ${
                  isToday ? "border-primary-500/30 bg-primary-500/10" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 w-1/3">
                    <div className="w-12 text-center">
                      <p
                        className={`font-medium ${isToday ? "text-primary-300" : "text-white"}`}
                      >
                        {isToday
                          ? "Today"
                          : formatDate(new Date(day.dt), "short").split(",")[0]}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(new Date(day.dt), "short").split(",")[1]}
                      </p>
                    </div>
                    <WeatherIcon iconCode={iconCode} size="sm" />
                    <p className="text-slate-300 text-sm flex-1">
                      {day.weather[0]?.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    {day.pop > 0 && (
                      <div className="flex items-center gap-1 text-blue-400">
                        <CloudRain className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          {Math.round(day.pop * 100)}%
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Sunrise className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-slate-400">
                          {new Date(day.sunrise)?.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Sunset className="w-4 h-4 text-orange-400" />
                        <span className="text-sm text-slate-400">
                          {new Date(day.sunset)?.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 min-w-[120px]">
                      <span className="font-bold text-white">
                        {formatTemp(day.temp.max, temperatureUnit)}
                      </span>
                      <span className="text-slate-500">/</span>
                      <span className="text-slate-400">
                        {formatTemp(day.temp.min, temperatureUnit)}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </CardContent>
      </Card>
    </motion.div>
  );
}
