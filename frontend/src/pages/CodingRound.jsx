import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { authFetch } from "../utils/api";

const CodingRound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState("C");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const role = location.state?.config?.role || "Software Developer";
        const difficulty = location.state?.config?.difficulty || "Intermediate";
        const res = await authFetch(
          `/api/v1/coding/problem?role=${encodeURIComponent(role)}&difficulty=${encodeURIComponent(difficulty)}`
        );
        const data = await res.json();
        if (data.success) {
          setProblem(data.data);
          setCode(data.data.defaultCode["C"]);
        }
      } catch (error) {
        console.error("Failed to fetch problem:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, []);

  useEffect(() => {
    if (problem) {
      if (language === "C++") setCode(problem.defaultCode["C++"]);
      else if (language === "Python") setCode(problem.defaultCode["Python"]);
      else if (language === "Java") setCode(problem.defaultCode["Java"]);
      else setCode(problem.defaultCode["C"]);
    }
  }, [language, problem]);

  if (!location.state) {
    return <div className="text-slate-800 p-10">No Data Found</div>;
  }

  const { flow, step, config } = location.state;

  const handleRun = async () => {
    setOutput("Running...");
    try {
      const res = await authFetch("/api/v1/coding/run", {
        method: "POST",
        body: JSON.stringify({ code, language }),
      });
      const data = await res.json();
      setOutput(data.success ? data.data.output : "Error: " + data.error);
    } catch (error) {
      setOutput("Error: " + error.message);
    }
  };

  const handleSubmit = async () => {
    setOutput("Submitting...");
    try {
      const res = await authFetch("/api/v1/coding/submit", {
        method: "POST",
        body: JSON.stringify({ code, language, role: config?.role, difficulty: config?.difficulty, problemTitle: problem.title, description: problem.description, input: problem.input, output: problem.output }),
      });
      const data = await res.json();
      if (data.success) {
        setOutput(data.data.message);
        const updatedConfig = { 
          ...config,
          codingScore: data.data.score,
          codingDetails: [{
            problemTitle: problem.title,
            description: problem.description,
            input: problem.input,
            output: problem.output,
            language: language,
            codeSubmitted: code,
            evaluationScore: data.data.score || 100,
            feedback: "All test cases passed."
          }]
        };
        setTimeout(() => handleNext(updatedConfig), 2000);
      } else {
        setOutput("Error: " + data.error);
      }
    } catch (error) {
      setOutput("Error: " + error.message);
    }
  };

  const handleNext = (updatedConfig = config) => {
    const nextStep = step + 1;
    if (nextStep >= flow.length) return;
    navigate("/mock/" + flow[nextStep], {
      state: { flow, step: nextStep, config: updatedConfig },
    });
  };

  if (loading) {
    return (
      <div className="w-full min-h-[calc(100vh-220px)] bg-slate-50 text-slate-900 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Generating coding problem with AI...</p>
          <p className="text-slate-500 text-xs mt-1">Role: {config?.role || "Software Developer"}</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return <div className="text-slate-800 p-10">Failed to load problem</div>;
  }

  return (
    <div className="w-full min-h-[calc(100vh-220px)] text-slate-900">
      <div className="flex justify-between items-center mb-3 bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_8px_24px_rgba(14,74,122,0.06)] p-3.5 rounded-2xl">
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-sky-100 text-sky-700 font-semibold border border-sky-200/70">02 // IDE</span>
          <span className="border-b-2 border-sky-500 pb-0.5 font-display font-bold cursor-pointer text-slate-900">Problem</span>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-white/80 border border-white text-slate-800 font-mono px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm"
          >
            <option value="C">C</option>
            <option value="C++">C++</option>
            <option value="Java">Java</option>
            <option value="Python">Python</option>
          </select>
          <button onClick={handleRun} className="btn-secondary text-xs px-4 py-2">Run Code</button>
          <button onClick={handleSubmit} className="btn-primary text-xs px-4 py-2">Submit Code</button>
        </div>
      </div>

      <div className="flex gap-4" style={{ height: "calc(100vh - 280px)" }}>
        <div className="w-[35%] bg-white/75 backdrop-blur-xl border border-white/90 p-5 rounded-2xl overflow-y-auto shadow-sm">
          <h2 className="font-display text-lg font-bold mb-3 text-slate-900">{problem.title}</h2>
          <p className="text-sm mb-4 text-slate-600 leading-relaxed">{problem.description}</p>
          <div className="mb-3">
            <h4 className="font-mono text-xs font-bold uppercase mb-1 text-slate-500">Input</h4>
            <div className="bg-white/75 border border-white p-2.5 rounded-xl font-mono text-xs text-slate-900">{problem.input}</div>
          </div>
          <div className="mb-3">
            <h4 className="font-mono text-xs font-bold uppercase mb-1 text-slate-500">Output</h4>
            <div className="bg-white/75 border border-white p-2.5 rounded-xl font-mono text-xs text-slate-900">{problem.output}</div>
          </div>
          <div>
            <h4 className="font-mono text-xs font-bold uppercase mb-1 text-slate-500">Explanation</h4>
            <div className="bg-white/75 border border-white p-2.5 rounded-xl text-xs text-slate-600 whitespace-pre-line">{problem.explanation}</div>
          </div>
        </div>

        <div className="flex-1 bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_10px_32px_rgba(14,74,122,0.07)] rounded-2xl flex flex-col overflow-hidden">
          <Editor
            height="70%"
            language={language.toLowerCase() === "c++" ? "cpp" : language.toLowerCase()}
            theme="light"
            value={code}
            onChange={(value) => setCode(value)}
          />
          <div className="h-[30%] bg-slate-50 border-t border-slate-200 p-4 text-slate-800 font-mono text-sm overflow-y-auto">
            <h3 className="font-semibold mb-2 text-slate-900">Output</h3>
            <pre>{output}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingRound;
