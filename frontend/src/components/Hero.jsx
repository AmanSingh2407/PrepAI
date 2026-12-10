import { useState } from "react";
import { ArrowRight, Code2, Cpu, Mic, Sparkles } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../utils/api";

const stagePreviews = [
  {
    id: "assessment",
    num: "01",
    label: "Assessment",
    title: "Adaptive Technical Screening",
    badge: "TIMED • 15 MCQs",
    accent: "bg-sky-500",
    snippet: "Q: Which data structure provides O(1) amortized lookup while preserving insertion order?",
    meta: "Auto-graded • Instant accuracy report",
  },
  {
    id: "coding",
    num: "02",
    label: "Coding",
    title: "Multi-Language Coding Sandbox",
    badge: "C / C++ / JAVA / PY",
    accent: "bg-blue-600",
    snippet: "function maxSubArray(nums) { /* AI grades logic, edge cases & complexity */ }",
    meta: "Monaco IDE • Automated evaluation",
  },
  {
    id: "voice",
    num: "03",
    label: "Interview",
    title: "Live AI Follow-Up Interview",
    badge: "VOICE + TEXT",
    accent: "bg-teal-500",
    snippet: "\"Walk me through a production bottleneck you diagnosed and how you verified the fix.\"",
    meta: "Communication & confidence scoring",
  },
];

const Hero = ({ type = "home" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStage, setActiveStage] = useState(0);

  const handleAction = (path) => {
    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location, from: path } });
    } else {
      navigate(path);
    }
  };

  const current = stagePreviews[activeStage];

  return (
    <section className="relative bg-white/65 backdrop-blur-2xl border border-white/85 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_14px_44px_rgba(14,74,122,0.09)] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* LEFT COPY */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 border border-white text-sky-700 text-xs font-semibold shadow-sm">
            <Sparkles size={13} className="text-sky-600" />
            <span>AI-Powered Interview Preparation</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-slate-900 leading-[1.14]">
            {type === "learning" ? (
              <>
                Keep your <span className="text-sky-600">interview clarity</span> growing every day.
              </>
            ) : (
              <>
                Practice interviews in a calm,{" "}
                <span className="text-sky-600">AI-guided</span> studio.
              </>
            )}
          </h1>

          <p className="text-slate-600 text-sm sm:text-base max-w-xl leading-relaxed">
            {type === "learning"
              ? "Review weak skill areas, track score trends, and launch targeted mock tests anytime."
              : "Simulate technical MCQs, multi-language coding rounds, and adaptive voice interviews with clear, actionable feedback."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => handleAction("/mock/performance")}
              className="btn-primary text-sm"
            >
              <span>{type === "learning" ? "Launch Mock Test" : "Start Mock Interview"}</span>
              <ArrowRight size={16} />
            </button>

            <button
              onClick={() => handleAction("/aichat")}
              className="btn-secondary text-sm"
            >
              <Sparkles size={15} className="text-sky-600" />
              <span>Ask AI Coach</span>
            </button>
          </div>
        </div>

        {/* RIGHT GLASS PIPELINE PREVIEW */}
        <div className="lg:col-span-5">
          <div className="bg-white/55 backdrop-blur-xl border border-white/85 rounded-2xl p-4 shadow-[0_8px_28px_rgba(14,74,122,0.06)] space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
              <span className="text-xs font-semibold text-slate-700">
                3-Stage Interview Flow
              </span>
              <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-white/85 border border-white text-sky-700 font-medium">
                {current.badge}
              </span>
            </div>

            {/* Stage Switcher */}
            <div className="grid grid-cols-3 gap-2">
              {stagePreviews.map((st, idx) => {
                const isActive = idx === activeStage;
                return (
                  <button
                    key={st.id}
                    onClick={() => setActiveStage(idx)}
                    className={`py-2 px-2.5 rounded-xl border text-left transition ${
                      isActive
                        ? "bg-sky-600 text-white border-sky-500 shadow-md shadow-sky-600/20"
                        : "bg-white/75 text-slate-600 border-white hover:bg-white"
                    }`}
                  >
                    <span className={`font-mono text-[10px] block ${isActive ? "text-sky-100" : "text-slate-400"}`}>
                      {st.num}
                    </span>
                    <span className="font-display text-xs font-semibold block mt-0.5">
                      {st.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Preview Box */}
            <div className="bg-white/80 backdrop-blur-md border border-white rounded-xl p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${current.accent}`} />
                <p className="font-display text-sm font-bold text-slate-900">
                  {current.title}
                </p>
              </div>

              <div className="bg-sky-50/60 border border-sky-100/80 rounded-lg p-3 font-mono text-xs text-slate-700 leading-relaxed">
                {current.snippet}
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                  {activeStage === 0 && <Cpu size={13} className="text-sky-600" />}
                  {activeStage === 1 && <Code2 size={13} className="text-blue-600" />}
                  {activeStage === 2 && <Mic size={13} className="text-teal-600" />}
                  {current.meta}
                </span>
                <button
                  onClick={() => handleAction("/mock/role")}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-700 transition"
                >
                  Try →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
