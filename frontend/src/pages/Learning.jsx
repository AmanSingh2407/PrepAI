import { ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { authFetch, isLoggedIn } from "../utils/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const Learning = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState("");

  const handleNavigate = (path) => {
    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location } });
    } else {
      navigate(path);
    }
  };
  const [learningData, setLearningData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch user name
        const userRes = await authFetch("/api/v1/auth/me");
        const userData = await userRes.json();
        if (userData.success) {
          setUserName(userData.data.name);
        }

        // Fetch learning data
        const learningRes = await authFetch("/api/v1/learning");
        const learningJson = await learningRes.json();
        if (learningJson.success) {
          setLearningData(learningJson.data);
        }
      } catch (error) {
        console.error("Failed to fetch learning data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-800">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const data = learningData || {
    totalSessions: 0,
    studyTimePercent: 0,
    totalHours: 0,
    averageScore: 0,
    learningSubjects: [],
    lastTest: null,
    performanceChart: [],
    weakTopics: [],
    aiSuggestions: []
  };

  return (
    <div className="space-y-6">

      {/* TOP CARD */}
      <div className="bg-white/70 backdrop-blur-2xl border border-white/90 shadow-[0_12px_36px_rgba(14,74,122,0.08)] rounded-3xl px-7 py-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full font-mono text-[11px] font-semibold bg-white/80 text-sky-700 border border-white shadow-sm">
            LEARNING_WORKSPACE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Welcome Back,{" "}
            <span className="text-sky-600">
              {userName || "User"}
            </span>
            !
          </h1>
          <p className="text-slate-600 text-sm">
            Track your study momentum, review weak topics, and launch your next practice session.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => handleNavigate("/mock/performance")}
              className="btn-primary text-sm px-5 py-2.5"
            >
              Start a Mock Test
            </button>
            <button
              onClick={() => navigate("/community")}
              className="btn-secondary text-sm px-4 py-2.5"
            >
              Community Hub
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
          <div className="bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl px-4 py-3 text-center shadow-sm">
            <p className="font-mono text-slate-900 text-xl font-bold">{data.totalSessions}</p>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">Sessions</p>
          </div>
          <div className="bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl px-4 py-3 text-center shadow-sm">
            <p className="font-mono text-sky-600 text-xl font-bold">{data.studyTimePercent}%</p>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">Progress</p>
          </div>
          <div className="bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl px-4 py-3 text-center shadow-sm">
            <p className="font-mono text-slate-900 text-xl font-bold">{data.totalHours}h</p>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">Study Time</p>
          </div>
          <div className="bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl px-4 py-3 text-center shadow-sm">
            <p className="font-mono text-emerald-600 text-xl font-bold">{data.averageScore}/100</p>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">Avg Score</p>
          </div>
        </div>
      </div>

      {/* MAIN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* LEFT - Learning Subjects */}
        <div className="lg:col-span-2 card-dark p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-slate-900 font-semibold">My Learning</h2>
            <ChevronRight className="text-slate-400 cursor-pointer" />
          </div>

          <div className="h-[260px] overflow-y-auto pr-2">
            {data.learningSubjects.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {data.learningSubjects.map((item, index) => {
                  const colors = [
                    { card: "bg-blue-50 border-blue-200", text: "text-blue-600", bar: "bg-blue-500" },
                    { card: "bg-purple-50 border-purple-200", text: "text-purple-600", bar: "bg-purple-500" },
                    { card: "bg-emerald-50 border-emerald-200", text: "text-emerald-600", bar: "bg-emerald-500" },
                    { card: "bg-orange-50 border-orange-200", text: "text-orange-600", bar: "bg-orange-500" },
                    { card: "bg-pink-50 border-pink-200", text: "text-pink-600", bar: "bg-pink-500" },
                    { card: "bg-cyan-50 border-cyan-200", text: "text-cyan-600", bar: "bg-cyan-500" }
                  ];
                  const c = colors[index % colors.length];

                  return (
                    <div key={index} className={`rounded-xl p-4 border ${c.card} hover:shadow-sm transition-all`}>
                      <p className={`font-bold text-lg ${c.text}`}>
                        {item.name}
                      </p>
                      <p className="text-xs mt-2 text-slate-600">
                        {item.desc}
                      </p>
                      <div className="mt-3 h-[4px] bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${c.bar} rounded-full`}
                          style={{ width: item.progress }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                No learning data yet. Start a mock interview to track progress.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT CALENDAR */}
        <div className="card-dark p-4 min-h-[300px]">
          <h3 className="text-slate-900 font-semibold text-sm mb-4">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </h3>

          <div className="h-[220px] overflow-y-auto space-y-4 text-xs">
            {[
              ["10:00", "Revise DSA Concepts"],
              ["13:00", "Solve Important Questions"],
              ["15:45", "Practice Mock Test"],
              ["18:00", "Learn System Design Basics"],
              ["20:00", "Review Interview Notes"],
              ["22:00", "Revision Session"],
            ].map(([time, text], i) => (
              <div key={i} className="flex gap-3 items-center">
                <span className="text-slate-500 w-12">{time}</span>
                <div className="bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg w-full">
                  {text}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* PERFORMANCE SECTION */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-6">

        {/* TOP - Last Test */}
        {data.lastTest ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex justify-between items-center">
            <div>
              <p className="text-emerald-600 font-medium">
                You completed the test on {data.lastTest.subject}.
              </p>
              <div className="flex gap-6 text-xs text-slate-500 mt-2">
                <span>Attempt Date: {data.lastTest.date}</span>
                <span>Questions: {data.lastTest.total}</span>
              </div>
              <div className="flex gap-6 text-sm mt-3 text-slate-700">
                <span>Score: {data.lastTest.score}</span>
                <span>Correct: {data.lastTest.correct}/{data.lastTest.total}</span>
                <span>Accuracy: {data.lastTest.accuracy}%</span>
              </div>
            </div>

            <div className="w-20 h-20 rounded-full border-4 border-emerald-500 flex flex-col items-center justify-center text-slate-900 bg-white">
              <span className="text-xl font-bold">{data.lastTest.score}</span>
              <span className="text-xs text-slate-500">Score</span>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center text-slate-500 text-sm">
            No tests completed yet. Start a mock interview to see your results here.
          </div>
        )}

        {/* GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">

          {/* Performance */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-slate-900 font-semibold text-sm mb-3">Overall Performance</h3>
            <div className="space-y-2 text-sm text-slate-600">
              <p>Total Sessions: {data.totalSessions}</p>
              <p>Average Score: {data.averageScore}</p>
              <p>Study Hours: {data.totalHours}h</p>
            </div>
            <button
              onClick={() => handleNavigate("/mock/performance")}
              className="mt-4 bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-white text-xs"
            >
              Practice Again
            </button>
          </div>

          {/* Chart */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-slate-900 font-semibold text-sm mb-3">Performance Overview</h3>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={data.performanceChart}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", color: "#0f172a" }} />
                <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* AI Coach */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-slate-900 font-semibold text-sm mb-3">AI Coach</h3>
            <ul className="text-slate-600 text-xs space-y-2">
              {data.aiSuggestions.map((suggestion, i) => (
                <li key={i}>• {suggestion}</li>
              ))}
            </ul>
            <button
              onClick={() => handleNavigate("/aichat")}
              className="mt-4 bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-white text-xs"
            >
              Ask AI
            </button>
          </div>

          {/* Weakest Topics */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-slate-900 font-semibold text-sm mb-3">Weakest Topics</h3>
            {data.weakTopics.map((item, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between text-slate-700 text-xs">
                  <span>{item.name}</span>
                  <span>{item.score}%</span>
                </div>
                <div className="h-2 bg-slate-200 rounded mt-1">
                  <div
                    className={"h-2 rounded " + (item.score < 40 ? "bg-red-500" : item.score < 60 ? "bg-amber-500" : "bg-emerald-500")}
                    style={{ width: item.score + "%" }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* BOTTOM */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h3 className="text-slate-900 font-semibold text-sm mb-3">Key Improvement Suggestions</h3>
          <ul className="text-slate-600 text-sm space-y-2">
            {data.weakTopics.length > 0 ? (
              data.weakTopics.filter((t) => t.score < 60).map((t, i) => (
                <li key={i}>• Focus on improving {t.name.toLowerCase()} (currently {t.score}%)</li>
              ))
            ) : (
              <>
                <li>• Complete mock interviews to get personalized suggestions</li>
                <li>• Practice daily to build consistency</li>
                <li>• Review fundamentals regularly</li>
              </>
            )}
          </ul>
        </div>

      </div>

    </div>
  );
};

export default Learning;
