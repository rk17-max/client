import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, Code2, ExternalLink, Activity, Trophy } from "lucide-react";
import axios from "axios";
import Navbar from "./Navbar";

export default function Tracker() {
  const [categories, setCategories] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("DSA");

  useEffect(() => {
    fetchTrackerData();
  }, []);

  const fetchTrackerData = async () => {
    try {
      const res = await axios.get("http://localhost:5000/user/tracker", {
        withCredentials: true,
      });
      if (res.data.success) {
        setCategories(res.data.questions);
        setSolvedProblems(new Set(res.data.solvedProblems));
      }
    } catch (error) {
      console.error("Failed to fetch tracker data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleProblem = async (problemId) => {
    // Optimistic UI update
    const newSolved = new Set(solvedProblems);
    if (newSolved.has(problemId)) {
      newSolved.delete(problemId);
    } else {
      newSolved.add(problemId);
    }
    setSolvedProblems(newSolved);

    try {
      await axios.post(
        "http://localhost:5000/user/tracker/toggle",
        { problemId },
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Failed to toggle problem:", error);
      // Revert on failure
      fetchTrackerData();
    }
  };

  const totalProblems = categories.reduce((acc, cat) => acc + cat.questions.length, 0);
  const totalSolved = solvedProblems.size;
  const progressPct = totalProblems === 0 ? 0 : Math.round((totalSolved / totalProblems) * 100);

  // Group categories into domains
  const getDomain = (categoryName) => {
    if (categoryName.startsWith("Quantitative Aptitude")) return "Aptitude";
    if (categoryName.startsWith("Logical Reasoning")) return "Reasoning";
    if (categoryName.toLowerCase().includes("system design")) return "System Design";
    return "DSA";
  };

  const domains = ["DSA", "Aptitude", "Reasoning", "System Design"];

  const filteredCategories = categories.filter(c => getDomain(c.category) === activeTab);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-pulse flex items-center gap-2 text-emerald-400">
          <Activity size={20} />
          <span>Syncing Tracker Data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      <Navbar />

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 md:py-12 relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span>[ SYSTEM_PREFS ] PREP_TRACKER</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/60">
              FAANG Problem Matrix
            </h1>
            <p className="text-sm text-white/40 mt-1 max-w-xl">
              Curated algorithmic telemetry tracking. Master these patterns to satisfy the Bar-Raiser readiness criteria.
            </p>
          </div>

          {/* Master Progress */}
          <div className="bg-[#09090b] border border-white/[0.08] p-4 rounded-2xl flex items-center gap-5 min-w-[240px]">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Trophy size={20} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs text-white/50 font-medium tracking-wide">GLOBAL PROGRESS</span>
                <span className="font-mono text-xs font-bold text-emerald-400">{progressPct}%</span>
              </div>
              <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              <div className="text-[10px] text-white/30 font-mono mt-1.5">
                {totalSolved} / {totalProblems} PATTERNS MASTERED
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="flex flex-wrap gap-2 mt-8 mb-4 border-b border-white/[0.05] pb-4">
          {domains.map(domain => (
            <button
              key={domain}
              onClick={() => setActiveTab(domain)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === domain 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-[#09090b] text-white/50 border border-white/[0.05] hover:bg-white/[0.02] hover:text-white/80'
              }`}
            >
              {domain}
            </button>
          ))}
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {filteredCategories.length === 0 ? (
            <div className="col-span-full py-12 text-center text-white/40 border border-dashed border-white/[0.1] rounded-2xl">
              No categories found for this domain yet.
            </div>
          ) : (
            filteredCategories.map((category, idx) => {
              const catSolved = category.questions.filter(q => solvedProblems.has(q.id)).length;
            const catTotal = category.questions.length;
            const catProgress = Math.round((catSolved / catTotal) * 100);
            const isCompleted = catSolved === catTotal;

            return (
              <motion.div 
                key={category.category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`bg-[#09090b] border ${isCompleted ? 'border-emerald-500/30' : 'border-white/[0.08]'} rounded-2xl overflow-hidden`}
              >
                {/* Category Header */}
                <div className="p-5 border-b border-white/[0.04] bg-white/[0.01]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-white/90">{category.category}</h3>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/[0.05] text-white/40">
                      {catSolved}/{catTotal}
                    </span>
                  </div>
                  <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-400' : 'bg-emerald-500/50'}`}
                      style={{ width: `${catProgress}%` }}
                    />
                  </div>
                </div>

                {/* Question List */}
                <div className="p-2 space-y-0.5">
                  {category.questions.map((q) => {
                    const isSolved = solvedProblems.has(q.id);
                    return (
                      <div 
                        key={q.id}
                        onClick={() => toggleProblem(q.id)}
                        className="group flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] cursor-pointer transition-colors"
                      >
                        {/* Checkbox */}
                        <div className={`w-5 h-5 shrink-0 rounded flex items-center justify-center border transition-all ${
                          isSolved 
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
                            : 'bg-white/[0.02] border-white/[0.1] text-transparent group-hover:border-white/[0.2]'
                        }`}>
                          <Check size={12} strokeWidth={3} />
                        </div>

                        {/* Title & Difficulty */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm truncate transition-colors ${
                            isSolved ? 'text-white/40 line-through' : 'text-white/80 group-hover:text-white'
                          }`}>
                            {q.title}
                          </p>
                        </div>

                        {/* Badges */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                            q.difficulty === 'Easy' ? 'text-emerald-400 bg-emerald-400/10' :
                            q.difficulty === 'Medium' ? 'text-amber-400 bg-amber-400/10' :
                            'text-red-400 bg-red-400/10'
                          }`}>
                            {q.difficulty}
                          </span>
                          
                          <a 
                            href={q.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded text-white/20 hover:text-white/60 hover:bg-white/[0.05] transition-colors"
                          >
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
            })
          )}
        </div>
      </div>
    </div>
  );
}
