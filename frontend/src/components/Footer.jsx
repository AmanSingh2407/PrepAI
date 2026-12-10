import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-white/70 backdrop-blur-xl border-t border-white/80 text-xs text-slate-600 py-2.5 px-6">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-slate-700">
          PrepAI — AI Interview Preparation Studio
        </span>

        <div className="flex items-center gap-3 font-medium">
          <Link to="/copyright" className="hover:text-sky-700 transition">
            © 2026 PrepAI
          </Link>
          <span className="text-slate-300">•</span>
          <Link to="/privacy" className="hover:text-sky-700 transition">
            Privacy
          </Link>
          <span className="text-slate-300">•</span>
          <Link to="/terms" className="hover:text-sky-700 transition">
            Terms
          </Link>
          <span className="text-slate-300">•</span>
          <Link to="/cookies" className="hover:text-sky-700 transition">
            Cookies
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
