const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');

// Load env vars FIRST
dotenv.config({ path: path.resolve(__dirname, 'config', 'config.env') });

// 🔥 MONITORING & LOGGING
const winston = require('winston');
const { clearUserCache } = require('./utils/aiService');

// Configure Winston logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'prepai-backend' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ],
});

// Connect to database
connectDB();

// 🔥 REDIS & QUEUE INITIALIZATION
let redisConnected = false;
try {
  const { redis, isRedisReady } = require('./utils/cache');
  isRedisReady().then(ready => {
    redisConnected = ready;
    if (ready) {
      logger.info('✅ Redis connected successfully');
    } else {
      logger.warn('⚠️ Redis not available - running without cache/queue');
    }
  });
} catch (err) {
  logger.error('Redis initialization failed:', err.message);
}

// Queue initialization (will work even if Redis unavailable, with fallback)
const { aiQueue } = require('./utils/queue');

// Route files
const auth = require('./routes/auth');
const oauth = require('./routes/oauth');
const test = require('./routes/test');
const ai = require('./routes/ai');
const analytics = require('./routes/analytics');
const assessment = require('./routes/assessment');
const coding = require('./routes/coding');
const interview = require('./routes/interview');
const learning = require('./routes/learning');
const notification = require('./routes/notification');
const rateLimit = require('./middleware/rateLimiter');

const app = express();

// 🔥 SECURITY MIDDLEWARE (Order matters!)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "https://accounts.google.com", "https://appleid.cdn-apple.com"],
      imgSrc: ["'self'", "data:", "https://cdn-icons-png.flaticon.com"],
    },
  },
  crossOriginEmbedderPolicy: false, // Allow embedding if needed
}));

// 🔥 COMPRESSION (Gzip/Brotli)
app.use(compression({
  level: 6, // 0-9, 6 is good balance
  threshold: 1024, // Only compress responses > 1KB
}));

// Body parser (limit increased for code submissions)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 🔥 CORS - Restrict to frontend URL in production
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? [process.env.FRONTEND_URL || 'https://prepai.com']
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      logger.warn(`CORS blocked origin: ${origin}`);
      return callback(new Error('Not allowed by CORS'));
    }
    return callback(null, true);
  },
  credentials: true, // Allow cookies
  exposedHeaders: ['X-RateLimit-Remaining', 'X-RateLimit-Reset'],
}));

// 🔥 REQUEST LOGGING
app.use((req, res, next) => {
  const start = Date.now();
  
  // Log request
  logger.debug(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    user: req.user ? req.user.id : 'anonymous',
  });
  
  // Log response time
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.debug(`${req.method} ${req.path} => ${res.statusCode} (${duration}ms)`);
  });
  
  next();
});

// 🔥 GLOBAL RATE LIMITING (Skip for static assets if needed)
app.use(rateLimit.globalLimiter);

// 🔥 AUTH-SPECIFIC RATE LIMITING
app.use('/api/v1/auth', rateLimit.authLimiter);

// 🔥 AI-SPECIFIC RATE LIMITING (Most critical)
app.use('/api/v1/ai', rateLimit.aiLimiter);
app.use('/api/v1/interview', rateLimit.interviewLimiter);
app.use('/api/v1/coding', rateLimit.codingLimiter);

// 🔥 HEALTH CHECK ENDPOINT (No rate limiting)
app.get('/health', (req, res) => {
  const { getQueueStats } = require('./utils/queue');
  
  getQueueStats().then(stats => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      queue: stats,
      redis: redisConnected ? 'connected' : 'disconnected',
    });
  }).catch(err => {
    res.status(500).json({ status: 'error', error: err.message });
  });
});

// Mount routers
app.use('/api/v1/auth', auth);
app.use('/api/v1/auth', oauth);
app.use('/api/v1/test', test);
app.use('/api/v1/ai', ai);
app.use('/api/v1/analytics', analytics);
app.use('/api/v1/assessment', assessment);
app.use('/api/v1/coding', coding);
app.use('/api/v1/interview', interview);
app.use('/api/v1/learning', learning);
app.use('/api/v1/notifications', notification);

// 🔥 ERROR HANDLING (must be after routes)
app.use(errorHandler);

// 🔥 404 HANDLER
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(
  PORT,
  () => {
    console.log(`✅ Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    
    // Create logs directory if not exists
    const fs = require('fs');
    if (!fs.existsSync('logs')) {
      fs.mkdirSync('logs');
    }
  }
);

// 🔥 GRACEFUL SHUTDOWN
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, closing server gracefully...`);
  
  // Stop accepting new connections
  server.close(async () => {
    logger.info('HTTP server closed');
    
    // Close queue connections
    try {
      const { aiQueue, aiHighPriorityQueue } = require('./utils/queue');
      await Promise.all([
        aiQueue.close(),
        aiHighPriorityQueue.close(),
      ]);
      logger.info('Queue connections closed');
    } catch (err) {
      logger.error('Error closing queues:', err.message);
    }
    
    // Close MongoDB connection
    try {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed');
    } catch (err) {
      logger.error('Error closing MongoDB:', err.message);
    }
    
    process.exit(0);
  });
  
  // Force shutdown after 30 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after 30s');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// 🔥 UNHANDLED REJECTION HANDLER
process.on('unhandledRejection', (err, promise) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// 🔥 UNCAUGHT EXCEPTION HANDLER
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });
  gracefulShutdown('uncaughtException');
});

module.exports = app;
