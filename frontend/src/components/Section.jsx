import Card from "./Card";
import { ChevronRight } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../utils/api";

const Section = ({ title, tag, roles = [] }) => {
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

  const visibleRoles = roles.slice(0, 3);

  return (
    <section className="bg-white/50 backdrop-blur-xl border border-white/80 rounded-3xl p-6 sm:p-7 shadow-[0_8px_32px_rgba(14,74,122,0.06)]">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5 pb-4 border-b border-white/80">
        <div className="flex items-center gap-3">
          {tag && (
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/85 text-sky-700 border border-white shadow-sm">
              {tag}
            </span>
          )}
          <h2 className="font-display text-slate-900 font-bold text-lg sm:text-xl">
            {title}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {roles.length} roles
          </span>
        </div>

        <button
          onClick={() =>
            navigate("/section", {
              state: {
                title,
                roles,
              },
            })
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 bg-white/80 hover:bg-white border border-white px-3.5 py-1.5 rounded-xl shadow-sm transition"
        >
          <span>View all</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visibleRoles.length > 0 ? (
          visibleRoles.map((role, i) => (
            <Card
              key={i}
              title={role.name}
              onClick={() => handleCardClick(role)}
            />
          ))
        ) : (
          <p className="text-slate-500 col-span-full text-center py-6 text-sm">
            No matching roles found
          </p>
        )}
      </div>
    </section>
  );
};

export default Section;
