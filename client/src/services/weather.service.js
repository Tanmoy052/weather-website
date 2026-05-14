import apiClient from './apiClient';
import { saveWeatherSnapshot } from './weatherCache';

export const weatherService = {
  async getCurrentWeather(lat, lon, units = 'metric') {
    const response = await apiClient.get('/weather/current', {
      params: { lat, lon, units }
    });
    const data = response.data.data;
    saveWeatherSnapshot(lat, lon, data);
    return data;
  },

  async getWeatherByCity(city, units = 'metric') {
    const response = await apiClient.get('/weather/city', {
      params: { city, units }
    });
    const data = response.data.data;
    if (data?.location?.lat != null && data?.location?.lon != null) {
      saveWeatherSnapshot(data.location.lat, data.location.lon, data);
    }
    return data;
  },

  async searchCities(query) {
    const response = await apiClient.get('/weather/search', {
      params: { query }
    });
    return response.data.data;
  }
};
