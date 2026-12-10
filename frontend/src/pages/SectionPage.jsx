import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Card from "../components/Card";
import { isLoggedIn } from "../utils/api";

const SectionPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleCardClick = (role) => {
    if (!isLoggedIn()) {
      navigate("/login", { state: { background: location, from: "/mock/card" } });
    } else {
      navigate("/mock/card", {
        state: {
          role: role.name,
        },
      });
    }
  };

  const { title, roles } = location.state || {};

  if (!roles) {
    return (
      <div className="bg-white/75 backdrop-blur-xl border border-white/90 rounded-2xl p-12 text-center text-slate-600">
        No Data Found
      </div>
    );
  }

  return (
    <div className="w-full bg-white/65 backdrop-blur-xl rounded-3xl border border-white/85 shadow-[0_10px_36px_rgba(14,74,122,0.08)] text-slate-900 flex flex-col overflow-hidden">
      <div className="flex items-center px-6 py-4 border-b border-white/80 bg-white/50">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <h1 className="flex-1 text-center font-display text-lg font-bold text-slate-900 pr-12">
          {title}
        </h1>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((role, i) => (
            <Card
              key={i}
              title={role.name}
              category={title}
              onClick={() => handleCardClick(role)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SectionPage;
