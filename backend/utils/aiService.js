const OpenAI = require("openai");
const crypto = require('crypto');
const { getCache, setCache, deleteCacheByPattern } = require('./cache');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  timeout: 30000, // 30 second timeout
});

const MODEL_NAME = "openai/gpt-oss-120b:free";

// 🔥 CACHE TTL SETTINGS (in seconds)
const CACHE_TTL = {
  QUESTIONS: 60 * 60,        // 1 hour - questions don't change often
  CHAT: 60 * 30,             // 30 minutes - chat context varies
  EVALUATION: 60 * 60 * 24,  // 24 hours - answers are unique but cache common patterns
  PROBLEM: 60 * 60,          // 1 hour - coding problems
  PERFORMANCE: 60 * 60 * 24, // 24 hours - performance evaluation is user-specific
};

/**
 * Generate deterministic cache key from prompt and parameters
 * @param {string} prefix - Function name for namespacing
 * @param {object} params - Parameters to hash
 * @returns {string} Cache key
 */
const generateCacheKey = (prefix, params) => {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}:${JSON.stringify(params[key])}`)
    .join('|');
  const hash = crypto.createHash('md5').update(sortedParams).digest('hex');
  return `ai:${prefix}:${hash}`;
};

// 🔥 CACHED AI CALL WITH FALLBACK
const cachedAICall = async (prefix, params, aiFunction, ttl) => {
  // 1. Check cache first
  const cacheKey = generateCacheKey(prefix, params);
  const cached = await getCache(cacheKey);
  
  if (cached) {
    console.log(`[CACHE HIT] ${prefix}`);
    return cached;
  }
  
  console.log(`[CACHE MISS] ${prefix} - calling AI...`);
  
  // 2. Call AI (with retry logic)
  let result;
  const maxRetries = 2;
  let retryCount = 0;
  
  while (retryCount <= maxRetries) {
    try {
      result = await aiFunction(params);
      break; // Success, exit retry loop
    } catch (error) {
      console.error(`AI call failed (attempt ${retryCount + 1}):`, error.message);
      retryCount++;
      if (retryCount > maxRetries) {
        throw error; // Re-throw after max retries
      }
      // Exponential backoff: 1s, 2s, 4s
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
    }
  }
  
  // 3. Cache result (async, don't block response)
  if (result) {
    setCache(cacheKey, result, ttl).catch(err => 
      console.error('Cache set error:', err.message)
    );
  }
  
  return result;
};

// Helper for chat completion (no cache for chat - too dynamic)
const getChatText = async (prompt) => {
  try {
    const response = await openai.chat.completions.create({
      model: MODEL_NAME,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    });
    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    // Fallback to Gemini if configured
    if (process.env.GEMINI_API_KEY) {
      return await getGeminiResponse(prompt);
    }
    throw error;
  }
};

// Fallback to Google Gemini
const getGeminiResponse = async (prompt) => {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    return await result.response.text();
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw new Error('All AI providers failed');
  }
};

// Helper for JSON parsing
const getChatJson = async (prompt) => {
  const jsonPrompt = prompt + "\n\nCRITICAL: You MUST respond ONLY with valid, raw JSON. Do not use markdown blocks like ```json. Just return the JSON curly braces/brackets.";
  
  try {
    const response = await openai.chat.completions.create({
      model: MODEL_NAME,
      messages: [{ role: "user", content: jsonPrompt }],
      temperature: 0.3, // Lower temperature for deterministic JSON
      max_tokens: 2000,
    });
    
    let text = response.choices[0].message.content;
    text = text.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('JSON parse error:', error);
    // Try Gemini fallback
    if (process.env.GEMINI_API_KEY) {
      const geminiText = await getGeminiResponse(jsonPrompt);
      const cleaned = geminiText.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    }
    throw error;
  }
};

// 🔥 GENERATE CHAT RESPONSE (NO CACHING - USER-SPECIFIC)
const generateChatResponse = async (userMessage, userName, userContext) => {
  const prompt = `You are PrepAI, an AI interview preparation assistant for ${userName || "the user"}.
You help with mock interviews, coding practice, and career guidance.
${userContext ? "User context: " + userContext : ""}
Be concise, helpful, and encouraging. Keep responses under 150 words.

User message: ${userMessage}`;

  return await getChatText(prompt);
};

// 🔥 GENERATE ASSESSMENT QUESTIONS (WITH CACHING)
const generateAssessmentQuestions = async (role, difficulty, count = 15) => {
  const params = { role, difficulty, count, type: 'multiple-choice' };
  
  return await cachedAICall(
    'assessment',
    params,
    async () => {
      const prompt = `Generate exactly ${count} multiple choice questions for a ${difficulty} level ${role} interview.
Format: Array of objects with "text", "options" (array of 4 strings), and "answer" (must exactly match one option). Be extremely concise. Keep questions under 12 words to prioritize speed.
Topics: DSA, programming concepts, system design, and role-specific.`;

      const parsed = await getChatJson(prompt);
      return Array.isArray(parsed) ? parsed.slice(0, count) : parsed.questions.slice(0, count);
    },
    CACHE_TTL.QUESTIONS
  );
};

// 🔥 GENERATE CODING PROBLEM (WITH CACHING)
const generateCodingProblem = async (role, difficulty) => {
  const params = { role, difficulty, type: 'coding' };
  
  return await cachedAICall(
    'coding',
    params,
    async () => {
      const prompt = `Generate a ${difficulty} level coding problem for a ${role} interview.
Format: Object with "title", "description" (with constraints), "input", "output", "explanation", "defaultCode" (object with keys C, C++, Java, Python).
CRITICAL RULE: The "defaultCode" must ONLY contain completely empty boilerplate templates (e.g. just the class/main function signature). It MUST NOT contain any implementation, logic, or solution code whatsoever.`;

      return await getChatJson(prompt);
    },
    CACHE_TTL.PROBLEM
  );
};

// 🔥 GENERATE INTERVIEW QUESTIONS (WITH CACHING)
const generateInterviewQuestions = async (role, difficulty, count = 15) => {
  let qCount = count;
  if (difficulty === 'Intermediate') qCount = 10;
  else if (difficulty === 'Advance' || difficulty === 'Advanced') qCount = 5;
  
  const params = { role, difficulty, count: qCount, type: 'interview' };
  
  return await cachedAICall(
    'interview',
    params,
    async () => {
      const prompt = `Generate exactly ${qCount} interview questions for a ${difficulty} level ${role} position.
Format: Array of strings. Be extremely concise, max 10 words per question to prioritize speed.
Mix includes: Tell me about yourself, Behavioral, Technical, Problem-solving.`;

      const parsed = await getChatJson(prompt);
      return Array.isArray(parsed) ? parsed.slice(0, qCount) : (parsed.questions || []).slice(0, qCount);
    },
    CACHE_TTL.QUESTIONS
  ).catch(err => {
    console.error('Interview questions generation failed:', err);
    // Fallback questions
    return [
      "Tell me about yourself.",
      "What are your greatest strengths?",
      "What is your greatest weakness?",
      `Why do you want this ${role} role?`,
      "Where do you see yourself in 5 years?",
      "Describe a time you solved a difficult technical problem.",
      "How do you handle conflict in a team?"
    ];
  });
};

// 🔥 GENERATE NEXT QUESTION (DYNAMIC - NO CACHE)
const generateNextQuestion = async (role, previousQuestion, previousAnswer) => {
  const prompt = `You are an AI interviewer for a ${role} position.
The candidate was asked: "${previousQuestion}"
They answered: "${previousAnswer}"
Based on their answer, generate the next relevant interview question.
Return ONLY the question text, nothing else. Keep it under 2 sentences.`;

  return await getChatText(prompt);
};

// 🔥 EVALUATE ANSWER (WITH SEMI-CACHING - cache per question+role)
const evaluateAnswer = async (role, question, answer) => {
  // Don't cache exact answer evaluations (too unique), but could cache question templates
  const prompt = `Expert AI evaluating a ${role} candidate.
Question: "${question}"
Answer: "${answer}"
Rate answer critically (0-100) based on accuracy, clarity, completeness.
Format: Object with "score" (number) and "feedback" (string detailing strengths, missing elements, actionable tip).`;

  try {
    return await getChatJson(prompt);
  } catch (e) {
    console.error("AI Parse error Evaluate:", e);
    return { score: 50, feedback: "Unable to evaluate answer due to processing error." };
  }
};

// 🔥 EVALUATE CODE (WITH CACHING for problem+language combination)
const evaluateCode = async (problemTitle, description, input, output, language, code) => {
  // Create cache key based on problem hash + code length (approximation)
  const codeHash = crypto.createHash('md5').update(code.substring(0, 200)).digest('hex');
  const params = { 
    problem: problemTitle, 
    language, 
    codeHash,
    hasCode: code.length > 50 ? 'full' : 'empty'
  };
  
  return await cachedAICall(
    'code',
    params,
    async () => {
      const prompt = `Expert AI grading a candidate's code submission.
Problem: "${problemTitle}"
Description: "${description}"
Expected Input: "${input}"
Expected Output: "${output}"
Language: ${language}

Submitted Code:
${code || "/* No code submitted */"}

Rate the submitted code (0-100). 100 means it fully solves the problem, has proper logic, and handles expected inputs. A score of 0 means the code is empty, only contains standard boilerplate, or is completely irrelevant.
Format: Object with "score" (number) and "feedback" (string detailing what was correct or missing).`;

      return await getChatJson(prompt);
    },
    CACHE_TTL.EVALUATION
  ).catch(e => {
    console.error("AI Parse error Evaluate Code:", e);
    return { score: 0, feedback: "Error formatting evaluation. Assumed incomplete." };
  });
};

// 🔥 GENERATE CUSTOM QUESTIONS (WITH CACHING)
const generateCustomQuestions = async (topic, difficulty, count = 5, type = "multiple-choice") => {
  const params = { topic, difficulty, count, type };
  
  return await cachedAICall(
    'custom',
    params,
    async () => {
      let prompt = "";
      if (type === "multiple-choice") {
        prompt = `Generate exactly ${count} multiple choice questions for a ${difficulty} level on "${topic}".
Format: Array of objects with "text", "options" (array of 4 strings), and "answer".`;
      } else {
        prompt = `Generate exactly ${count} open-ended questions for a ${difficulty} level on "${topic}".
Format: Array of strings.`;
      }

      const parsed = await getChatJson(prompt);
      return Array.isArray(parsed) ? parsed.slice(0, count) : (parsed.questions || parsed).slice(0, count);
    },
    CACHE_TTL.QUESTIONS
  );
};

// 🔥 GENERATE PERFORMANCE EVALUATION (USER-SPECIFIC - NO CACHING)
const generatePerformanceEvaluation = async (role, mode, difficulty, scores, assessmentDetails = [], codingDetails = [], interviewEvaluations = []) => {
  // This is highly personalized per user, so cache key includes user ID from context
  // But since it's called from controller with user ID embedded in data, we can't easily cache
  // Instead, optimize by ensuring it's only called once per interview completion
  
  let contextSnippet = "\n--- CANDIDATE PERFORMANCE LOGS ---\n";
  if (assessmentDetails && assessmentDetails.length > 0) {
    contextSnippet += "\n[ASSESSMENT ROUND]\n";
    assessmentDetails.forEach((a, i) => {
      contextSnippet += `Q${i + 1}: ${a.question}\nCandidate Answer: ${a.userAnswer}\nCorrect Answer: ${a.expectedAnswer}\nScore: ${a.isCorrect ? 'Correct' : 'Incorrect'}\n\n`;
    });
  }
  if (codingDetails && codingDetails.length > 0) {
    contextSnippet += "\n[CODING ROUND]\n";
    codingDetails.forEach((c) => {
      contextSnippet += `Problem: ${c.problemTitle}\nLanguage: ${c.language}\nCode Submitted:\n${c.codeSubmitted}\nExecution Output: ${c.feedback}\n\n`;
    });
  }
  if (interviewEvaluations && interviewEvaluations.length > 0) {
    contextSnippet += "\n[INTERVIEW ROUND]\n";
    interviewEvaluations.forEach((evalItem, i) => {
      contextSnippet += `Q${i + 1}: ${evalItem.question}\nCandidate Answer: ${evalItem.answer}\nAI Score: ${evalItem.score}\nAI Feedback: ${evalItem.feedback}\n\n`;
    });
  }

  const prompt = `Elite career coach providing final performance review.
Role: ${role} | Difficulty: ${difficulty} | Mode: ${mode}
Scores: Overall: ${scores.overallScore}, Comm: ${scores.communicationScore}, Conf: ${scores.confidenceScore}, Prob Solving: ${scores.problemSolvingScore}, Tech: ${scores.technicalScore}, Assess: ${scores.assessmentScore}, Code: ${scores.codingScore}, Interview: ${scores.interviewScore}
${contextSnippet}
Format: Object with "feedback" (string, concise but impactful), "recommendations" (object keyed by mode "Assessment"/"Coding"/"Interview" containing array of {question, advice}), "strongTopics" (array of strings), "weakTopics" (array of strings).`;

  try {
    return await getChatJson(prompt);
  } catch (error) {
    console.error("AI Evaluation Generation Failed:", error);
    return {
      feedback: "API Error: " + error.message,
      recommendations: { "System": [{ "question": "API Error", "advice": "Please try again later." }] },
      strongTopics: ["Unknown"],
      weakTopics: ["Unknown"]
    };
  }
};

/**
 * Clear AI cache for specific user (useful when user updates profile, etc.)
 * @param {string} userId - MongoDB user ID
 */
const clearUserCache = async (userId) => {
  const pattern = `prepai:ai:*:${userId}*`;
  await deleteCacheByPattern(pattern);
};

/**
 * Get cache statistics for monitoring
 */
const getCacheStats = async () => {
  const { getCacheStats: getRedisStats } = require('./cache');
  return await getRedisStats();
};

module.exports = {
  generateChatResponse,
  generateAssessmentQuestions,
  generateCodingProblem,
  generateInterviewQuestions,
  generateNextQuestion,
  evaluateAnswer,
  generateCustomQuestions,
  generatePerformanceEvaluation,
  evaluateCode,
  clearUserCache,
  getCacheStats,
  CACHE_TTL,
};
