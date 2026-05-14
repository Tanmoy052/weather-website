const express = require('express');
const weatherController = require('./weather.controller');
const { optionalAuth } = require('../../middleware/auth.middleware');
const { generalLimiter, mapTileLimiter } = require('../../middleware/rateLimit.middleware');

const router = express.Router();

router.get('/current', generalLimiter, optionalAuth, weatherController.getCurrentWeather);
router.get('/city', generalLimiter, optionalAuth, weatherController.getWeatherByCity);
router.get('/search', generalLimiter, weatherController.searchCities);
router.get(
  '/map/:layer/:z/:x/:y',
  mapTileLimiter,
  optionalAuth,
  weatherController.getMapTile
);

module.exports = router;
