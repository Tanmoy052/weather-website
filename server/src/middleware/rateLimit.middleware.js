const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const createRateLimiter = (options = {}) => {
  return rateLimit({
    windowMs: options.windowMs || env.rateLimit.windowMs,
    max: options.max || env.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests from this IP, please try again later.",
    },
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message: "Too many requests from this IP, please try again later.",
      });
    },
    ...options,
  });
};

const generalLimiter = createRateLimiter();
const strictLimiter = createRateLimiter({ max: 10 });
const authLimiter = createRateLimiter({ max: 5, windowMs: 60 * 60 * 1000 });

const mapTileLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 300,
});

module.exports = {
  generalLimiter,
  strictLimiter,
  authLimiter,
  mapTileLimiter,
  createRateLimiter,
};
