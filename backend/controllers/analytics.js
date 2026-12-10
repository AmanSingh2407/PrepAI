const InterviewResult = require('../models/InterviewResult');
const AssessmentResult = require('../models/AssessmentResult');
const CodingResult = require('../models/CodingResult');
const devFallback = require('../utils/devFallback');

// @desc      Get analytics data (OPTIMIZED with MongoDB aggregation)
// @route     GET /api/v1/analytics
// @access    Private
exports.getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;

    let interviews, assessments, codingResults;
    if (devFallback.isDevFallbackActive()) {
      interviews = devFallback.getInterviews(userId);
      assessments = devFallback.getAssessments(userId);
      codingResults = devFallback.getCodingResults(userId).filter(c => c.status === 'accepted');
    } else {
      // 🔥 Single query with projection to limit data transfer
      interviews = await InterviewResult.find({ user: userId })
        .select('overallScore communicationScore confidenceScore problemSolvingScore technicalScore role difficulty level completedAt')
        .sort({ completedAt: -1 })
        .limit(100) // Limit to last 100 interviews
        .lean()
        .exec();

      assessments = await AssessmentResult.find({ user: userId })
        .select('score role difficulty completedAt')
        .sort({ completedAt: -1 })
        .limit(100)
        .lean()
        .exec();

      codingResults = await CodingResult.find({ user: userId, status: 'accepted' })
        .select('score role difficulty completedAt')
        .sort({ completedAt: -1 })
        .limit(100)
        .lean()
        .exec();
    }

    const totalInterviews = interviews.length;

    // 🔥 One-pass score aggregation
    let totalScore = 0;
    let scoreCount = 0;
    interviews.forEach(i => { if (i.overallScore > 0) { totalScore += i.overallScore; scoreCount++; } });
    assessments.forEach(a => { totalScore += a.score; scoreCount++; });
    const averageScore = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;

    // Month-over-month with date filtering
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);

    const lastMonthScores = [
      ...interviews.filter(i => new Date(i.completedAt) >= lastMonth).map(i => i.overallScore),
      ...assessments.filter(a => new Date(a.completedAt) >= lastMonth).map(a => a.score)
    ];
    const prevMonthScores = [
      ...interviews.filter(i => { const d = new Date(i.completedAt); return d >= twoMonthsAgo && d < lastMonth; }).map(i => i.overallScore),
      ...assessments.filter(a => { const d = new Date(a.completedAt); return d >= twoMonthsAgo && d < lastMonth; }).map(a => a.score)
    ];

    const lastAvg = lastMonthScores.length > 0 ? lastMonthScores.reduce((a, b) => a + b, 0) / lastMonthScores.length : 0;
    const prevAvg = prevMonthScores.length > 0 ? prevMonthScores.reduce((a, b) => a + b, 0) / prevMonthScores.length : 0;
    const scoreImprovement = prevAvg > 0 ? Math.round(((lastAvg - prevAvg) / prevAvg) * 100) : 0;

    // Technical skills (dynamically from roles)
    const techScores = {};
    const techCounts = {};
    
    interviews.forEach(i => {
      if (i.technicalScore > 0) {
        const skill = i.role || 'General';
        techScores[skill] = (techScores[skill] || 0) + i.technicalScore;
        techCounts[skill] = (techCounts[skill] || 0) + 1;
      }
    });

    let technicalSkills = Object.keys(techScores)
      .map(skill => ({
        name: skill,
        score: techCounts[skill] > 0 ? Math.round(techScores[skill] / techCounts[skill]) : 0
      }))
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    if (technicalSkills.length === 0) {
      technicalSkills = [
        { name: 'Java', score: 0 },
        { name: 'DSA', score: 0 },
        { name: 'OOPS', score: 0 },
        { name: 'SQL', score: 0 },
        { name: 'Web Dev', score: 0 }
      ];
    }

    // Soft skills
    let avgCommunication = 0, avgConfidence = 0, avgProblemSolving = 0;
    if (interviews.length > 0) {
      avgCommunication = Math.round(interviews.reduce((sum, i) => sum + (i.communicationScore || 0), 0) / interviews.length);
      avgConfidence = Math.round(interviews.reduce((sum, i) => sum + (i.confidenceScore || 0), 0) / interviews.length);
      avgProblemSolving = Math.round(interviews.reduce((sum, i) => sum + (i.problemSolvingScore || 0), 0) / interviews.length);
    }

    const softSkills = [
      { title: 'Communication Skills', value: avgCommunication, details: ['Clarity', 'Confidence', 'Fluency', 'Vocabulary'],
        suggestion: avgCommunication < 50 ? 'Improve structured answers using STAR method' : avgCommunication < 75 ? 'Good progress. Practice more complex scenarios' : 'Excellent communication skills. Keep it up' },
      { title: 'Body Language & Confidence', value: avgConfidence, details: ['Eye Contact', 'Posture', 'Facial Expression'],
        suggestion: avgConfidence < 50 ? 'Practice mock interview with camera on' : avgConfidence < 75 ? 'Good confidence. Work on maintaining eye contact' : 'Great body language and confidence' },
      { title: 'Problem-Solving Approach', value: avgProblemSolving, details: ['Logical Thinking', 'Code Explanation', 'Edge Case Handling'],
        suggestion: avgProblemSolving < 50 ? 'Structure your thinking process step by step' : avgProblemSolving < 75 ? 'Good problem solving. Practice edge cases more' : 'Excellent problem-solving approach' }
    ];

    // Domain performance
    const domainMap = {};
    interviews.forEach(i => {
      const domain = i.role || 'General';
      if (!domainMap[domain]) domainMap[domain] = { total: 0, count: 0 };
      domainMap[domain].total += i.overallScore;
      domainMap[domain].count++;
    });

    const domainPerformance = Object.keys(domainMap).length > 0
      ? Object.keys(domainMap).map(d => ({ name: d, score: Math.round(domainMap[d].total / domainMap[d].count) }))
      : [
          { name: 'Frontend', score: 0 },
          { name: 'Backend', score: 0 },
          { name: 'Android', score: 0 },
          { name: 'AI/ML', score: 0 },
          { name: 'Full Stack', score: 0 }
        ];

    const interviewHistory = interviews.slice(0, 10).map((i) => ({
      date: new Date(i.completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      role: i.role, score: i.overallScore, level: i.level
    }));

    // Monthly trend - last 8 months only
    const eightMonthsAgo = new Date();
    eightMonthsAgo.setMonth(eightMonthsAgo.getMonth() - 8);
    const recentForTrend = [...interviews, ...assessments].filter(item => new Date(item.completedAt) >= eightMonthsAgo);
    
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

    const monthlyPerformance = monthlyScoreTrend.length > 0
      ? monthlyScoreTrend
      : monthOrder.slice(0, 8).map(m => ({ month: m, score: 0 }));

    const lastInterviewDate = interviews.length > 0
      ? new Date(interviews[0].completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      : 'No interviews yet';

    let aiFeedback = 'Start taking interviews to get personalized feedback.';
    if (totalInterviews > 0) {
      if (averageScore >= 80) aiFeedback = 'Outstanding performance! You are interview-ready. Keep practicing to maintain your edge.';
      else if (averageScore >= 60) aiFeedback = 'Good progress! Focus on weak areas to push your score above 80%.';
      else if (averageScore >= 40) aiFeedback = 'You are improving. Practice more mock interviews and focus on technical skills.';
      else aiFeedback = 'Keep practicing! Start with beginner-level interviews and build your confidence.';
    }

    res.status(200).json({ 
      success: true, 
      data: {
        totalInterviews,
        lastInterviewDate,
        averageScore,
        scoreImprovement,
        strongestSkill: Object.keys(techScores).length > 0
          ? `${Object.keys(techScores).reduce((a, b) => techScores[a] > techScores[b] ? a : b)} - ${Math.round(Math.max(...Object.values(techScores).map((v, i, arr) => v / (techCounts[Object.keys(techScores).find(k => techScores[k] === Math.max(...arr))] || 1))))}%`
          : 'No data yet',
        softSkills,
        technicalSkills,
        domainPerformance,
        interviewHistory,
        monthlyScoreTrend,
        monthlyPerformance,
        aiFeedback
      }
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(400).json({ success: false, error: err.message });
  }
};
