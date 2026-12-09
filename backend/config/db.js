const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // 🔥 CONNECTION POOL CONFIGURATION (Critical for 1000+ concurrent users)
      // Each API request typically uses 1-2 DB operations
      // With 1000 concurrent users making 2-3 requests each = 2000-3000 ops/sec
      // Pool size of 50-100 handles this comfortably on a decent instance
      maxPoolSize: parseInt(process.env.MONGO_POOL_SIZE) || 50,  // Default 50 connections
      minPoolSize: parseInt(process.env.MONGO_POOL_MIN) || 10,   // Keep 10 warm connections
      
      // 🔥 TIMEOUT SETTINGS
      serverSelectionTimeoutMS: 5000,  // 5 seconds to find suitable server
      socketTimeoutMS: 45000,          // 45 seconds for operations (AI calls need time)
      connectTimeoutMS: 10000,         // 10 seconds to establish connection
      
      // 🔥 RETRY SETTINGS
      retryWrites: true,
      retryReads: true,
      
      // 🔥 MONITORING
      // Uncomment for debugging: loggerLevel: 'debug',
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`   Pool Size: ${conn.connections.length}/${conn.options.maxPoolSize}`);
    
    // 🔥 CONNECTION EVENT MONITORING
    conn.connection.on('error', (err) => {
      console.error('❌ MongoDB Connection Error:', err);
    });
    
    conn.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB Disconnected. Attempting to reconnect...');
    });
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🛑 MongoDB connection closed through app termination');
      process.exit(0);
    });
    
  } catch (err) {
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
    console.warn('⚠️ Server will run without MongoDB connection. Update MONGO_URI in backend/config/config.env to reconnect.');
  }
};

module.exports = connectDB;
