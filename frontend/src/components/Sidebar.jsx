import { Compass, BookOpen, Bot, Bell, User, Trophy } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { authFetch, isLoggedIn } from "../utils/api";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [userImage, setUserImage] = useState(null);
  const [userInitial, setUserInitial] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      if (!isLoggedIn()) {
        setUserImage(null);
        setUserInitial("");
        return;
      }
      try {
        const res = await authFetch("/api/v1/auth/me");
        const data = await res.json();
        if (data.success && data.data) {
          setUserImage(data.data.image || null);
          setUserInitial(data.data.name ? data.data.name.charAt(0).toUpperCase() : "U");
        } else {
          setUserImage(null);
        }
      } catch {
        setUserImage(null);
      }
    };

    fetchUser();
    window.addEventListener("authChange", fetchUser);
    window.addEventListener("storage", fetchUser);
    return () => {
      window.removeEventListener("authChange", fetchUser);
      window.removeEventListener("storage", fetchUser);
    };
  }, [location.pathname]);

  const menu = [
    { icon: Compass, path: "/", label: "Explore" },
    { icon: BookOpen, path: "/learning", label: "Learn" },
    { icon: Bot, path: "/ai", label: "AI Lab" },
    { icon: Trophy, path: "/mock", label: "Mock" },
    { icon: Bell, path: "/notifications", label: "Alerts", protected: true },
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleNavigate = (item) => {
    if (item.protected && !isLoggedIn()) {
      navigate("/login", { state: { background: location, from: item.path } });
      return;
    }
    if (!isActive(item.path)) {
      navigate(item.path);
    }
  };

  const handleProfileClick = () => {
    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location, from: "/profile" } });
    } else {
      navigate("/profile");
    }
  };

  return (
    <aside className="w-[76px] shrink-0 h-screen bg-white/60 backdrop-blur-xl border-r border-white/80 shadow-[4px_0_24px_rgba(14,74,122,0.05)] flex flex-col items-center py-5 z-50">
      {/* GLASS BRAND MARK */}
      <button
        onClick={() => navigate("/")}
        title="PrepAI Home"
        className="mb-8 w-11 h-11 rounded-2xl overflow-hidden bg-white/90 flex items-center justify-center shadow-md shadow-sky-500/20 border border-white hover:scale-105 transition"
      >
        <img
          src="/logo.png"
          alt="PrepAI Logo"
          className="w-full h-full object-cover"
        />
      </button>

      {/* MENU */}
      <nav className="flex flex-col items-center gap-2.5 w-full px-2.5">
        {menu.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.path}
              onClick={() => handleNavigate(item)}
              title={item.label}
              className={`group w-full py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 transition-all border ${
                active
                  ? "bg-white/95 text-sky-700 border-white shadow-sm shadow-sky-900/10"
                  : "bg-transparent text-slate-600 border-transparent hover:bg-white/60 hover:text-slate-900"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
              <span className="text-[10px] font-semibold tracking-tight leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* PROFILE */}
      <div className="mt-auto pt-4 border-t border-white/70 w-full flex justify-center">
        <button
          onClick={handleProfileClick}
          title={isLoggedIn() ? "My Profile" : "Sign In"}
          className={`w-10 h-10 rounded-full flex items-center justify-center overflow-hidden transition border ${
            location.pathname.startsWith("/profile")
              ? "bg-sky-600 text-white border-white shadow-md shadow-sky-600/25"
              : "bg-white/80 text-slate-700 border-white hover:bg-white shadow-sm"
          }`}
        >
          {userImage ? (
            <img src={userImage} alt="Profile" className="w-full h-full object-cover" />
          ) : userInitial ? (
            <span className="font-display text-sm font-bold">{userInitial}</span>
          ) : (
            <User size={18} />
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
