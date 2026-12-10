import ProfileSidebar from "../components/ProfileSidebar";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useState, useEffect } from "react";
import { authFetch } from "../utils/api";

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const res = await authFetch('/api/v1/analytics');
        const data = await res.json();
        if (data.success) {
          setAnalyticsData(data.data);
        } else {
          console.error(data.error);
        }
      } catch (error) {
        console.error('Failed to fetch analytics data:', error);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (!analyticsData) {
    return <div>Loading...</div>; // Or a spinner component
  }

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

        {/* LEFT PANEL */}
        <div className="sticky top-0 self-start h-[calc(100vh-112px)] overflow-hidden">
          <ProfileSidebar />
        </div>

        {/* RIGHT PANEL */}
        <div className="lg:col-span-3 space-y-6">

          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-slate-900 text-2xl font-bold">
                Performance Analytics
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time breakdown of your interview readiness and skill growth
              </p>
            </div>
          </div>

          {/* TOP CARDS */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_10px_30px_rgba(14,74,122,0.06)] rounded-2xl p-5">
              <p className="font-mono text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Total Interviews</p>
              <h3 className="font-mono text-slate-900 text-3xl font-bold mt-2">{analyticsData.totalInterviews}</h3>
              <p className="text-xs text-slate-500 mt-1.5">
                Last interview: {analyticsData.lastInterviewDate}
              </p>
            </div>

            <div className="bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_10px_30px_rgba(14,74,122,0.06)] rounded-2xl p-5">
              <p className="font-mono text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Average Score</p>
              <h3 className="font-mono text-slate-900 text-3xl font-bold mt-2">{analyticsData.averageScore} <span className="text-base font-medium text-slate-400">/ 100</span></h3>
              <p className="text-emerald-600 text-xs font-semibold mt-1.5">
                ↑ {analyticsData.scoreImprovement}% from last month
              </p>
            </div>

            <div className="bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_10px_30px_rgba(14,74,122,0.06)] rounded-2xl p-5">
              <p className="font-mono text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Strongest Area</p>
              <h3 className="font-display text-slate-900 text-lg font-bold mt-2">
                {analyticsData.strongestSkill}
              </h3>
            </div>
          </div>

          {/* SOFT SKILLS */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-slate-900 font-semibold mb-6">
              Soft Skill Analytics
            </h3>

            <div className="grid md:grid-cols-3 gap-6">
              {analyticsData.softSkills.map((item, i) => (
                <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                  <p className="text-slate-600 text-sm mb-2">{item.title}</p>
                  <h3 className="text-slate-900 text-2xl font-bold mb-3">
                    {item.value}%
                  </h3>

                  <div className="h-2 bg-slate-200 rounded mb-4">
                    <div
                      className="h-2 bg-emerald-500 rounded"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>

                  <div className="space-y-2 text-xs text-slate-600">
                    {item.details.map((d, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{d}</span>
                        <span>80%</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 text-xs text-emerald-600 font-medium">
                    ✔ {item.suggestion}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* MIDDLE GRID */}
          <div className="grid lg:grid-cols-2 gap-6">

            {/* TECHNICAL */}
            <div className="card-dark p-6 border border-slate-200 rounded-xl">
              <h3 className="text-slate-900 font-semibold mb-4">Technical Skills Performance</h3>
              {analyticsData.technicalSkills.map((s, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between text-sm text-slate-700">
                    <span>{s.name}</span>
                    <span>{s.score}%</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded">
                    <div className="h-2 bg-emerald-500 rounded" style={{width: `${s.score}%`}} />
                  </div>
                </div>
              ))}
            </div>

            {/* DOMAIN */}
            <div className="card-dark p-6 border border-slate-200 rounded-xl">
              <h3 className="text-slate-900 font-semibold mb-4">Domain-Based Performance</h3>
              {analyticsData.domainPerformance.map((s, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between text-sm text-slate-700">
                    <span>{s.name}</span>
                    <span>{s.score}%</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded">
                    <div className="h-2 bg-emerald-500 rounded" style={{width: `${s.score}%`}} />
                  </div>
                </div>
              ))}
            </div>

            {/* HISTORY */}
            <div className="card-dark p-6 border border-slate-200 rounded-xl flex flex-col justify-between h-full lg:col-span-2">
              <h3 className="text-slate-900 font-semibold mb-4 flex items-center gap-2">
                📄 Interview History
              </h3>

              <div className="text-sm text-slate-700">
                <div className="grid grid-cols-5 border-b border-slate-200 pb-2 mb-2 text-slate-500 font-medium">
                  <span>Date</span>
                  <span>Role</span>
                  <span>Score</span>
                  <span>Level</span>
                  <span>Feedback</span>
                </div>

                {analyticsData.interviewHistory.map((item, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-5 items-center py-2 border-b border-slate-100"
                  >
                    <span>{item.date}</span>
                    <span>{item.role}</span>
                    <span>{item.score}</span>
                    <span>{item.level}</span>
                    <span className="text-emerald-600">✔</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* GRAPH */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6">
            <h3 className="text-slate-900 font-semibold mb-4">Monthly Score Trend</h3>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={analyticsData.monthlyScoreTrend}
                >
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", color: "#0f172a" }} />
                  <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 🔥 BOTTOM FIXED */}
          <div className="grid lg:grid-cols-3 gap-6">

            {/* LEFT */}
            <div className="lg:col-span-2 bg-white border border-slate-200 shadow-sm rounded-xl p-6 h-62 overflow-y-auto">
              {analyticsData.monthlyPerformance.map((item, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between text-sm text-slate-700">
                    <span>{item.month}</span>
                    <span>{item.score}%</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded">
                    <div
                      className="h-2 bg-emerald-500 rounded"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT */}
            <div className="space-y-2">

              <div className="bg-white/75 backdrop-blur-xl border border-white/90 shadow-sm rounded-2xl p-5 flex justify-between items-center gap-4">
                <div>
                  <h3 className="font-display text-slate-900 font-bold mb-1.5">
                    Your AI Readiness
                  </h3>

                  <p className="text-slate-600 text-xs mb-3 max-w-xs leading-relaxed">
                    Track your progress with real-time confidence score and performance tracking
                  </p>

                  <button className="btn-primary text-xs px-4 py-2">
                    View Detailed Report
                  </button>
                </div>

                <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-md font-mono font-bold text-sm">
                  AI
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-xl border border-white/90 shadow-sm rounded-xl p-6">
                <h3 className="text-slate-900 font-semibold mb-2">AI Feedback</h3>
                <p className="text-slate-600 text-sm">
                  {analyticsData.aiFeedback}
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default Analytics;