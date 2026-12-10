import { Search, User, LogIn, Play } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { isLoggedIn as checkLogin } from "../utils/api";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loggedIn, setLoggedIn] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setLoggedIn(checkLogin());
    const handleStorage = () => setLoggedIn(checkLogin());

    window.addEventListener("storage", handleStorage);
    window.addEventListener("authChange", handleStorage);
    const interval = setInterval(() => setLoggedIn(checkLogin()), 1000);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("authChange", handleStorage);
      clearInterval(interval);
    };
  }, []);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    window.dispatchEvent(new CustomEvent("prepai:search", { detail: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    if (location.pathname !== "/") {
      navigate("/", { state: { search: searchTerm.trim() } });
    }
    window.dispatchEvent(new CustomEvent("prepai:search", { detail: searchTerm.trim() }));
  };

  const handleStartMock = () => {
    if (!loggedIn) {
      navigate("/login", { state: { background: location, from: "/mock/performance" } });
    } else {
      navigate("/mock/performance");
    }
  };

  return (
    <header className="flex items-center justify-between px-5 sm:px-8 h-full relative z-40">
      {/* LEFT BRAND */}
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2.5 text-left"
      >
        <img
          src="/logo.png"
          alt="PrepAI Logo"
          className="w-8 h-8 rounded-xl object-cover shadow-sm border border-white shrink-0"
        />
        <span className="font-display text-slate-900 font-bold text-lg tracking-tight">
          PrepAI
        </span>
        <span className="hidden sm:inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/75 text-sky-700 border border-white/90 shadow-sm">
          AI Interview Studio
        </span>
      </button>

      {/* RIGHT ACTIONS */}
      <div className="flex items-center gap-3">
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex items-center bg-white/70 focus-within:bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl w-72 border border-white/90 focus-within:border-sky-400 shadow-sm transition"
        >
          <Search size={15} className="text-slate-400 shrink-0" />
          <input
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="bg-transparent px-2.5 w-full text-sm text-slate-900 placeholder-slate-400 outline-none"
            placeholder="Search roles..."
          />
        </form>

        <button
          onClick={handleStartMock}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/80 hover:bg-white text-slate-800 border border-white/90 shadow-sm transition"
        >
          <Play size={12} className="text-sky-600" fill="currentColor" />
          Quick Mock
        </button>

        {loggedIn ? (
          <button
            onClick={() => navigate("/profile")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/85 hover:bg-white text-emerald-700 border border-white shadow-sm transition"
          >
            <User size={15} />
            <span>Profile</span>
          </button>
        ) : (
          <button
            onClick={() =>
              navigate("/login", { state: { background: location } })
            }
            className="btn-primary text-xs px-4 py-2"
          >
            <LogIn size={14} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
