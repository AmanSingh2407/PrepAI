import { ArrowLeft, Briefcase, FileText, User, Building2, ArrowRight, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PerformancePage = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: "Role-Based Preparation",
      desc: "Questions calibrated to your exact engineering or domain role",
      icon: Briefcase,
      gradient: "from-sky-500 to-blue-600",
      path: "/mock/role",
    },
    {
      title: "Report-Based Preparation",
      desc: "Upload a previous report to target weak areas directly",
      icon: FileText,
      gradient: "from-indigo-500 to-violet-600",
      path: "/mock/report",
    },
    {
      title: "Resume-Based Preparation",
      desc: "AI grills you on projects and skills from your resume",
      icon: User,
      gradient: "from-cyan-500 to-sky-600",
      path: "/mock/resume",
    },
    {
      title: "Company-Specific Mock",
      desc: "Simulate Google, Amazon, Microsoft, or TCS interview bars",
      icon: Building2,
      gradient: "from-emerald-500 to-teal-600",
      path: "/mock/company",
    },
  ];

  const sampleBreakdown = [
    ["Technical Knowledge", "8.2 / 10"],
    ["Communication", "7.5 / 10"],
    ["Problem Solving", "8.7 / 10"],
    ["Confidence Level", "6.7 / 10"],
    ["Logical Thinking", "8.5 / 10"],
    ["Time Management", "8.0 / 10"],
  ];

  return (
    <div className="w-full space-y-6 text-slate-900">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/mock")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Select Simulation Mode
        </span>
      </div>

      {/* MAIN GRID */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT - MODES */}
        <div className="lg:col-span-6 bg-white/65 backdrop-blur-2xl rounded-3xl p-6 border border-white/85 shadow-[0_10px_36px_rgba(14,74,122,0.08)] flex flex-col">
          <h2 className="font-display text-xl font-bold mb-1 text-slate-900">
            Personalization Modes
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Choose how you want the AI to tailor your interview session.
          </p>

          <div className="flex flex-col gap-3 flex-1">
            {features.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  onClick={() => navigate(item.path)}
                  className="group flex items-center gap-4 bg-white/75 hover:bg-white border border-white hover:border-sky-200 rounded-2xl px-4 py-3.5 shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer"
                >
                  <div className={`w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white shrink-0 shadow-sm`}>
                    <Icon size={19} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-display text-sm font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.desc}
                    </p>
                  </div>

                  <ArrowRight size={16} className="text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition" />
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT - PREVIEW */}
        <div className="lg:col-span-6 bg-white/65 backdrop-blur-2xl rounded-3xl p-6 border border-white/85 shadow-[0_10px_36px_rgba(14,74,122,0.08)] flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Post-Test Report Preview
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white text-sky-700 border border-sky-100">
                Sample Output
              </span>
            </div>

            <div className="bg-white/75 border border-white rounded-2xl p-4 shadow-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Score Breakdown
              </h3>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                {sampleBreakdown.map(([label, score], i) => (
                  <div key={i} className="flex justify-between items-center py-1 border-b border-slate-200/60 last:border-0">
                    <span className="text-slate-600 flex items-center gap-1.5 text-xs">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      {label}
                    </span>
                    <span className="font-mono text-slate-900 font-semibold text-xs">{score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-sky-50/80 border border-sky-100 rounded-2xl p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-800 mb-2">
              Sample AI Suggestions
            </h3>
            <ul className="text-xs text-slate-700 list-disc ml-4 space-y-1.5">
              <li>Improve explanation clarity on system trade-offs</li>
              <li>Practice medium-level graph & DP coding problems</li>
              <li>Structure behavioral responses with the STAR method</li>
            </ul>
          </div>
        </div>
      </div>

      {/* BOTTOM HIGHLIGHTS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-medium text-slate-700 text-center">
        {[
          "Adaptive Questioning",
          "Company-Level Bar",
          "Analytics Dashboard",
          "24/7 Practice Access",
          "Resume-Aware Prompts",
          "Exportable Reports",
        ].map((item) => (
          <div key={item} className="bg-white/70 backdrop-blur-md border border-white rounded-xl py-2.5 px-3 shadow-sm">
            ✓ {item}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PerformancePage;
