const axios = require("axios");
const env = require("../../config/env");
const logger = require("../../config/logger");
const weatherRepository = require("./weather.repository");
const { AppError } = require("../../middleware/error.middleware");

class WeatherService {
  constructor() {
    this.apiKey = env.weatherApi.key;
    this.baseUrl = env.weatherApi.baseUrl;
    this.opencageKey = env.weatherApi.opencageKey;
  }

  generateMockWeather(lat, lon, units = "metric") {
    const now = new Date();
    const temp = units === "metric" ? 22 : 72;
    const hourly = [];
    const daily = [];

    for (let i = 0; i < 40; i++) {
      const hourDt = new Date(now.getTime() + i * 3 * 60 * 60 * 1000);
      hourly.push({
        dt: hourDt,
        temp: temp + Math.sin(i / 4) * 5,
        feelsLike: temp + Math.sin(i / 4) * 5 - 1,
        humidity: 50 + Math.random() * 30,
        pressure: 1013 + Math.random() * 20,
        windSpeed: 3 + Math.random() * 5,
        windDeg: Math.random() * 360,
        windGust: 5 + Math.random() * 7,
        clouds: 20 + Math.random() * 40,
        pop: Math.random() * 0.3,
        weather: [
          {
            id: 800,
            main: "Clear",
            description: "clear sky",
            icon: i < 12 ? "01d" : "01n",
          },
        ],
      });
    }

    for (let i = 0; i < 6; i++) {
      const dayDt = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      daily.push({
        dt: dayDt,
        sunrise: new Date(dayDt.setHours(6, 0, 0, 0)),
        sunset: new Date(dayDt.setHours(18, 0, 0, 0)),
        moonrise: null,
        moonset: null,
        moonPhase: 0.5,
        temp: {
          day: temp + i,
          min: temp - 3,
          max: temp + 5 + i,
          night: temp - 2,
          eve: temp + 2,
          morn: temp - 1,
        },
        feelsLike: {
          day: temp + i - 1,
          night: temp - 3,
          eve: temp + 1,
          morn: temp - 2,
        },
        humidity: 45 + Math.random() * 35,
        pressure: 1015,
        windSpeed: 4,
        windDeg: 180,
        windGust: 6,
        clouds: 25,
        pop: 0.1,
        rain: 0,
        snow: 0,
        uvi: 5,
        weather: [
          { id: 800, main: "Clear", description: "clear sky", icon: "01d" },
        ],
      });
    }

    return {
      location: {
        name: "Demo City",
        lat: lat,
        lon: lon,
        country: "IN",
      },
      current: {
        dt: now,
        temp: temp,
        feelsLike: temp - 1,
        humidity: 55,
        pressure: 1013,
        visibility: 10000,
        windSpeed: 3.5,
        windDeg: 180,
        windGust: 5.2,
        uvi: 4,
        clouds: 25,
        weather: [
          { id: 800, main: "Clear", description: "clear sky", icon: "01d" },
        ],
        rain: null,
        snow: null,
      },
      hourly: hourly,
      daily: daily,
      alerts: [],
      pollen: {
        grass: 12,
        birch: 0,
        alder: 0,
        ragweed: 0,
        mugwort: 0,
        time: now.toISOString(),
      },
      airQuality: {
        aqi: 1,
        co: 420,
        no: 1.2,
        no2: 18,
        o3: 65,
        so2: 5,
        pm2_5: 12,
        pm10: 18,
        nh3: 2.5,
      },
      fetchedAt: now,
    };
  }

  async getCurrentWeather(lat, lon, units = "metric") {
    const cached = await weatherRepository.findByCoords(lat, lon);
    if (cached) {
      return cached;
    }

    try {
      const [
        currentResponse,
        forecastResponse,
        airQualityResponse,
        uvResponse,
        pollenResponse,
      ] = await Promise.allSettled([
        axios.get(`${this.baseUrl}/weather`, {
          params: { lat, lon, units, appid: this.apiKey },
          timeout: 8000,
        }),
        axios.get(`${this.baseUrl}/forecast`, {
          params: { lat, lon, units, appid: this.apiKey },
          timeout: 8000,
        }),
        axios.get(`${this.baseUrl}/air_pollution`, {
          params: { lat, lon, appid: this.apiKey },
          timeout: 8000,
        }),
        // Parallelize Open-Meteo calls
        axios.get("https://api.open-meteo.com/v1/forecast", {
          params: { latitude: lat, longitude: lon, current: "uv_index" },
          timeout: 5000,
        }),
        axios.get("https://air-quality-api.open-meteo.com/v1/air-quality", {
          params: {
            latitude: lat,
            longitude: lon,
            current:
              "grass_pollen,birch_pollen,alder_pollen,ragweed_pollen,mugwort_pollen",
          },
          timeout: 5000,
        }),
      ]);

      // Critical requirements: current, forecast, airQuality
      if (
        currentResponse.status === "rejected" ||
        forecastResponse.status === "rejected" ||
        airQualityResponse.status === "rejected"
      ) {
        throw new Error("One or more critical weather services failed");
      }

      const weatherData = this.transformWeatherData(
        currentResponse.value.data,
        forecastResponse.value.data,
        airQualityResponse.value.data,
      );

      // Optional UV enrichment
      if (uvResponse.status === "fulfilled") {
        const uvi = uvResponse.value.data?.current?.uv_index;
        if (typeof uvi === "number" && !Number.isNaN(uvi)) {
          weatherData.current.uvi = Math.round(uvi * 10) / 10;
        }
      }

      // Optional Pollen enrichment
      if (pollenResponse.status === "fulfilled") {
        const c = pollenResponse.value.data?.current;
        if (c && typeof c === "object") {
          const pollen = {
            grass: c.grass_pollen,
            birch: c.birch_pollen,
            alder: c.alder_pollen,
            ragweed: c.ragweed_pollen,
            mugwort: c.mugwort_pollen,
            time: c.time,
          };
          const hasNumeric = Object.entries(pollen).some(
            ([key, v]) =>
              key !== "time" && typeof v === "number" && !Number.isNaN(v),
          );
          if (hasNumeric) {
            weatherData.pollen = pollen;
          }
        }
      }

      return await weatherRepository.saveWeather(weatherData);
    } catch (apiError) {
      logger.warn(
        "Weather API unavailable, using mock data:",
        apiError.message,
      );
      const mockData = this.generateMockWeather(lat, lon, units);
      // We don't re-enrich mock data to keep it fast
      return mockData;
    }
  }

  async getMapTilePng(layer, z, x, y) {
    const allowed = new Set([
      "precipitation_new",
      "clouds_new",
      "wind_new",
      "pressure_new",
      "temp_new",
    ]);
    if (!allowed.has(layer)) {
      throw new AppError("Invalid map layer", 400);
    }
    const zi = parseInt(z, 10);
    const xi = parseInt(x, 10);
    const yi = parseInt(y, 10);
    if (![zi, xi, yi].every((n) => Number.isFinite(n) && n >= 0)) {
      throw new AppError("Invalid tile coordinates", 400);
    }
    if (!this.apiKey) {
      throw new AppError("Weather map is not configured", 503);
    }
    const url = `https://tile.openweathermap.org/map/${layer}/${zi}/${xi}/${yi}.png`;
    try {
      const response = await axios.get(url, {
        params: { appid: this.apiKey },
        responseType: "arraybuffer",
        timeout: 15000,
      });
      return Buffer.from(response.data);
    } catch (e) {
      logger.warn("Map tile fetch failed:", e.message);
      throw new AppError("Failed to fetch map tile", 502);
    }
  }

  async getWeatherByCityName(cityName, units = "metric") {
    try {
      const geoResponse = await axios.get(
        "http://api.openweathermap.org/geo/1.0/direct",
        {
          params: {
            q: cityName,
            limit: 1,
            appid: this.apiKey,
          },
        },
      );

      if (!geoResponse.data.length) {
        throw new AppError("City not found", 404);
      }

      const { lat, lon, name, country, state } = geoResponse.data[0];

      return await this.getCurrentWeather(lat, lon, units);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error("City search error:", error.message);
      throw new AppError("Failed to search city", 500);
    }
  }

  async searchCities(query) {
    try {
      if (!this.opencageKey) {
        logger.warn(
          "OpenCage API key missing, falling back to OpenWeather geocoding",
        );
        const response = await axios.get(
          "http://api.openweathermap.org/geo/1.0/direct",
          {
            params: {
              q: query,
              limit: 5,
              appid: this.apiKey,
            },
          },
        );
        return response.data.map((city) => ({
          name: city.name,
          lat: city.lat,
          lon: city.lon,
          country: city.country,
          state: city.state,
          formatted: `${city.name}${city.state ? ", " + city.state : ""}, ${city.country}`,
          type: "city",
        }));
      }

      // Production-grade OpenCage integration
      const response = await axios.get(
        "https://api.opencagedata.com/geocode/v1/json",
        {
          params: {
            q: query,
            key: this.opencageKey,
            limit: 15, // Increased limit for better ranking
            no_annotations: 1,
            language: "en",
            // countrycode: 'in' // Optional: add if India-focus is preferred
          },
        },
      );

      return response.data.results.map((result) => {
        const comp = result.components;
        // Normalize name: city > town > village > hamlet > suburb > formatted first part
        const name =
          comp.city ||
          comp.town ||
          comp.village ||
          comp.hamlet ||
          comp.suburb ||
          result.formatted.split(",")[0];

        // Determine type for ranking
        let type = "other";
        if (comp.city) type = "city";
        else if (comp.town) type = "town";
        else if (comp.village || comp.hamlet) type = "village";

        return {
          name,
          lat: result.geometry.lat,
          lon: result.geometry.lng,
          country: comp.country,
          state: comp.state,
          formatted: result.formatted,
          type,
        };
      });
    } catch (error) {
      logger.error("City autocomplete error:", error.message);
      return [];
    }
  }

  transformWeatherData(current, forecast, airPollution) {
    const hourly = [];
    const daily = [];
    const dailyMap = new Map();

    if (forecast && forecast.list) {
      forecast.list.forEach((item, index) => {
        const dt = new Date(item.dt * 1000);
        const dateKey = dt.toDateString();

        hourly.push({
          dt: dt,
          temp: item.main.temp,
          feelsLike: item.main.feels_like,
          humidity: item.main.humidity,
          pressure: item.main.pressure,
          windSpeed: item.wind.speed,
          windDeg: item.wind.deg,
          windGust: item.wind.gust,
          clouds: item.clouds.all,
          pop: item.pop || 0,
          weather: item.weather.map((w) => ({
            id: w.id,
            main: w.main,
            description: w.description,
            icon: w.icon,
          })),
        });

        if (!dailyMap.has(dateKey)) {
          dailyMap.set(dateKey, {
            dt: dt,
            sunrise: new Date(current.sys.sunrise * 1000),
            sunset: new Date(current.sys.sunset * 1000),
            moonrise: null,
            moonset: null,
            moonPhase: 0,
            temp: {
              day: item.main.temp,
              min: item.main.temp_min,
              max: item.main.temp_max,
              night: item.main.temp,
              eve: item.main.temp,
              morn: item.main.temp,
            },
            feelsLike: {
              day: item.main.feels_like,
              night: item.main.feels_like,
              eve: item.main.feels_like,
              morn: item.main.feels_like,
            },
            humidity: item.main.humidity,
            pressure: item.main.pressure,
            windSpeed: item.wind.speed,
            windDeg: item.wind.deg,
            windGust: item.wind.gust,
            clouds: item.clouds.all,
            pop: item.pop || 0,
            rain: item.rain?.["3h"] || 0,
            snow: item.snow?.["3h"] || 0,
            uvi: 0,
            weather: item.weather.map((w) => ({
              id: w.id,
              main: w.main,
              description: w.description,
              icon: w.icon,
            })),
          });
        } else {
          const dayData = dailyMap.get(dateKey);
          dayData.temp.min = Math.min(dayData.temp.min, item.main.temp_min);
          dayData.temp.max = Math.max(dayData.temp.max, item.main.temp_max);
        }
      });

      dailyMap.forEach((value) => {
        daily.push(value);
      });
    }

    return {
      location: {
        name: current.name,
        lat: current.coord.lat,
        lon: current.coord.lon,
        country: current.sys.country,
      },
      current: {
        dt: new Date(current.dt * 1000),
        temp: current.main.temp,
        feelsLike: current.main.feels_like,
        humidity: current.main.humidity,
        pressure: current.main.pressure,
        visibility: current.visibility,
        windSpeed: current.wind.speed,
        windDeg: current.wind.deg,
        windGust: current.wind.gust,
        uvi: 0,
        clouds: current.clouds.all,
        weather: current.weather.map((w) => ({
          id: w.id,
          main: w.main,
          description: w.description,
          icon: w.icon,
        })),
        rain: current.rain,
        snow: current.snow,
      },
      hourly: hourly.slice(0, 40),
      daily: daily.slice(0, 6),
      alerts: [],
      airQuality: {
        aqi: airPollution.list[0].main.aqi,
        co: airPollution.list[0].components.co,
        no: airPollution.list[0].components.no,
        no2: airPollution.list[0].components.no2,
        o3: airPollution.list[0].components.o3,
        so2: airPollution.list[0].components.so2,
        pm2_5: airPollution.list[0].components.pm2_5,
        pm10: airPollution.list[0].components.pm10,
        nh3: airPollution.list[0].components.nh3,
      },
      fetchedAt: new Date(),
    };
  }
}

module.exports = new WeatherService();
