import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { weatherService } from "../services/weather.service";
import {
  loadWeatherSnapshot,
  loadLastKnownLocation,
} from "../services/weatherCache";

const WeatherContext = createContext(null);

const weatherReducer = (state, action) => {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };
    case "FETCH_SUCCESS":
      return {
        ...state,
        isLoading: false,
        weatherData: action.payload.weatherData,
        error: null,
        weatherProvenance: {
          source: action.payload.source,
          at: action.payload.at,
        },
      };
    case "FETCH_INIT_CACHE":
      return {
        ...state,
        weatherData: action.payload.weatherData,
        currentLocation: action.payload.location,
        weatherProvenance: {
          source: "cache",
          at: action.payload.at,
        },
      };
    case "FETCH_FAILURE":
      return { ...state, isLoading: false, error: action.payload };
    case "SET_LOCATION":
      return { ...state, currentLocation: action.payload };
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload };
    case "SET_SAVED_LOCATIONS":
      return { ...state, savedLocations: action.payload };
    default:
      return state;
  }
};

const initialState = {
  weatherData: null,
  isLoading: false,
  error: null,
  currentLocation: null,
  searchQuery: "",
  savedLocations: [],
  weatherProvenance: null,
};

export function WeatherProvider({ children }) {
  const [state, dispatch] = useReducer(weatherReducer, initialState);
  const lastRequestId = useRef(0);

  // Instant boot: Load last known location from cache
  useEffect(() => {
    const lastLoc = loadLastKnownLocation();
    if (lastLoc) {
      const cached = loadWeatherSnapshot(lastLoc.lat, lastLoc.lon);
      if (cached) {
        dispatch({
          type: "FETCH_INIT_CACHE",
          payload: {
            weatherData: cached.data,
            location: {
              lat: lastLoc.lat,
              lon: lastLoc.lon,
              name: cached.data.location?.name || "Cached",
            },
            at: new Date(cached.savedAt).toISOString(),
          },
        });
      }
    }
  }, []);

  const fetchWeatherByCoords = useCallback(async (lat, lon) => {
    const requestId = ++lastRequestId.current;
    dispatch({ type: "FETCH_START" });
    try {
      const data = await weatherService.getCurrentWeather(lat, lon);

      if (requestId !== lastRequestId.current) return;

      dispatch({
        type: "FETCH_SUCCESS",
        payload: {
          weatherData: data,
          source: "network",
          at: new Date().toISOString(),
        },
      });
      dispatch({
        type: "SET_LOCATION",
        payload: { lat, lon, name: data.location.name },
      });
      return data;
    } catch (error) {
      if (requestId !== lastRequestId.current) return;

      const message =
        error.response?.data?.message || "Failed to fetch weather";
      const cached = loadWeatherSnapshot(lat, lon);
      if (cached?.data) {
        dispatch({
          type: "FETCH_SUCCESS",
          payload: {
            weatherData: cached.data,
            source: "cache",
            at: new Date(cached.savedAt).toISOString(),
          },
        });
        dispatch({
          type: "SET_LOCATION",
          payload: {
            lat,
            lon,
            name: cached.data.location?.name || "Cached location",
          },
        });
        return cached.data;
      }
      dispatch({ type: "FETCH_FAILURE", payload: message });
      throw new Error(message);
    }
  }, []);

  const fetchWeatherByCity = useCallback(async (city) => {
    const requestId = ++lastRequestId.current;
    dispatch({ type: "FETCH_START" });
    try {
      const data = await weatherService.getWeatherByCity(city);

      if (requestId !== lastRequestId.current) return;

      dispatch({
        type: "FETCH_SUCCESS",
        payload: {
          weatherData: data,
          source: "network",
          at: new Date().toISOString(),
        },
      });
      dispatch({
        type: "SET_LOCATION",
        payload: {
          lat: data.location.lat,
          lon: data.location.lon,
          name: data.location.name,
        },
      });
      return data;
    } catch (error) {
      if (requestId !== lastRequestId.current) return;

      const message =
        error.response?.data?.message || "Failed to fetch weather";
      dispatch({ type: "FETCH_FAILURE", payload: message });
      throw new Error(message);
    }
  }, []);

  const searchCities = useCallback(async (query) => {
    try {
      return await weatherService.searchCities(query);
    } catch (error) {
      console.error("Search cities error:", error);
      return [];
    }
  }, []);

  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve({ lat: latitude, lon: longitude });
        },
        (error) => {
          let message = "Location access denied";
          if (error.code === error.TIMEOUT)
            message = "Location request timed out";
          const err = new Error(message);
          err.code = error.code; // Preserve original geolocation error code
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
      );
    });
  }, []);

  const value = {
    ...state,
    fetchWeatherByCoords,
    fetchWeatherByCity,
    searchCities,
    getCurrentLocation,
    setSearchQuery: (query) =>
      dispatch({ type: "SET_SEARCH_QUERY", payload: query }),
    setSavedLocations: (locations) =>
      dispatch({ type: "SET_SAVED_LOCATIONS", payload: locations }),
    setLoading: (isLoading) =>
      dispatch({
        type: isLoading ? "FETCH_START" : "FETCH_FAILURE",
        payload: null,
      }), // Helper to reset loading
    setError: (error) => dispatch({ type: "FETCH_FAILURE", payload: error }),
  };

  return (
    <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error("useWeather must be used within a WeatherProvider");
  }
  return context;
}
