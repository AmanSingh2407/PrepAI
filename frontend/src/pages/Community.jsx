import { ArrowLeft, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CommunityPage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full h-[75vh] bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-900 flex flex-col items-center justify-center relative p-6">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-5 left-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition"
      >
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>

      <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-4">
        <Users size={28} />
      </div>

      <h1 className="font-display text-2xl font-bold text-slate-900">
        Community Hub — Coming Soon
      </h1>
      <p className="text-slate-500 text-sm mt-2 max-w-md text-center">
        Peer mock interviews, shared question banks, and leaderboards are currently on the roadmap.
      </p>
    </div>
  );
};

export default CommunityPage;
