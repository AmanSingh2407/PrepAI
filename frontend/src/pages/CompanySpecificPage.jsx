import { ArrowLeft, Search, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CompanyBasedPage = () => {
  const navigate = useNavigate();

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");

  const [difficulty, setDifficulty] = useState("Intermediate");
  const [mode, setMode] = useState("All");
  const [codingTime, setCodingTime] = useState("15");
  const [duration, setDuration] = useState("15");

  const [customCoding, setCustomCoding] = useState("");
  const [customDuration, setCustomDuration] = useState("");

  // ✅ FIXED OPTION BOX (NO OVERFLOW)
  const BoxOption = ({ label, value, selected, onClick }) => (
    <div
      onClick={() => onClick(value)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm cursor-pointer transition justify-center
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
    if (!company.trim()) {
      alert("Please enter a company");
      return;
    }
    if (!role.trim()) {
      alert("Please enter a role");
      return;
    }

    const finalCoding =
      codingTime === "Custom" ? customCoding || "15" : codingTime;

    const finalDuration =
      duration === "Custom" ? customDuration || "15" : duration;

    const config = {
      type: "company",
      company: company.trim(),
      role: role.trim(),
      difficulty,
      mode,
      codingTime: finalCoding,
      duration: finalDuration,
    };

    navigate("/mock/instructions", {
      state: {
        config,
        from: "/mock/company",
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto w-full bg-white/70 backdrop-blur-2xl rounded-3xl border border-white/85 shadow-[0_12px_38px_rgba(14,74,122,0.08)] text-slate-900 px-6 py-5 flex flex-col">

      {/* 🔙 HEADER */}
      <div className="flex items-center px-2 pb-4 border-b border-slate-200 relative">

        <button
          onClick={() => navigate("/mock/performance")}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="flex-1 text-center pr-8">
          <h1 className="font-display text-base font-bold text-slate-900">
            Company-Based Preparation Mode
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize your interview based on company and role
          </p>
        </div>

      </div>

      {/* CONTENT */}
      <div className="px-6 py-6 space-y-5">

        {/* COMPANY */}
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">Company Selection</p>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Enter company"
              className="w-full pl-9 pr-9 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500"
            />
            <X
              size={16}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              onClick={() => setCompany("")}
            />
          </div>

          <div className="mt-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-md px-3 py-2 text-sm">
            {company || "No company selected"}
          </div>
        </div>

        {/* ROLE */}
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">Role Selection</p>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Enter role"
              className="w-full pl-9 pr-9 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500"
            />
            <X
              size={16}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              onClick={() => setRole("")}
            />
          </div>

          <div className="mt-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-md px-3 py-2 text-sm">
            {role || "No role selected"}
          </div>
        </div>

        {/* DIFFICULTY */}
        <div>
          <p className="text-sm mb-2">Difficulty Level</p>
          <div className="grid grid-cols-3 gap-3">
            <BoxOption label="Beginner" value="Beginner" selected={difficulty} onClick={setDifficulty} />
            <BoxOption label="Intermediate" value="Intermediate" selected={difficulty} onClick={setDifficulty} />
            <BoxOption label="Advanced" value="Advanced" selected={difficulty} onClick={setDifficulty} />
          </div>
        </div>

        {/* MODE */}
        <div>
          <p className="text-sm mb-2">Preparation Mode</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <BoxOption label="Assessment" value="Assessment" selected={mode} onClick={setMode} />
            <BoxOption label="Interview" value="Interview" selected={mode} onClick={setMode} />
            <BoxOption label="Technical Round" value="Technical Round" selected={mode} onClick={setMode} />
            <BoxOption label="All" value="All" selected={mode} onClick={setMode} />
          </div>
        </div>

        {/* CODING TIME */}
        <div>
          <p className="text-sm mb-2">Coding Time</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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

        {/* BUTTON */}
        <div className="flex justify-end pt-1">
          <button
            onClick={handleNext}
            className="bg-blue-600 hover:bg-blue-700 text-white transition px-6 py-2 rounded text-sm font-medium"
          >
            Next →
          </button>
        </div>

      </div>
    </div>
  );
};

export default CompanyBasedPage;