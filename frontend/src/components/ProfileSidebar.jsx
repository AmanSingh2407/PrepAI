import { useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, UserCog, BarChart3, Users, KeyRound, LogOut } from "lucide-react";

const ProfileSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = [
    { name: "Dashboard", path: "/profile", icon: LayoutDashboard },
    { name: "Edit Profile", path: "/edit-profile", icon: UserCog },
    { name: "Analytics", path: "/analytics", icon: BarChart3 },
    { name: "Community", path: "/community", icon: Users },
    { name: "Password", path: "/password", icon: KeyRound },
    { name: "Log Out", path: "/logout", icon: LogOut },
  ];

  return (
    <div className="bg-white/65 backdrop-blur-xl border border-white/85 shadow-[0_8px_30px_rgba(14,74,122,0.07)] rounded-2xl p-4 h-full flex flex-col">
      <div className="px-3 pb-3 mb-3 border-b border-slate-200/60">
        <h2 className="font-display text-slate-900 font-bold text-base">
          Account
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage profile & stats
        </p>
      </div>

      <div className="space-y-1 text-sm flex-1">
        {menu.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const isLogout = item.name === "Log Out";

          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl cursor-pointer transition text-left ${
                isActive
                  ? "bg-sky-600 text-white font-semibold shadow-sm shadow-sky-600/20"
                  : isLogout
                  ? "text-red-600 hover:bg-red-50/80"
                  : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
              }`}
            >
              <Icon size={17} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileSidebar;
