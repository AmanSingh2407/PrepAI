const mongoose = require('mongoose');
const path = require('path');

const rootDir = path.join(__dirname, '..');
require('dotenv').config({ path: path.join(rootDir, 'config', 'config.env') });

const User = require(path.join(rootDir, 'models', 'User'));
const InterviewResult = require(path.join(rootDir, 'models', 'InterviewResult'));
const AssessmentResult = require(path.join(rootDir, 'models', 'AssessmentResult'));
const CodingResult = require(path.join(rootDir, 'models', 'CodingResult'));

const buildIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Initialize models to ensure indexes are created
    console.log('\n🔧 Building indexes via Model.init()...');
    
    try {
      await User.init();
      console.log('  ✅ User indexes ready');
    } catch (e) { console.error('  ❌ User index error:', e.message); }
    
    try {
      await InterviewResult.init();
      console.log('  ✅ InterviewResult indexes ready');
    } catch (e) { console.error('  ❌ InterviewResult index error:', e.message); }
    
    try {
      await AssessmentResult.init();
      console.log('  ✅ AssessmentResult indexes ready');
    } catch (e) { console.error('  ❌ AssessmentResult index error:', e.message); }
    
    try {
      await CodingResult.init();
      console.log('  ✅ CodingResult indexes ready');
    } catch (e) { console.error('  ❌ CodingResult index error:', e.message); }
    
    // Wait for indexes to be fully built
    console.log('\n⏳ Waiting for indexes to be built (2 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n📊 Verifying indexes...');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    for (const col of collections) {
      if (['users', 'interviewresults', 'assessmentresults', 'codingresults'].includes(col.name)) {
        const indexes = await db.collection(col.name).listIndexes().toArray();
        console.log(`\n  ── ${col.name} (${indexes.length} indexes)`);
        indexes.forEach(idx => {
          const keyStr = JSON.stringify(idx.key);
          const nameStr = idx.name || 'default';
          console.log(`    • ${nameStr}: ${keyStr}`);
        });
      }
    }
    
    console.log('\n✅ All indexes built successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

buildIndexes();
