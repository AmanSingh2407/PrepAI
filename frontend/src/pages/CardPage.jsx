import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getRoleMeta } from "../utils/roleMeta";

const CardPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const role = location.state?.role || "Software Developer";
  const roleMeta = getRoleMeta(role);
  const RoleIcon = roleMeta.icon;

  // ✅ STATE
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [mode, setMode] = useState("All"); // 🔥 default All
  const [codingTime, setCodingTime] = useState("15");
  const [duration, setDuration] = useState("15");

  const [customCoding, setCustomCoding] = useState("");
  const [customDuration, setCustomDuration] = useState("");

  // ✅ BOX OPTION
  const BoxOption = ({ label, value, selected, onClick }) => (
    <div
      onClick={() => onClick(value)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm cursor-pointer transition w-full justify-center
      ${
        selected === value
          ? "bg-gradient-to-r from-sky-600 to-blue-600 border-sky-500 text-white font-semibold shadow-sm"
          : "bg-white/75 border-white text-slate-600 hover:bg-white hover:border-sky-200 hover:text-slate-900"
      }`}
    >
      {label}
    </div>
  );

  // ✅ NEXT BUTTON
  const handleNext = () => {
    const finalCoding =
      codingTime === "Custom" ? customCoding || "15" : codingTime;

    const finalDuration =
      duration === "Custom" ? customDuration || "15" : duration;

    const config = {
      role,
      difficulty,
      mode,
      codingTime: finalCoding,
      duration: finalDuration,
      fileName: "N/A",
    };

    navigate("/mock/instructions", {
      state: {
        config,
        type: "role",
        from: "/mock/card",
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto w-full bg-white/70 backdrop-blur-2xl rounded-3xl border border-white/85 shadow-[0_12px_38px_rgba(14,74,122,0.08)] text-slate-900 px-8 py-6">

      {/* 🔙 BACK ARROW */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/80">
        <button
          onClick={() => navigate("/")}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 transition cursor-pointer"
          style={{ background: "transparent", border: "none" }}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-display text-xl font-bold text-slate-900">{role}</h1>
      </div>

      {/* TOP */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-7 bg-white/65 border border-white/90 rounded-2xl p-5 shadow-sm">

        {/* LEFT ICON BADGE */}
        <div className={`w-20 h-20 shrink-0 rounded-2xl bg-gradient-to-br ${roleMeta.gradient} text-white flex items-center justify-center shadow-sm ring-4 ring-white`}>
          <RoleIcon size={34} strokeWidth={1.9} />
        </div>

        {/* DESCRIPTION */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <p className="font-display text-sm font-bold text-slate-900">{role} Track</p>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/85 border border-slate-200 text-slate-600">
              {roleMeta.skills}
            </span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            You will be evaluated on core algorithms, OOP principles, API design, debugging, and clean coding practices tailored to {role}.
          </p>
        </div>

      </div>

      {/* OPTIONS */}
      <div className="space-y-5">

        {/* DIFFICULTY */}
        <div>
          <p className="text-sm mb-2">Difficulty Level</p>
          <div className="grid grid-cols-3 gap-3">
            <BoxOption label="Beginner" value="Beginner" selected={difficulty} onClick={setDifficulty} />
            <BoxOption label="Intermediate" value="Intermediate" selected={difficulty} onClick={setDifficulty} />
            <BoxOption label="Advanced" value="Advanced" selected={difficulty} onClick={setDifficulty} />
          </div>
        </div>

        {/* 🔥 MODE (UPDATED WITH ALL) */}
        <div>
          <p className="text-sm mb-2">Preparation Mode</p>
          <div className="grid grid-cols-4 gap-3">
            <BoxOption label="Assessment" value="Assessment" selected={mode} onClick={setMode} />
            <BoxOption label="Interview" value="Interview" selected={mode} onClick={setMode} />
            <BoxOption label="Technical Round" value="Technical Round" selected={mode} onClick={setMode} />
            <BoxOption label="All" value="All" selected={mode} onClick={setMode} />
          </div>
        </div>

        {/* CODING TIME */}
        <div>
          <p className="text-sm mb-2">Coding Time</p>

          <div className="grid grid-cols-4 gap-3">
            {["15", "30", "45", "Custom"].map((t) => {
              const isCustom = t === "Custom";

              return (
                <div key={t} className="flex flex-col">

                  <BoxOption
                    label={
                      isCustom && customCoding
                        ? `${customCoding} Minutes`
                        : isCustom
                        ? "Custom"
                        : `${t} Minutes`
                    }
                    value={t}
                    selected={codingTime}
                    onClick={setCodingTime}
                  />

                  {codingTime === "Custom" && isCustom && (
                    <input
                      type="number"
                      min="1"
                      placeholder="Enter minutes"
                      value={customCoding}
                      onChange={(e) => setCustomCoding(e.target.value)}
                      className="mt-2 px-3 py-2 text-sm rounded bg-white text-slate-900 border border-blue-500"
                    />
                  )}

                </div>
              );
            })}
          </div>
        </div>

        {/* DURATION */}
        <div>
          <p className="text-sm mb-2">Duration</p>

          <div className="grid grid-cols-4 gap-3">
            {["15", "30", "45", "Custom"].map((t) => {
              const isCustom = t === "Custom";

              return (
                <div key={t} className="flex flex-col">

                  <BoxOption
                    label={
                      isCustom && customDuration
                        ? `${customDuration} Minutes`
                        : isCustom
                        ? "Custom"
                        : `${t} Minutes`
                    }
                    value={t}
                    selected={duration}
                    onClick={setDuration}
                  />

                  {duration === "Custom" && isCustom && (
                    <input
                      type="number"
                      min="1"
                      placeholder="Enter minutes"
                      value={customDuration}
                      onChange={(e) => setCustomDuration(e.target.value)}
                      className="mt-2 px-3 py-2 text-sm rounded bg-white text-slate-900 border border-blue-500"
                    />
                  )}

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* NEXT BUTTON */}
      <div className="flex justify-end mt-8">
        <button
          onClick={handleNext}
          className="bg-blue-600 hover:bg-blue-700 text-white transition px-6 py-2 rounded text-sm font-medium"
        >
          Next →
        </button>
      </div>

    </div>
  );
};

export default CardPage;