const Redis = require('ioredis');

// 🔥 REDIS CLIENT SETUP
// Uses REDIS_URL from environment or defaults to localhost:6379
let redis;

try {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => Math.min(times * 100, 2000),
    enableReadyCheck: true,
    sendOnline: true,
    keyPrefix: 'prepai:',
  });

  redis.on('connect', () => console.log('✅ Redis Connected'));
  redis.on('error', (err) => console.error('❌ Redis Connection Error:', err.message));
  redis.on('ready', () => console.log('✅ Redis Ready'));
  redis.on('close', () => console.warn('⚠️ Redis Connection Closed'));
} catch (err) {
  console.error('❌ Redis initialization failed:', err.message);
  // Fallback: create dummy Redis client that does nothing
  redis = {
    get: async () => null,
    setex: async () => {},
    del: async () => {},
    keys: async () => [],
    ping: async () => 'PONG',
  };
}

// 🔥 IN-MEMORY FALLBACK CACHE (when Redis unavailable)
const memoryCache = new Map();
const MEMORY_TTL = 60 * 5; // 5 minutes for memory cache

// 🔥 CACHE UTILITY FUNCTIONS
const getCache = async (key) => {
  try {
    // Try Redis first
    if (redis && typeof redis.get === 'function') {
      const value = await redis.get(key);
      return value ? JSON.parse(value) : null;
    }
  } catch (err) {
    console.error('Redis GET error:', err.message);
  }
  // Fallback to memory
  const mem = memoryCache.get(key);
  if (mem && Date.now() < mem.expiry) {
    return mem.value;
  }
  memoryCache.delete(key);
  return null;
};

const setCache = async (key, value, ttl = 3600) => {
  try {
    if (redis && typeof redis.setex === 'function') {
      await redis.setex(key, ttl, JSON.stringify(value));
      return;
    }
  } catch (err) {
    console.error('Redis SET error:', err.message);
  }
  // Fallback to memory
  memoryCache.set(key, {
    value,
    expiry: Date.now() + (ttl * 1000),
  });
};

const deleteCache = async (key) => {
  try {
    if (redis && typeof redis.del === 'function') {
      await redis.del(key);
      return;
    }
  } catch (err) {
    console.error('Redis DELETE error:', err.message);
  }
  memoryCache.delete(key);
};

const deleteCacheByPattern = async (pattern) => {
  try {
    if (redis && typeof redis.keys === 'function') {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
      return;
    }
  } catch (err) {
    console.error('Redis KEYS error:', err.message);
  }
  // Fallback: clear all memory cache (no pattern matching)
  for (const [k] of memoryCache) {
    if (k.includes(pattern.replace('*', ''))) {
      memoryCache.delete(k);
    }
  }
};

const isRedisReady = async () => {
  try {
    if (redis && typeof redis.ping === 'function') {
      const pong = await redis.ping();
      return pong === 'PONG';
    }
    return false;
  } catch {
    return false;
  }
};

const getCacheStats = async () => {
  try {
    if (redis && typeof redis.info === 'function') {
      const info = await redis.info('stats');
      const stats = {};
      info.split('\r\n').forEach(line => {
        const [key, value] = line.split(':');
        if (key && value) stats[key] = parseInt(value, 10);
      });
      return stats;
    }
  } catch (err) {
    console.error('Redis stats error:', err.message);
  }
  return { memory: memoryCache.size };
};

module.exports = {
  redis,
  getCache,
  setCache,
  deleteCache,
  deleteCacheByPattern,
  isRedisReady,
  getCacheStats,
};
