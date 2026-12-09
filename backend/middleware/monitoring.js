const mongoose = require('mongoose');

// 🔥 DATABASE HEALTH CHECK
// Returns detailed connection status
const checkDbHealth = async (req, res, next) => {
  try {
    const dbState = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    const connectionStats = {
      readyState: states[dbState] || 'unknown',
      connections: mongoose.connection.connections,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name,
    };
    
    // Get connection pool stats if available
    if (mongoose.connection.client && mongoose.connection.client.s) {
      const pool = mongoose.connection.client.s.pool;
      if (pool) {
        connectionStats.pool = {
          size: pool.size,
          available: pool.available,
          leased: pool.leased,
          pending: pool.pending,
        };
      }
    }
    
    // Check if connection is actually usable
    const isHealthy = dbState === 1 && mongoose.connection.client?.s?.pool?.available > 0;
    
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: {
        ...connectionStats,
        healthy: isHealthy,
        uptime: process.uptime()
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      error: error.message,
      database: { healthy: false }
    });
  }
};

// 🔥 DETAILED DATABASE METRICS ENDPOINT
// For monitoring dashboards (admin only)
const getDbMetrics = async (req, res, next) => {
  try {
    // Get all collections stats
    const collections = await mongoose.connection.db.listCollections().toArray();
    
    const collectionStats = await Promise.all(
      collections.map(async (col) => {
        try {
          const stats = await mongoose.connection.db.collection(col.name).stats();
          return {
            name: col.name,
            count: stats.count,
            size: stats.size,
            indexes: stats.indexSizes,
          };
        } catch (err) {
          return { name: col.name, error: err.message };
        }
      })
    );
    
    // Get current operations
    const currentOp = await mongoose.connection.db.admin().command({ currentOp: 1, $all: true });
    
    res.status(200).json({
      success: true,
      data: {
        collections: collectionStats,
        operations: currentOp,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 🔥 INDEX USAGE STATS (MongoDB 4.2+)
const getIndexStats = async (req, res, next) => {
  try {
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    const indexStats = [];
    
    for (const col of collections) {
      try {
        const stats = await db.collection(col.name).aggregate([
          { $indexStats: {} }
        ]).toArray();
        
        indexStats.push({
          collection: col.name,
          indexes: stats.map(s => ({
            name: s.name,
            key: s.key,
            access: s.accesses,
            since: new Date(s.since).toISOString(),
          }))
        });
      } catch (err) {
        // Collection might not support indexStats
      }
    }
    
    res.status(200).json({
      success: true,
      data: indexStats
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 🔥 CONNECTION POOL MONITORING
const getPoolStats = async (req, res, next) => {
  try {
    const pool = mongoose.connection.client?.s?.pool;
    
    if (!pool) {
      return res.status(200).json({
        warning: 'Pool stats not available',
        message: 'MongoDB driver does not expose pool stats in this version'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        totalConnections: pool.size,
        available: pool.available,
        leased: pool.leased,
        pending: pool.pending,
        // Add more detailed metrics if needed
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  checkDbHealth,
  getDbMetrics,
  getIndexStats,
  getPoolStats,
};
