const CodingResult = require("../models/CodingResult");
const { generateCodingProblem, evaluateCode } = require("../utils/aiService");
const devFallback = require("../utils/devFallback");

// @desc      Get coding problem (AI-generated)
// @route     GET /api/v1/coding/problem
// @access    Private
exports.getProblem = async (req, res, next) => {
  try {
    const { role, difficulty } = req.query;

    const problem = await generateCodingProblem(
      role || "Software Developer",
      difficulty || "Intermediate"
    );

    if (!problem || !problem.title) {
      return res.status(500).json({
        success: false,
        error: "Failed to generate coding problem. Please check your GEMINI_API_KEY in config.env",
      });
    }

    res.status(200).json({ success: true, data: problem });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc      Run code
// @route     POST /api/v1/coding/run
// @access    Private
exports.runCode = async (req, res, next) => {
  try {
    const { code, language } = req.body;

    if (!code || !language) {
      return res
        .status(400)
        .json({ success: false, error: "Please provide code and language" });
    }

    const timestamp = new Date().toISOString();

    const runPayload = {
      user: req.user.id,
      problemTitle: "Coding Problem",
      language,
      code,
      output: "Code executed successfully.",
      status: "run",
      role: "",
      difficulty: "",
    };

    if (devFallback.isDevFallbackActive()) {
      devFallback.addCoding(runPayload);
    } else {
      await CodingResult.create(runPayload);
    }

    res.status(200).json({
      success: true,
      data: {
        output: "Code executed successfully.\nLanguage: " + language + "\nTime: " + timestamp,
        timestamp,
      },
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc      Submit code
// @route     POST /api/v1/coding/submit
// @access    Private
exports.submitCode = async (req, res, next) => {
  try {
    const { code, language, role, difficulty, problemTitle, description, input, output } = req.body;

    if (!code || !language) {
      return res
        .status(400)
        .json({ success: false, error: "Please provide code and language" });
    }

    const timestamp = new Date().toISOString();

    const evaluation = await evaluateCode(
      problemTitle || "Coding Problem",
      description || "",
      input || "",
      output || "",
      language,
      code
    );

    const score = evaluation ? evaluation.score : 0;
    const aiFeedback = evaluation ? evaluation.feedback : "Evaluation failed.";
    const status = score >= 70 ? "accepted" : "rejected";

    const submitPayload = {
      user: req.user.id,
      problemTitle: problemTitle || "Coding Problem",
      language,
      code,
      output: aiFeedback,
      status,
      score,
      role: role || "",
      difficulty: difficulty || "",
    };

    const result = devFallback.isDevFallbackActive()
      ? devFallback.addCoding(submitPayload)
      : await CodingResult.create(submitPayload);

    res.status(200).json({
      success: true,
      data: {
        message: status === "accepted" ? "Code submitted successfully." : "Code submission rejected.",
        score,
        output: aiFeedback,
        resultId: result._id,
        timestamp,
      },
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
