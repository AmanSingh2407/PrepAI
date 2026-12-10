const InterviewResult = require('../models/InterviewResult');
const AssessmentResult = require('../models/AssessmentResult');
const CodingResult = require('../models/CodingResult');
const devFallback = require('../utils/devFallback');

// @desc      Get learning dashboard data (OPTIMIZED for 1000+ users)
// @route     GET /api/v1/learning
// @access    Private
exports.getLearningData = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 🔥 Parallel queries using indexed fields
    const [interviews, assessments, codingResults] = devFallback.isDevFallbackActive()
      ? [
          devFallback.getInterviews(userId),
          devFallback.getAssessments(userId),
          devFallback.getCodingResults(userId),
        ]
      : await Promise.all([
          InterviewResult.find({ user: userId }).sort({ completedAt: -1 }).limit(50).lean(),
          AssessmentResult.find({ user: userId }).sort({ completedAt: -1 }).limit(50).lean(),
          CodingResult.find({ user: userId }).sort({ completedAt: -1 }).limit(50).lean(),
        ]);

    const totalSessions = interviews.length + assessments.length + codingResults.length;

    // 🔥 Single-pass score aggregation (CPU efficient)
    let totalScore = 0;
    let scoreCount = 0;
    
    interviews.forEach(i => {
      if (i.overallScore > 0) { totalScore += i.overallScore; scoreCount++; }
    });
    assessments.forEach(a => {
      if (a.score > 0) { totalScore += a.score; scoreCount++; }
    });
    codingResults.forEach(c => {
      if (c.status === 'accepted' && c.score > 0) { totalScore += c.score; scoreCount++; }
    });
    
    const averageScore = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;
    const totalHours = Math.round(totalSessions * 15 / 60);
    const studyTimePercent = totalSessions > 0 ? Math.min(95, 50 + totalSessions * 5) : 0;

    // 🔥 Role-based skill aggregation (single object, O(1) lookup)
    const subjectStats = {}; // { role: { total, count } }
    
    interviews.forEach(i => {
      if (i.technicalScore > 0) {
        const role = i.role || 'General';
        if (!subjectStats[role]) subjectStats[role] = { total: 0, count: 0 };
        subjectStats[role].total += i.technicalScore;
        subjectStats[role].count++;
      }
    });
    
    assessments.forEach(a => {
      if (a.score > 0) {
        const role = a.role || 'General';
        if (!subjectStats[role]) subjectStats[role] = { total: 0, count: 0 };
        subjectStats[role].total += a.score;
        subjectStats[role].count++;
      }
    });

    const subjectColors = [
      { color: "bg-yellow-100", text: "text-red-500" },
      { color: "bg-yellow-300", text: "text-black" },
      { color: "bg-green-200", text: "text-blue-700" },
      { color: "bg-purple-200", text: "text-purple-700" },
      { color: "bg-blue-200", text: "text-blue-700" },
      { color: "bg-cyan-200", text: "text-cyan-700" },
      { color: "bg-green-300", text: "text-green-900" },
      { color: "bg-pink-200", text: "text-pink-700" },
    ];

    const subjectKeys = Object.keys(subjectStats);
    const learningSubjects = subjectKeys.length > 0
      ? subjectKeys.map((name, i) => {
          const avg = Math.round(subjectStats[name].total / subjectStats[name].count);
          const colors = subjectColors[i % subjectColors.length];
          return { name, desc: name + " Practice", color: colors.color, text: colors.text, progress: avg + "%" };
        })
      : [
          { name: "Java", desc: "Java DSA Question", color: "bg-yellow-100", text: "text-red-500", progress: "0%" },
          { name: "Python", desc: "Python DSA", color: "bg-purple-200", text: "text-purple-700", progress: "0%" },
          { name: "C++", desc: "STL Practice", color: "bg-blue-200", text: "text-blue-700", progress: "0%" },
          { name: "React", desc: "Frontend Practice", color: "bg-cyan-200", text: "text-cyan-700", progress: "0%" },
        ];

    // Last test
    const lastTest = assessments.length > 0 ? {
      subject: assessments[0].role || "General",
      score: assessments[0].score,
      correct: assessments[0].correctAnswers,
      total: assessments[0].totalQuestions,
      date: new Date(assessments[0].completedAt).toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric"
      }),
      accuracy: assessments[0].totalQuestions > 0
        ? Math.round((assessments[0].correctAnswers / assessments[0].totalQuestions) * 100)
        : 0
    } : null;

    // Performance chart - use .slice() after reverse for efficiency
    const allScoresForChart = [
      ...interviews.map(i => i.overallScore).filter(s => s > 0),
      ...assessments.map(a => a.score).filter(s => s > 0),
      ...codingResults.filter(c => c.status === 'accepted').map(c => c.score).filter(s => s > 0)
    ];
    allScoresForChart.reverse();
    const recentScores = allScoresForChart.slice(0, 5);
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const performanceChart = recentScores.map((score, i) => ({
      day: days[i % days.length],
      score
    }));

    // Weak topics - single-pass accumulation
    const skillStats = {
      communication: { total: 0, count: 0 },
      confidence: { total: 0, count: 0 },
      problemSolving: { total: 0, count: 0 },
      technical: { total: 0, count: 0 }
    };
    
    interviews.forEach(i => {
      if (i.communicationScore > 0) { skillStats.communication.total += i.communicationScore; skillStats.communication.count++; }
      if (i.confidenceScore > 0) { skillStats.confidence.total += i.confidenceScore; skillStats.confidence.count++; }
      if (i.problemSolvingScore > 0) { skillStats.problemSolving.total += i.problemSolvingScore; skillStats.problemSolving.count++; }
      if (i.technicalScore > 0) { skillStats.technical.total += i.technicalScore; skillStats.technical.count++; }
    });

    const weakTopics = Object.keys(skillStats)
      .filter(key => skillStats[key].count > 0)
      .map(key => {
        const avg = Math.round(skillStats[key].total / skillStats[key].count);
        const label = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1");
        return { name: label, score: avg };
      })
      .sort((a, b) => a.score - b.score);

    const aiSuggestions = weakTopics.length > 0
      ? weakTopics.filter(t => t.score < 60).map(t => "Improve " + t.name.toLowerCase() + " skills")
      : ["Keep practicing consistently", "Try harder difficulty levels", "Focus on time management"];

    // Recent history (limit to 5)
    const recentInterviews = interviews.slice(0, 5);
    const interviewHistory = recentInterviews.map((i) => ({
      date: new Date(i.completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      role: i.role, score: i.overallScore, level: i.level
    }));

    // Monthly trend - last 8 months only
    const eightMonthsAgo = new Date();
    eightMonthsAgo.setMonth(eightMonthsAgo.getMonth() - 8);
    const recentForTrend = [...interviews, ...assessments].filter(
      item => new Date(item.completedAt) >= eightMonthsAgo
    );
    
    const monthlyScores = {};
    recentForTrend.forEach(item => {
      const monthKey = new Date(item.completedAt).toLocaleString('en-US', { month: 'short' });
      const score = item.overallScore || item.score;
      if (!monthlyScores[monthKey]) monthlyScores[monthKey] = { total: 0, count: 0 };
      monthlyScores[monthKey].total += score;
      monthlyScores[monthKey].count++;
    });
    
    const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyScoreTrend = monthOrder
      .filter(m => monthlyScores[m])
      .map(m => ({ month: m, score: Math.round(monthlyScores[m].total / monthlyScores[m].count) }));

    const lastInterviewDate = interviews.length > 0
      ? new Date(interviews[0].completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      : 'No interviews yet';

    let aiFeedback = 'Start taking interviews to get personalized feedback.';
    if (totalSessions > 0) {
      if (averageScore >= 80) aiFeedback = 'Outstanding performance! You are interview-ready.';
      else if (averageScore >= 60) aiFeedback = 'Good progress! Focus on weak areas to push above 80%.';
      else if (averageScore >= 40) aiFeedback = 'You are improving. Practice more mock interviews.';
      else aiFeedback = 'Keep practicing! Start with beginner-level interviews.';
    }

    res.status(200).json({
      success: true,
      data: {
        totalSessions,
        studyTimePercent,
        totalHours,
        averageScore,
        learningSubjects,
        lastTest,
        performanceChart: performanceChart.length > 0 ? performanceChart : days.slice(0, 5).map(d => ({ day: d, score: 0 })),
        weakTopics: weakTopics.length > 0 ? weakTopics : [
          { name: "Dynamic Programming", score: 0 },
          { name: "Recursion", score: 0 },
          { name: "Graph", score: 0 }
        ],
        aiSuggestions,
        interviewHistory,
        monthlyScoreTrend,
        lastInterviewDate,
        aiFeedback
      }
    });
  } catch (err) {
    console.error('Learning data error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
};
