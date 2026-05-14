const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const connectDB = require('./config/db');

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      const baseUrl = process.env.RENDER_EXTERNAL_URL || `http://localhost:${env.port}`;
      logger.info(`🚀 Server running in ${env.nodeEnv} mode on port ${env.port}`);
      logger.info(`📍 API Health: ${baseUrl}/api/health`);
    });

    const gracefulShutdown = async (signal) => {
      logger.info(`\n${signal} received: shutting down gracefully`);
      
      server.close(() => {
        logger.info('HTTP server closed');
      });

      await require('mongoose').connection.close();
      logger.info('MongoDB connection closed');
      
      process.exit(0);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
