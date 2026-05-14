const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: 600, useClones: false });

class WeatherRepository {
  normalizeCoord(num) {
    return Number(num).toFixed(4);
  }

  async create(weatherData) {
    return weatherData;
  }

  async findByCoords(lat, lon, maxAge = 300000) {
    const cacheKey = `weather:${this.normalizeCoord(lat)}:${this.normalizeCoord(lon)}`;
    return cache.get(cacheKey);
  }

  async findByCityName(name, maxAge = 300000) {
    const cacheKey = `weather:city:${name.toLowerCase().trim()}`;
    return cache.get(cacheKey);
  }

  async saveWeather(weatherData) {
    const lat = this.normalizeCoord(weatherData.location.lat);
    const lon = this.normalizeCoord(weatherData.location.lon);
    const coordsKey = `weather:${lat}:${lon}`;
    cache.set(coordsKey, weatherData);

    if (weatherData.location.name) {
      const cityKey = `weather:city:${weatherData.location.name.toLowerCase().trim()}`;
      cache.set(cityKey, weatherData);
    }

    return weatherData;
  }

  clearCache() {
    cache.flushAll();
  }
}

module.exports = new WeatherRepository();
