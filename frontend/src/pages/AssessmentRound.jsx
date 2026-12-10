import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { authFetch } from "../utils/api";

const AssessmentRound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(1);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const role = location.state?.config?.role || "Software Developer";
        const difficulty = location.state?.config?.difficulty || "Intermediate";
        const res = await authFetch(
          `/api/v1/assessment/questions?role=${encodeURIComponent(role)}&difficulty=${encodeURIComponent(difficulty)}`
        );
        const data = await res.json();
        if (data.success) {
          setQuestions(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  if (!location.state) {
    return <div className="text-slate-800 p-10">No Data Found</div>;
  }

  const { flow, step, config } = location.state;
  const totalQuestions = questions.length;
  const question = questions[currentQ - 1];

  const handleSelect = (option) => {
    setAnswers((prev) => ({ ...prev, [currentQ]: option }));
  };

  const handleSubmit = async () => {
    let score = 0;
    const assessmentDetails = questions.map((q, i) => {
      const isCorrect = q.answer === answers[i + 1];
      if (isCorrect) score++;
      return {
        question: q.text,
        options: q.options,
        expectedAnswer: q.answer,
        userAnswer: answers[i + 1] || null,
        isCorrect
      };
    });

    let updatedConfig = { ...config, assessmentDetails };

    try {
      const res = await authFetch("/api/v1/assessment/submit", {
        method: "POST",
        body: JSON.stringify({
          answers,
          questions,
          role: config?.role || "",
          difficulty: config?.difficulty || "",
        }),
      });
      const data = await res.json();
      if (data.success) {
        updatedConfig.assessmentScorePercentage = data.data.score;
        updatedConfig.assessmentCorrect = data.data.correctAnswers;
        updatedConfig.assessmentTotal = data.data.totalQuestions;
      }
    } catch (error) {
      console.error("Failed to save assessment result:", error);
      // Fallback if API fails
      updatedConfig.assessmentCorrect = score;
      updatedConfig.assessmentTotal = questions.length;
      updatedConfig.assessmentScorePercentage = Math.round((score / questions.length) * 100);
    }

    handleNext(updatedConfig);
  };

  const handleNext = (updatedConfig = config) => {
    const nextStep = step + 1;
    if (nextStep >= flow.length) return;
    const nextPage = flow[nextStep];
    navigate("/mock/" + nextPage, {
      state: { flow, step: nextStep, config: updatedConfig },
    });
  };

  const goNext = () => {
    if (currentQ < totalQuestions) setCurrentQ(currentQ + 1);
    else handleSubmit();
  };

  const goPrev = () => {
    if (currentQ > 1) setCurrentQ(currentQ - 1);
  };

  if (loading || questions.length === 0) {
    return (
      <div className="w-full min-h-[calc(100vh-220px)] bg-slate-50 text-slate-900 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Generating questions with AI...</p>
          <p className="text-slate-500 text-xs mt-1">Role: {config?.role || "Software Developer"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-220px)] text-slate-900">
      <div className="flex justify-between items-center mb-4 bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_8px_24px_rgba(14,74,122,0.06)] p-3.5 rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-sky-100 text-sky-700 font-semibold border border-sky-200/70">01 // MCQ</span>
          <h2 className="font-display text-lg font-bold text-slate-900">Assessment Round</h2>
        </div>
        <button onClick={handleSubmit} className="btn-primary text-xs px-4 py-2">
          Submit Assessment
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 h-[85%]">
        <div className="w-full lg:w-[260px] bg-white/70 backdrop-blur-xl border border-white/90 p-4 rounded-2xl shadow-sm">
          <h3 className="mb-3 font-display font-bold text-slate-900">Question Navigator</h3>
          <div className="grid grid-cols-5 lg:grid-cols-4 gap-2 mb-4">
            {[...Array(totalQuestions)].map((_, i) => {
              const qNum = i + 1;
              const isAnswered = answers[qNum];
              return (
                <div
                  key={qNum}
                  onClick={() => setCurrentQ(qNum)}
                  className={"text-center py-2 rounded-xl cursor-pointer font-mono font-semibold text-xs border transition " +
                    (qNum === currentQ ? "ring-2 ring-sky-400 border-sky-500 " : "border-white ") +
                    (isAnswered ? "bg-sky-600 text-white shadow-sm" : "bg-white/75 border-white text-slate-600 hover:bg-white")
                  }
                >
                  {qNum}
                </div>
              );
            })}
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-sky-600 rounded"></div>
              <span>Attempted</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 bg-white/80 rounded border border-slate-200"></div>
              <span>Not Attempted</span>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white/75 backdrop-blur-2xl border border-white/90 shadow-[0_10px_32px_rgba(14,74,122,0.07)] p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="font-mono text-xs font-bold text-sky-600 uppercase">Question {currentQ} / {totalQuestions}</span>
            <p className="mt-2 mb-6 font-display text-lg font-bold text-slate-900">{question.text}</p>
            <div className="space-y-3">
              {question.options.map((opt, index) => (
                <label
                  key={index}
                  className={`flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border transition text-sm ${
                    answers[currentQ] === opt
                      ? "bg-gradient-to-r from-sky-600 to-blue-600 text-white border-sky-500 shadow-sm font-medium"
                      : "bg-white/70 border-white text-slate-800 hover:bg-white hover:border-sky-200"
                  }`}
                >
                  <input
                    type="radio"
                    name={"q-" + currentQ}
                    checked={answers[currentQ] === opt}
                    onChange={() => handleSelect(opt)}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button onClick={goPrev} className="btn-secondary text-xs">
              <ArrowLeft size={15} /> Previous
            </button>
            <button onClick={goNext} className="btn-primary text-xs">
              Next <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentRound;
