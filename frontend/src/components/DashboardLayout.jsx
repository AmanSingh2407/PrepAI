import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const DashboardLayout = () => {
  const [showFooter, setShowFooter] = useState(false);

  const handleMouseMove = (e) => {
    if (window.innerHeight - e.clientY < 60) {
      setShowFooter(true);
    } else {
      setShowFooter(false);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setShowFooter(true);
    }
  };

  return (
    <div
      className="h-screen flex overflow-hidden text-slate-900 relative"
      onMouseMove={handleMouseMove}
    >
      {/* SERENE ALPINE SKY + MOUNTAIN + LAKE GLASS BACKDROP */}
      <div className="gradient-bg overflow-hidden pointer-events-none">
        <svg
          className="absolute inset-x-0 top-[22%] w-full h-[55%] opacity-45"
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ec4df" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#d9edf9" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="mtnPeak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b9cee0" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#e5f2fa" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="pineLine" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3c7375" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#6ea8b8" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path
            d="M0,300 L190,210 L360,265 L540,220 L740,285 L920,255 L1140,120 L1270,215 L1440,175 L1440,360 L0,360 Z"
            fill="url(#mtnFar)"
          />
          <path
            d="M840,320 L1080,105 L1190,185 L1295,125 L1440,235 L1440,340 L840,340 Z"
            fill="url(#mtnPeak)"
          />
          <path
            d="M0,335 Q280,315 580,335 T1160,330 T1440,335 L1440,370 L0,370 Z"
            fill="url(#pineLine)"
          />
        </svg>
      </div>

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* NAVBAR */}
        <div className="h-16 shrink-0 border-b border-white/75 bg-white/55 backdrop-blur-xl z-40">
          <Navbar />
        </div>

        {/* CONTENT AREA */}
        <div
          className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 pb-24 animate-fadeIn"
          onScroll={handleScroll}
        >
          <div className="max-w-7xl mx-auto w-full space-y-6">
            <Outlet />
          </div>
        </div>

        {/* FOOTER */}
        <div
          className={`fixed bottom-0 left-[76px] right-0 z-30 transition-all duration-300 ${
            showFooter ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
          }`}
        >
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
