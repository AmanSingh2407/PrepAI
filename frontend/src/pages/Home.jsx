import { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/Hero";
import Section from "../components/Section";

const sectionsData = [
  {
    title: "Software Engineering",
    tag: "Software",
    roles: [
      { name: "Frontend Developer" },
      { name: "Backend Developer" },
      { name: "DevOps Engineer" },
      { name: "MERN Developer" },
      { name: "Fullstack Developer" },
      { name: "Java Developer" },
    ],
  },
  {
    title: "AI & Data Science",
    tag: "AI & Data",
    roles: [
      { name: "Machine Learning Engineer" },
      { name: "Data Scientist" },
      { name: "AI Engineer" },
      { name: "Data Analyst" },
      { name: "Data Engineer" },
      { name: "NLP Engineer" },
    ],
  },
  {
    title: "Mechanical Engineering",
    tag: "Mechanical",
    roles: [
      { name: "Design Engineer" },
      { name: "Production Engineer" },
      { name: "Maintenance Engineer" },
      { name: "Quality Engineer" },
      { name: "Automobile Engineer" },
      { name: "Thermal Engineer" },
    ],
  },
  {
    title: "Civil Engineering",
    tag: "Civil",
    roles: [
      { name: "Site Engineer" },
      { name: "Structural Engineer" },
      { name: "Urban Planner" },
      { name: "Geotechnical Engineer" },
      { name: "Construction Manager" },
      { name: "Transportation Engineer" },
    ],
  },
];

const Home = () => {
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState(location.state?.search || "");

  useEffect(() => {
    const handleSearchEvent = (e) => {
      setSearchQuery(e.detail || "");
    };
    window.addEventListener("prepai:search", handleSearchEvent);
    return () => window.removeEventListener("prepai:search", handleSearchEvent);
  }, []);

  const categories = ["All", ...sectionsData.map((s) => s.title)];

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sectionsData
      .filter((sec) => selectedCategory === "All" || sec.title === selectedCategory)
      .map((sec) => ({
        ...sec,
        roles: q
          ? sec.roles.filter((r) => r.name.toLowerCase().includes(q))
          : sec.roles,
      }))
      .filter((sec) => sec.roles.length > 0 || !q);
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      <Hero type="home" />

      {/* FILTER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition backdrop-blur-md ${
                selectedCategory === cat
                  ? "bg-sky-600 text-white border-sky-500 shadow-sm shadow-sky-600/20"
                  : "bg-white/65 border-white/85 text-slate-700 hover:bg-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {searchQuery && (
          <div className="flex items-center gap-2 text-xs text-slate-700 bg-white/80 backdrop-blur-md border border-white px-3.5 py-1.5 rounded-full shadow-sm">
            <span>Filtering: "{searchQuery}"</span>
            <button
              onClick={() => setSearchQuery("")}
              className="text-sky-600 font-semibold hover:underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* ROLE TRACKS */}
      {filteredSections.length > 0 ? (
        filteredSections.map((section) => (
          <Section
            key={section.title}
            title={section.title}
            tag={section.tag}
            roles={section.roles}
          />
        ))
      ) : (
        <div className="bg-white/70 backdrop-blur-xl border border-white/85 rounded-2xl p-12 text-center shadow-sm">
          <p className="font-display text-slate-900 font-bold text-lg">
            No roles match "{searchQuery}"
          </p>
          <p className="text-slate-500 text-sm mt-1">
            Try Frontend, Backend, ML, or DevOps.
          </p>
        </div>
      )}
    </div>
  );
};

export default Home;
