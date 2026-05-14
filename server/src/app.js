const express = require('express');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');

const env = require('./config/env');
const logger = require('./config/logger');
const securityMiddleware = require('./middleware/security.middleware');
const { generalLimiter } = require('./middleware/rateLimit.middleware');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const authRoutes = require('./modules/auth/auth.routes');
const weatherRoutes = require('./modules/weather/weather.routes');

const app = express();

app.set('trust proxy', 1);

securityMiddleware(app);

app.use(cors({
  origin: env.cors.origin,
  credentials: env.cors.credentials
}));

app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  }));
}

app.use(generalLimiter);

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Weather API is running 🚀',
    version: '1.0.0'
  });
});

app.use('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Weather API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/weather', weatherRoutes);

if (env.nodeEnv === 'production') {
  const clientDistPath = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDistPath));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(clientDistPath, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
