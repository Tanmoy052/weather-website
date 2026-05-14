const weatherService = require('./weather.service');
const { successResponse } = require('../../utils/response');
const SearchHistory = require('../../models/SearchHistory');

class WeatherController {
  async getCurrentWeather(req, res, next) {
    try {
      const { lat, lon, units = 'metric' } = req.query;
      
      if (!lat || !lon) {
        return res.status(400).json({
          success: false,
          message: 'Latitude and longitude are required'
        });
      }

      const weather = await weatherService.getCurrentWeather(
        parseFloat(lat),
        parseFloat(lon),
        units
      );

      if (req.user) {
        await SearchHistory.create({
          userId: req.user._id,
          query: `${lat},${lon}`,
          location: {
            name: weather.location.name,
            lat: weather.location.lat,
            lon: weather.location.lon,
            country: weather.location.country
          },
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        });
      }

      return successResponse(res, weather, 'Weather data retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getWeatherByCity(req, res, next) {
    try {
      const { city, units = 'metric' } = req.query;
      
      if (!city) {
        return res.status(400).json({
          success: false,
          message: 'City name is required'
        });
      }

      const weather = await weatherService.getWeatherByCityName(city, units);

      if (req.user) {
        await SearchHistory.create({
          userId: req.user._id,
          query: city,
          location: {
            name: weather.location.name,
            lat: weather.location.lat,
            lon: weather.location.lon,
            country: weather.location.country
          },
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        });
      }

      return successResponse(res, weather, 'Weather data retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async searchCities(req, res, next) {
    try {
      const { query } = req.query;
      
      if (!query || query.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Query must be at least 2 characters'
        });
      }

      const cities = await weatherService.searchCities(query);
      return successResponse(res, cities, 'Cities retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getMapTile(req, res, next) {
    try {
      const { layer, z, x, y } = req.params;
      const buffer = await weatherService.getMapTilePng(layer, z, x, y);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.send(buffer);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new WeatherController();
