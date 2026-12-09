const Queue = require('bull');
const { redis } = require('./cache');

// 🔥 AI REQUEST QUEUE
// Purpose: Throttle AI API calls to avoid rate limits and manage load
// Redis-backed for persistence across server restarts
const aiQueue = new Queue('ai-requests', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: process.env.REDIS_DB || 0,
  },
  // 🔥 QUEUE SETTINGS
  defaultJobOptions: {
    attempts: 3,                    // Retry failed jobs up to 3 times
    backoff: {
      type: 'exponential',         // Exponential backoff: 1s, 2s, 4s, 8s...
      delay: 1000,
    },
    removeOnComplete: {
      count: 1000,                 // Keep last 1000 completed jobs
      age: 24 * 3600,              // Keep completed jobs for 24 hours
    },
    removeOnFail: {
      count: 100,                  // Keep last 100 failed jobs
      age: 7 * 24 * 3600,          // Keep failed jobs for 7 days
    },
    timeout: 60000,                // Job timeout after 60 seconds
  },
  // 🔥 CONCURRENCY
  // How many jobs can be processed simultaneously
  // Adjusted based on AI provider rate limits
  limiter: {
    max: 10,                       // Max 10 concurrent AI calls
    duration: 1000,                // Per 1 second
  },
});

// 🔥 HIGH PRIORITY QUEUE (For real-time interview questions)
const aiHighPriorityQueue = new Queue('ai-requests-high', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  },
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 500 },
    timeout: 30000,                // 30 second timeout for high-priority
  },
  limiter: {
    max: 5,                        // Only 5 concurrent high-priority calls
    duration: 1000,
  },
});

// 🔥 JOB PROCESSOR (Worker)
// This function processes jobs from the queue
aiQueue.process('ai-request', async (job) => {
  const { 
    type,           // 'generateQuestions', 'evaluateAnswer', etc.
    params,         // Parameters for AI call
    userId,         // User ID for tracking
    requestId,      // Unique request ID for response matching
  } = job.data;
  
  console.log(`[QUEUE] Processing ${type} for user ${userId} (job ${job.id})`);
  
  // Route to appropriate AI function
  const aiService = require('./aiService');
  
  let result;
  try {
    switch (type) {
      case 'generateQuestions': {
        const { role, difficulty, count, questionType } = params;
        if (questionType === 'assessment') {
          result = await aiService.generateAssessmentQuestions(role, difficulty, count);
        } else if (questionType === 'interview') {
          result = await aiService.generateInterviewQuestions(role, difficulty, count);
        } else if (questionType === 'coding') {
          result = await aiService.generateCodingProblem(role, difficulty);
        } else if (questionType === 'custom') {
          result = await aiService.generateCustomQuestions(
            params.topic, 
            difficulty, 
            count, 
            params.format
          );
        }
        break;
      }
        
      case 'evaluateAnswer': {
        result = await aiService.evaluateAnswer(
          params.role,
          params.question,
          params.answer
        );
        break;
      }
        
      case 'generateNextQuestion': {
        result = await aiService.generateNextQuestion(
          params.role,
          params.previousQuestion,
          params.previousAnswer
        );
        break;
      }
        
      case 'evaluateCode': {
        result = await aiService.evaluateCode(
          params.problemTitle,
          params.description,
          params.input,
          params.output,
          params.language,
          params.code
        );
        break;
      }
        
      case 'performanceEvaluation': {
        result = await aiService.generatePerformanceEvaluation(
          params.role,
          params.mode,
          params.difficulty,
          params.scores,
          params.assessmentDetails,
          params.codingDetails,
          params.interviewEvaluations
        );
        break;
      }
        
      case 'chat': {
        result = await aiService.generateChatResponse(
          params.message,
          params.userName,
          params.userContext
        );
        break;
      }
        
      default:
        throw new Error(`Unknown job type: ${type}`);
    }
    
    // Update job with success
    await job.moveToCompleted({ result, requestId }, true);
    console.log(`[QUEUE] ✅ Completed ${type} (job ${job.id})`);
    return result;
    
  } catch (error) {
    console.error(`[QUEUE] ❌ Failed ${type} (job ${job.id}):`, error.message);
    // Job will be retried according to backoff policy
    throw error;
  }
});

// 🔥 HIGH PRIORITY PROCESSOR (For real-time interview)
aiHighPriorityQueue.process('ai-request-high', async (job) => {
  // Same processing but with higher priority settings
  const aiService = require('./aiService');
  
  const { type, params } = job.data;
  
  let result;
  switch (type) {
    case 'evaluateAnswer':
      result = await aiService.evaluateAnswer(params.role, params.question, params.answer);
      break;
    case 'generateNextQuestion':
      result = await aiService.generateNextQuestion(
        params.role,
        params.previousQuestion,
        params.previousAnswer
      );
      break;
    default:
      throw new Error(`Unknown high-priority job type: ${type}`);
  }
  
  await job.moveToCompleted({ result }, true);
  return result;
});

// 🔥 QUEUE EVENT MONITORING
// Log queue events for observability
aiQueue.on('error', (err) => {
  console.warn(`⚠️ aiQueue Redis Error: ${err.message}`);
});

aiHighPriorityQueue.on('error', (err) => {
  console.warn(`⚠️ aiHighPriorityQueue Redis Error: ${err.message}`);
});

aiQueue.on('completed', (job, result) => {
  console.log(`✅ Job ${job.id} (${job.data.type}) completed in ${job.duration()}ms`);
});

aiQueue.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} (${job.data.type}) failed:`, err.message);
});

aiQueue.on('stuck', (job) => {
  console.warn(`⚠️ Job ${job.id} (${job.data.type}) is stuck`);
});

aiQueue.on('active', (job) => {
  console.log(`🔄 Job ${job.id} (${job.data.type}) started processing`);
});

aiQueue.on('waiting', (job) => {
  // Queue length monitoring
  const waitingCount = aiQueue.getWaitingCount();
  if (waitingCount % 10 === 0) { // Log every 10 jobs
    console.log(`📊 AI Queue: ${waitingCount} jobs waiting`);
  }
});

// 🔥 GET QUEUE STATS (For admin dashboard / monitoring)
const getQueueStats = async () => {
  try {
    const { isRedisReady } = require('./cache');
    const ready = await isRedisReady();
    if (!ready) {
      return { status: 'unavailable', note: 'Redis not connected' };
    }
    const waiting = await Promise.race([
      aiQueue.getWaitingCount(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Queue timeout')), 1000))
    ]);
    const active = await aiQueue.getActiveCount();
    const completed = await aiQueue.getCompletedCount();
    const failed = await aiQueue.getFailedCount();
    const delayed = await aiQueue.getDelayedCount();
    
    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + completed + failed + delayed,
      isPaused: aiQueue.isPaused,
      isPausedHigh: aiHighPriorityQueue.isPaused,
    };
  } catch (err) {
    return { status: 'unavailable', error: err.message };
  }
};

// 🔥 CLEAR QUEUE (Admin function)
const clearQueue = async (queueName = 'all') => {
  if (queueName === 'all' || queueName === 'ai') {
    await aiQueue.clean(0, 'completed'); // Clear completed jobs
    await aiQueue.clean(0, 'failed');     // Clear failed jobs
  }
  if (queueName === 'all' || queueName === 'high') {
    await aiHighPriorityQueue.clean(0, 'completed');
    await aiHighPriorityQueue.clean(0, 'failed');
  }
};

// 🔥 PAUSE/RESUME QUEUE (Maintenance mode)
const pauseQueue = async (queueName = 'ai') => {
  const queue = queueName === 'high' ? aiHighPriorityQueue : aiQueue;
  await queue.pause();
  console.log(`⏸️  ${queueName} queue paused`);
};

const resumeQueue = async (queueName = 'ai') => {
  const queue = queueName === 'high' ? aiHighPriorityQueue : aiQueue;
  await queue.resume();
  console.log(`▶️  ${queueName} queue resumed`);
};

module.exports = {
  aiQueue,
  aiHighPriorityQueue,
  getQueueStats,
  clearQueue,
  pauseQueue,
  resumeQueue,
};
