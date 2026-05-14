const mongoose = require('mongoose');

const weatherSchema = new mongoose.Schema({
  location: {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    country: String,
    state: String
  },
  current: {
    dt: { type: Date, required: true },
    temp: { type: Number, required: true },
    feelsLike: Number,
    humidity: Number,
    pressure: Number,
    visibility: Number,
    windSpeed: Number,
    windDeg: Number,
    windGust: Number,
    uvi: Number,
    clouds: Number,
    weather: [{
      id: Number,
      main: String,
      description: String,
      icon: String
    }],
    rain: {
      '1h': Number
    },
    snow: {
      '1h': Number
    }
  },
  hourly: [{
    dt: Date,
    temp: Number,
    feelsLike: Number,
    humidity: Number,
    pressure: Number,
    windSpeed: Number,
    windDeg: Number,
    windGust: Number,
    clouds: Number,
    pop: Number,
    weather: [{
      id: Number,
      main: String,
      description: String,
      icon: String
    }]
  }],
  daily: [{
    dt: Date,
    sunrise: Date,
    sunset: Date,
    moonrise: Date,
    moonset: Date,
    moonPhase: Number,
    temp: {
      day: Number,
      min: Number,
      max: Number,
      night: Number,
      eve: Number,
      morn: Number
    },
    feelsLike: {
      day: Number,
      night: Number,
      eve: Number,
      morn: Number
    },
    humidity: Number,
    pressure: Number,
    windSpeed: Number,
    windDeg: Number,
    windGust: Number,
    clouds: Number,
    pop: Number,
    rain: Number,
    snow: Number,
    uvi: Number,
    weather: [{
      id: Number,
      main: String,
      description: String,
      icon: String
    }]
  }],
  alerts: [{
    senderName: String,
    event: String,
    start: Date,
    end: Date,
    description: String,
    tags: [String]
  }],
  airQuality: {
    aqi: Number,
    co: Number,
    no: Number,
    no2: Number,
    o3: Number,
    so2: Number,
    pm2_5: Number,
    pm10: Number,
    nh3: Number
  },
  fetchedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

weatherSchema.index({ 'location.lat': 1, 'location.lon': 1, fetchedAt: 1 });
weatherSchema.index({ 'location.name': 1, fetchedAt: 1 });
weatherSchema.index({ fetchedAt: 1 }, { expireAfterSeconds: 3600 });

module.exports = mongoose.model('Weather', weatherSchema);
