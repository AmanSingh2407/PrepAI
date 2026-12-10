import { useState } from "react";
import { ArrowRight, Bot, Trophy, BarChart3, Sparkles, Search } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../utils/api";

const AISection = () => {
  const [input, setInput] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (path, state = {}) => {
    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location, from: path } });
    } else {
      navigate(path, state);
    }
  };

  const features = [
    {
      title: "AI Interview Coach",
      desc: "Conversational mentor for technical Q&A, behavioral STAR framing, and live feedback.",
      icon: Bot,
      gradient: "from-sky-500 to-blue-600",
      route: "/aichat",
    },
    {
      title: "Personalized Mock Suite",
      desc: "Full 3-round simulation customized by role, company, or uploaded resume.",
      icon: Trophy,
      gradient: "from-blue-600 to-indigo-600",
      route: "/mock",
    },
    {
      title: "Performance Analytics",
      desc: "Track confidence trends, weak skill areas, and score improvements over time.",
      icon: BarChart3,
      gradient: "from-teal-500 to-emerald-600",
      route: "/analytics",
    },
  ];

  const starters = [
    "Explain React reconciliation in 60 seconds",
    "Give me 3 System Design interview questions",
    "How to answer 'Tell me about yourself'?",
  ];

  const handleSearch = (msg = input) => {
    const cleaned = msg.trim();
    if (!cleaned) return;
    handleNavigate("/aichat", {
      state: { message: cleaned },
    });
    setInput("");
  };

  return (
    <div className="max-w-5xl mx-auto py-6 sm:py-10 space-y-8 animate-fadeIn">
      {/* GLASS HERO PROMPT */}
      <div className="bg-white/65 backdrop-blur-2xl border border-white/85 rounded-3xl p-7 sm:p-10 shadow-[0_14px_44px_rgba(14,74,122,0.09)] text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 border border-white text-sky-700 text-xs font-semibold shadow-sm">
          <Sparkles size={13} className="text-sky-600" />
          <span>PrepAI Studio</span>
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            What would you like to <span className="text-sky-600">practice</span> today?
          </h1>
          <p className="text-slate-600 text-sm max-w-xl mx-auto">
            Ask any engineering question, rehearse a behavioral story, or launch a full mock simulation.
          </p>
        </div>

        <div className="max-w-2xl mx-auto flex items-center bg-white/85 focus-within:bg-white px-4 py-2.5 rounded-2xl border border-white focus-within:border-sky-400 shadow-sm transition">
          <Search size={17} className="text-slate-400 shrink-0" />
          <input
            value={input}
            placeholder="Ask about DSA, system design, or behavioral rounds..."
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            className="bg-transparent px-3 w-full text-sm text-slate-900 placeholder-slate-400 outline-none"
          />
          <button
            onClick={() => handleSearch()}
            className="btn-primary px-4 py-2 rounded-xl text-xs shrink-0"
          >
            <span>Ask AI</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {starters.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSearch(prompt)}
              className="px-3.5 py-1.5 rounded-full bg-white/75 hover:bg-white text-slate-600 hover:text-sky-700 text-xs font-medium transition border border-white shadow-sm"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* GLASS MODULES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={i}
              onClick={() => handleNavigate(item.route)}
              className="group bg-white/65 hover:bg-white/95 backdrop-blur-xl border border-white/85 hover:border-sky-200 rounded-2xl p-6 cursor-pointer shadow-[0_8px_28px_rgba(14,74,122,0.07)] hover:shadow-[0_16px_36px_rgba(14,74,122,0.12)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between gap-5"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shadow-md ring-4 ring-white/80`}>
                <Icon size={21} />
              </div>

              <div>
                <h3 className="font-display text-slate-900 text-base font-bold mb-1.5 group-hover:text-sky-700 transition-colors">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-sky-600">
                <span>Open Module</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AISection;
