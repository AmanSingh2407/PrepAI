import { ArrowLeft, ArrowRight, Sliders, Cpu, Award, CheckCircle2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../utils/api";

const MockInterview = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleAction = (path) => {
    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location, from: path } });
    } else {
      navigate(path);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* HERO SECTION */}
      <div className="bg-white/65 backdrop-blur-2xl border border-white/85 rounded-3xl p-7 lg:p-10 shadow-[0_14px_44px_rgba(14,74,122,0.09)] relative overflow-hidden">
        <button
          onClick={() => navigate("/ai")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-5 transition"
        >
          <ArrowLeft size={15} />
          <span>Back to AI Lab</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              Personalized AI Mock Preparation,{" "}
              <span className="text-sky-600">calibrated</span> to your target role.
            </h1>

            <p className="text-slate-600 text-sm sm:text-base max-w-xl leading-relaxed">
              Configure your role, company, or resume, complete realistic timed rounds, and receive detailed AI scoring across technical and communication dimensions.
            </p>

            <div className="pt-2">
              <button
                onClick={() => handleAction("/mock/performance")}
                className="btn-primary text-sm"
              >
                <span>Configure Session</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="bg-white/75 backdrop-blur-md border border-white rounded-2xl p-4 shadow-sm">
              <p className="font-mono text-2xl font-bold text-sky-600">03</p>
              <p className="font-display text-xs font-bold text-slate-900 mt-1">Integrated Rounds</p>
              <p className="text-[11px] text-slate-500 mt-0.5">MCQ, Coding & HR</p>
            </div>
            <div className="bg-white/75 backdrop-blur-md border border-white rounded-2xl p-4 shadow-sm">
              <p className="font-mono text-2xl font-bold text-blue-600">04</p>
              <p className="font-display text-xs font-bold text-slate-900 mt-1">Code Languages</p>
              <p className="text-[11px] text-slate-500 mt-0.5">C, C++, Java, Python</p>
            </div>
            <div className="col-span-2 bg-gradient-to-r from-sky-600 to-blue-600 text-white rounded-2xl p-4 flex items-center justify-between shadow-md shadow-sky-600/20">
              <div>
                <p className="font-display text-sm font-bold">Instant HTML Report Export</p>
                <p className="text-xs text-sky-100">Full Q&A transcript + topic analysis</p>
              </div>
              <CheckCircle2 size={20} className="text-white shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="bg-white/55 backdrop-blur-xl border border-white/80 rounded-3xl p-7 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-lg font-bold text-slate-900">How It Works</h2>
          <span className="text-xs font-medium text-slate-500">3 simple steps</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* STEP 1 */}
          <div className="bg-white/70 border border-white rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-sky-600 text-white font-mono flex items-center justify-center text-xs font-bold">
                01
              </div>
              <h3 className="font-display text-slate-900 font-bold text-base flex items-center gap-2">
                <Sliders size={15} className="text-sky-600" />
                Choose Your Profile
              </h3>
            </div>

            <div className="space-y-2">
              {[
                "Frontend Developer",
                "1–3 Years Experience",
                "Level — Advanced",
                "Mode — Full Simulation",
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => handleAction("/mock/role")}
                  className="bg-white/85 border border-white text-slate-700 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer hover:bg-white hover:text-sky-700 shadow-sm transition"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* STEP 2 */}
          <div className="bg-white/70 border border-white rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-mono flex items-center justify-center text-xs font-bold">
                02
              </div>
              <h3 className="font-display text-slate-900 font-bold text-base flex items-center gap-2">
                <Cpu size={15} className="text-blue-600" />
                AI Generates Questions
              </h3>
            </div>
            <div className="bg-white/85 border border-white rounded-xl p-4 text-slate-600 text-sm leading-relaxed shadow-sm">
              Questions adapt dynamically to your chosen role, target company, uploaded resume, and difficulty tier—with live follow-up probing during the interview round.
            </div>
          </div>

          {/* STEP 3 */}
          <div className="bg-white/70 border border-white rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-teal-600 text-white font-mono flex items-center justify-center text-xs font-bold">
                03
              </div>
              <h3 className="font-display text-slate-900 font-bold text-base flex items-center gap-2">
                <Award size={15} className="text-teal-600" />
                Real-Time AI Feedback
              </h3>
            </div>

            <div className="space-y-2 text-xs font-medium text-slate-700">
              <div className="bg-white/85 border border-white p-3 rounded-xl flex items-center gap-2 shadow-sm">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                Communication & clarity score
              </div>
              <div className="bg-white/85 border border-white p-3 rounded-xl flex items-center gap-2 shadow-sm">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                Technical depth & code evaluation
              </div>
              <div className="bg-white/85 border border-white p-3 rounded-xl flex items-center gap-2 shadow-sm">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                Topic-level strengths & weak areas
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockInterview;
