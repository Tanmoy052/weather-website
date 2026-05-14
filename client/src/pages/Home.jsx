import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { ToastContainer } from "react-toastify";
import { SearchCity } from "../components/weather/SearchCity";
import { CurrentWeather } from "../components/weather/CurrentWeather";
import { HourlyForecast } from "../components/weather/HourlyForecast";
import { DailyForecast } from "../components/weather/DailyForecast";
import {
  TemperatureTrendChart,
  HumidityPrecipitationChart,
  WindSpeedChart,
  DailyTempRangeChart,
} from "../components/charts/WeatherCharts";
import { FavoriteLocations } from "../components/favorites/FavoriteLocations";
import { SearchHistory } from "../components/favorites/SearchHistory";
import { WeatherComparison } from "../components/comparison/WeatherComparison";
import { WeatherMap } from "../components/maps/WeatherMap";
import { DetailedMetrics } from "../components/metrics/DetailedMetrics";
import {
  WeatherCardSkeleton,
  HourlyForecastSkeleton,
} from "../components/loaders/SkeletonLoader";
import { useWeather } from "../context/WeatherContext";
import { useFavoritesAndHistory } from "../hooks/useFavoritesAndHistory";
import { useUserPreferences } from "../hooks/useUserPreferences";
import { getWeatherInfo } from "../utils/helpers";
import {
  buildDecisionPackage,
  evaluateProactiveSignals,
  canEmitAlert,
  markAlertEmitted,
} from "../intelligence";
import { IntelligenceDashboard } from "../components/intelligence/IntelligenceDashboard";
import {
  notifyLocationUpdate,
  notifyWeatherAlert,
  notifyBrowserAlert,
  ensureNotificationPermission,
  notifyProactiveSignal,
} from "../utils/notifications.jsx";
import { AlertCircle, RefreshCw, Plus, Bell } from "lucide-react";
import { Button } from "../components/ui/Button";
import "react-toastify/dist/ReactToastify.css";

export function Home() {
  const {
    weatherData,
    isLoading,
    error,
    fetchWeatherByCoords,
    getCurrentLocation,
    currentLocation,
    weatherProvenance,
  } = useWeather();
  const [geolocationError, setGeolocationError] = useState(null);
  const [comparisonLocations, setComparisonLocations] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [alertNotifHint, setAlertNotifHint] = useState(null);
  const alertKeysRef = useRef(new Set());

  const {
    favorites,
    history,
    addToFavorites,
    isFavorite,
    addToHistory,
    clearHistory,
    removeFavorite,
  } = useFavoritesAndHistory();

  const {
    preferences,
    toggleInterest,
    setAlertSensitivity,
    setAqiSensitivity,
  } = useUserPreferences();

  const decision = useMemo(
    () => buildDecisionPackage(weatherData, preferences),
    [weatherData, preferences],
  );

  const loadWeather = useCallback(async () => {
    setGeolocationError(null);
    try {
      const location = await getCurrentLocation();
      await fetchWeatherByCoords(location.lat, location.lon);
      notifyLocationUpdate({ name: "Current Location", country: "Detected" });
    } catch (error) {
      console.error("Failed to get location:", error);
      if (error.code === 1) {
        // 1 is GeolocationPositionError.PERMISSION_DENIED
        setGeolocationError(
          "Location access denied. Please enable location services in your browser settings or allow access when prompted.",
        );
      } else {
        setGeolocationError(
          "Could not retrieve your location. Defaulting to New York City.",
        );
      }
      await fetchWeatherByCoords(40.7128, -74.006);
    }
  }, [getCurrentLocation, fetchWeatherByCoords]);

  useEffect(() => {
    // Always attempt to get fresh data on mount (Stale-While-Revalidate)
    loadWeather();
  }, [loadWeather]);

  useEffect(() => {
    const loc = weatherData?.location;
    if (!loc) return;
    const lat = loc.lat ?? loc.latitude;
    const lon = loc.lon ?? loc.longitude;
    if (lat == null || lon == null) return;
    addToHistory({
      id: `${lat}-${lon}`,
      name: loc.name,
      country: loc.country,
      state: loc.state,
      lat,
      lon,
    });
  }, [weatherData, addToHistory]);

  useEffect(() => {
    if (!weatherData?.alerts?.length) return;
    weatherData.alerts.forEach((alert) => {
      const key = `${alert.event}|${alert.start ?? ""}|${alert.end ?? ""}`;
      if (alertKeysRef.current.has(key)) return;
      alertKeysRef.current.add(key);
      notifyWeatherAlert(alert);
      notifyBrowserAlert(alert);
    });
  }, [weatherData?.alerts]);

  useEffect(() => {
    if (!decision.normalized) return;
    const candidates = evaluateProactiveSignals(
      decision.normalized,
      preferences,
    );
    for (const c of candidates) {
      const cooldown = c.severity === "high" ? 25 * 60 * 1000 : 55 * 60 * 1000;
      if (!canEmitAlert(c.id, cooldown)) continue;
      markAlertEmitted(c.id);
      notifyProactiveSignal(c);
    }
  }, [decision, preferences]);

  const handleEnableBrowserAlerts = async () => {
    const result = await ensureNotificationPermission();
    if (result === "granted") {
      setAlertNotifHint("Browser alerts enabled for severe weather.");
    } else if (result === "denied") {
      setAlertNotifHint(
        "Notifications are blocked. Enable them in your browser settings.",
      );
    } else if (result === "unsupported") {
      setAlertNotifHint("This browser does not support notifications.");
    } else {
      setAlertNotifHint("Permission was not granted.");
    }
  };

  const handleAddToFavorites = () => {
    if (weatherData?.location && currentLocation) {
      addToFavorites({
        id: `${currentLocation.lat}-${currentLocation.lon}`,
        name: weatherData.location.name,
        country: weatherData.location.country,
        state: weatherData.location.state,
        lat: currentLocation.lat,
        lon: currentLocation.lon,
      });
    }
  };

  const handleSelectLocation = async (location) => {
    await fetchWeatherByCoords(location.lat, location.lon);
    notifyLocationUpdate(location);
  };

  const handleAddToComparison = () => {
    if (
      weatherData &&
      currentLocation &&
      !comparisonLocations.some(
        (l) => l.id === `${currentLocation.lat}-${currentLocation.lon}`,
      )
    ) {
      setComparisonLocations([
        ...comparisonLocations,
        {
          id: `${currentLocation.lat}-${currentLocation.lon}`,
          name: weatherData.location.name,
          country: weatherData.location.country,
          weatherData: weatherData,
        },
      ]);
    }
  };

  const handleRemoveFromComparison = (locationId) => {
    setComparisonLocations(
      comparisonLocations.filter((l) => l.id !== locationId),
    );
  };

  const weatherIcon = weatherData?.current?.weather[0]?.icon || "01d";
  const weatherInfo = getWeatherInfo(weatherIcon);

  return (
    <div
      className={`min-h-screen relative overflow-hidden weather-gradient-${weatherInfo.gradient}`}
    >
      <ToastContainer theme="dark" />
      <div className="absolute inset-0 bg-black/40" />

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <motion.h1
                className="text-3xl md:text-4xl font-bold text-white"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                Weather
              </motion.h1>
              <motion.p
                className="text-slate-300 mt-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                Real-time weather forecasts with advanced analytics
              </motion.p>
            </div>

            <div className="w-full md:w-96">
              <SearchCity />
            </div>
          </div>
        </header>

        {/* Action buttons */}
        {weatherData && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-3 mb-6"
          >
            <Button
              onClick={handleAddToFavorites}
              className={`flex items-center gap-2 ${isFavorite(`${currentLocation?.lat}-${currentLocation?.lon}`) ? "bg-red-500 hover:bg-red-600" : "glass-button"}`}
            >
              ❤️{" "}
              {isFavorite(`${currentLocation?.lat}-${currentLocation?.lon}`)
                ? "Saved"
                : "Save"}
            </Button>
            <Button
              onClick={handleAddToComparison}
              className="flex items-center gap-2 glass-button"
            >
              <Plus className="w-4 h-4" />
              Compare
            </Button>
            <Button
              type="button"
              onClick={handleEnableBrowserAlerts}
              className="flex items-center gap-2 glass-button"
            >
              <Bell className="w-4 h-4" />
              Alert notifications
            </Button>
            {comparisonLocations.length > 0 && (
              <Button
                onClick={() => setShowComparison(!showComparison)}
                className="flex items-center gap-2 glass-button"
              >
                📊 View Comparison ({comparisonLocations.length})
              </Button>
            )}
          </motion.div>
        )}

        {alertNotifHint && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-slate-300 mb-4"
          >
            {alertNotifHint}
          </motion.p>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 mb-6 border-red-500/30 bg-red-500/10"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-400" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-200">Error</h3>
                <p className="text-sm text-red-100/80">{error}</p>
              </div>
              <Button variant="secondary" size="sm" onClick={loadWeather}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </div>
          </motion.div>
        )}

        {geolocationError && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 mb-6 border-yellow-500/30 bg-yellow-500/10"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-yellow-400" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-200">
                  Location Warning
                </h3>
                <p className="text-sm text-yellow-100/80">{geolocationError}</p>
              </div>
            </div>
          </motion.div>
        )}

        {isLoading && !weatherData ? (
          <div className="space-y-6">
            <WeatherCardSkeleton />
            <HourlyForecastSkeleton />
          </div>
        ) : weatherData ? (
          <div className="space-y-6">
            {/* Main weather display */}
            <CurrentWeather weatherData={weatherData} />

            <IntelligenceDashboard
              decision={decision}
              preferences={preferences}
              weatherProvenance={weatherProvenance}
              onToggleInterest={toggleInterest}
              onSetAlertSensitivity={setAlertSensitivity}
              onSetAqiSensitivity={setAqiSensitivity}
            />

            {/* Show comparison if selected */}
            {showComparison && comparisonLocations.length > 0 && (
              <WeatherComparison
                locations={comparisonLocations}
                onRemoveLocation={handleRemoveFromComparison}
              />
            )}

            {/* Favorites and History */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {favorites.length > 0 && (
                <FavoriteLocations
                  favorites={favorites}
                  onSelectLocation={handleSelectLocation}
                  onRemove={removeFavorite}
                />
              )}
              {history.length > 0 && (
                <SearchHistory
                  history={history}
                  onSelectLocation={handleSelectLocation}
                  onClearHistory={clearHistory}
                />
              )}
            </div>

            {/* Charts and visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TemperatureTrendChart hourly={weatherData.hourly} />
              <HumidityPrecipitationChart hourly={weatherData.hourly} />
            </div>

            <WindSpeedChart hourly={weatherData.hourly} />

            <DailyTempRangeChart daily={weatherData.daily} />

            {/* Detailed metrics */}
            <DetailedMetrics weatherData={weatherData} />

            {/* Weather map */}
            <WeatherMap
              location={weatherData.location}
              weatherData={weatherData}
            />

            {/* Forecasts */}
            <HourlyForecast hourly={weatherData.hourly} />
            <DailyForecast daily={weatherData.daily} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
