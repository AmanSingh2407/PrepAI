import { Send, ArrowLeft, Bot, User } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { authFetch, isLoggedIn } from "../utils/api";

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const initialMessage = location.state?.message || "";

  useEffect(() => {
    if (initialMessage && messages.length === 0) {
      sendMessage(initialMessage);
    }
  }, [initialMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (msg = input) => {
    if (!msg.trim() || sending) return;

    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location, from: "/aichat" } });
      return;
    }

    const userMsg = { type: "user", text: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await authFetch("/api/v1/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: msg }),
      });

      const data = await res.json();

      if (data.success) {
        setMessages((prev) => [...prev, { type: "bot", text: data.data }]);
      } else {
        setMessages((prev) => [...prev, { type: "bot", text: "Error: " + data.error }]);
      }
    } catch (error) {
      console.error("AI chat failed:", error);
      setMessages((prev) => [
        ...prev,
        { type: "bot", text: "Error: Could not connect to the AI service." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const quickPrompts = [
    "Give me a medium DSA array problem with hints",
    "Review STAR method for leadership questions",
    "Explain REST vs GraphQL for backend interviews",
  ];

  return (
    <div className="h-[calc(100vh-130px)] flex flex-col bg-white/65 backdrop-blur-2xl rounded-3xl border border-white/85 shadow-[0_14px_44px_rgba(14,74,122,0.09)] overflow-hidden">
      {/* TOP BAR */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/80 bg-white/55">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/ai")}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white/80 transition"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-sm">
            <Bot size={16} />
          </div>
          <div>
            <h2 className="font-display text-slate-900 text-sm font-bold leading-none">
              PrepAI Coach
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Context-aware interview mentor
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 text-emerald-700 border border-white text-[11px] font-medium shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Online
        </span>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.length === 0 && (
            <div className="text-center py-12 space-y-5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-md">
                <Bot size={26} />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Start a coaching session
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Your session history and scores are automatically factored into advice.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="px-3.5 py-2 rounded-xl bg-white/80 border border-white text-xs font-medium text-slate-700 hover:bg-white hover:text-sky-700 shadow-sm transition"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 ${
                msg.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.type === "bot" && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  <Bot size={15} />
                </div>
              )}

              <div
                className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.type === "user"
                    ? "bg-gradient-to-r from-sky-600 to-blue-600 text-white rounded-tr-sm shadow-md shadow-sky-600/20"
                    : "bg-white/85 backdrop-blur-md border border-white text-slate-800 rounded-tl-sm shadow-sm"
                }`}
              >
                {msg.text}
              </div>

              {msg.type === "user" && (
                <div className="w-8 h-8 rounded-xl bg-white/85 border border-white text-slate-700 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  <User size={15} />
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shrink-0">
                <Bot size={15} />
              </div>
              <div className="bg-white/85 border border-white rounded-2xl rounded-tl-sm px-4 py-3 text-xs text-slate-500 shadow-sm">
                Thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* INPUT BAR */}
      <div className="p-4 border-t border-white/80 bg-white/55">
        <div className="max-w-3xl mx-auto flex items-center gap-2 bg-white/85 focus-within:bg-white rounded-2xl px-4 py-2.5 border border-white focus-within:border-sky-400 shadow-sm transition">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder="Message PrepAI Coach..."
            className="flex-1 bg-transparent outline-none text-sm text-slate-900 placeholder-slate-400"
          />

          <button
            onClick={() => sendMessage()}
            disabled={sending || !input.trim()}
            className="p-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white transition"
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
