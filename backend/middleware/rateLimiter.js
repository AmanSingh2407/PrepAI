const rateLimit = require('express-rate-limit');

// 🔥 GLOBAL RATE LIMITER (Applied to all routes)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { success: false, error: 'Too many requests, try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// 🔥 AUTH RATE LIMITER (5 attempts per 15min)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, error: 'Too many auth attempts' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !['/register','/login','/forgotpassword','/resetpassword'].some(p => req.path.includes(p))
});

// 🔥 AI ENDPOINT RATE LIMITER (Per User)
const aiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: { success: false, error: 'AI quota exceeded' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user ? `user:${req.user.id}` : `ip:${req.ip}`,
  skip: (req) => req.path.includes('/test') || req.path.includes('/health')
});

// 🔥 INTERVIEW FLOW LIMITER (3 attempts per hour)
const interviewLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: { success: false, error: 'Max interview attempts reached' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user ? `interviews:${req.user.id}` : `ip:${req.ip}`
});

// 🔥 CODING SUBMISSION LIMITER (10 per minute)
const codingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, error: 'Code submission rate limit' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user ? `coding:${req.user.id}` : `ip:${req.ip}`
});

module.exports = {
  globalLimiter,
  authLimiter,
  aiLimiter,
  interviewLimiter,
  codingLimiter,
};
