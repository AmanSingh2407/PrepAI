import React from "react";
import { ArrowUpRight, Clock, Layers3 } from "lucide-react";
import { getRoleMeta } from "../utils/roleMeta";

const Card = ({ title, category, onClick }) => {
  const meta = getRoleMeta(title);
  const Icon = meta.icon;

  return (
    <div
      onClick={onClick}
      className="group relative w-full bg-white/70 hover:bg-white/95 backdrop-blur-xl rounded-2xl border border-white/90 hover:border-sky-200 p-5 flex flex-col justify-between gap-5 shadow-[0_6px_24px_rgba(14,74,122,0.06)] hover:shadow-[0_16px_36px_rgba(14,74,122,0.12)] hover:-translate-y-1 transition-all duration-200 cursor-pointer overflow-hidden"
    >
      {/* Top Row: Gradient Vector Icon Medallion + Action Arrow */}
      <div className="flex items-start justify-between gap-3">
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shadow-md shadow-sky-900/10 ring-4 ring-white/80 group-hover:scale-105 transition-transform duration-200`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>

        <span className="w-8 h-8 rounded-xl bg-white/80 border border-slate-200/70 text-slate-400 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600 flex items-center justify-center transition-colors">
          <ArrowUpRight size={15} />
        </span>
      </div>

      {/* Middle: Role Title & Skill Stack */}
      <div className="space-y-1">
        {category && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 block">
            {category}
          </span>
        )}
        <h3 className="font-display text-base font-bold text-slate-900 leading-snug group-hover:text-sky-700 transition-colors">
          {title}
        </h3>
        <p className="text-xs font-medium text-slate-500">
          {meta.skills}
        </p>
      </div>

      {/* Bottom: Metadata Footer */}
      <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-sky-50/90 text-sky-700 border border-sky-100">
            <Layers3 size={11} />
            3 Rounds
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Clock size={11} />
            {meta.duration}
          </span>
        </div>

        <span className="text-xs font-semibold text-sky-600 group-hover:translate-x-0.5 transition-transform">
          Start →
        </span>
      </div>
    </div>
  );
};

export default Card;
