const dotenv = require("dotenv");
const path = require("path");

const envPath = path.resolve(process.cwd(), ".env");
dotenv.config({ path: envPath });

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "production",
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/weather",
  jwt: {
    secret: process.env.JWT_SECRET || "fallback-secret-change-in-production",
    refreshSecret:
      process.env.JWT_REFRESH_SECRET ||
      "fallback-refresh-secret-change-in-production",
    expiresIn: process.env.JWT_EXPIRE || "1d",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || "7d",
  },
  weatherApi: {
    key: process.env.WEATHER_API_KEY,
    baseUrl:
      process.env.WEATHER_API_BASE_URL ||
      "https://api.openweathermap.org/data/2.5",
    opencageKey: process.env.OPENCAGE_API_KEY,
  },
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  redisUrl: process.env.REDIS_URL,
  cors: {
    origin:
      process.env.CORS_ORIGIN ||
      process.env.CLIENT_URL ||
      "http://localhost:3000",
    credentials: true,
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 100,
  },
};
