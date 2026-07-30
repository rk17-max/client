import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardList, CheckCircle2, Clock, Play, Code2, AlertTriangle, ArrowRight } from "lucide-react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { useAuth } from "../context/AuthContext";

export default function Assignments() {
  const { user, loading } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await axios.get("http://localhost:5000/user/homework/all", { withCredentials: true });
        if (res.data.success) {
          setAssignments(res.data.assignments);
        }
      } catch (err) {
        console.error("Failed to fetch assignments:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (user) fetchAssignments();
  }, [user]);

  // Framer motion variants
  const containerVar = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVar = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white font-sans">
      <Navbar />

      <main className="max-w-[1000px] mx-auto px-5 py-8 pb-16">
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ClipboardList size={18} className="text-emerald-400" />
              <span className="font-mono text-xs text-emerald-400/80 tracking-widest uppercase">Mission Log</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
              Assignments Dashboard
            </h1>
            <p className="text-sm text-white/40 mt-1">Review your AI Mentor homework history and pending missions.</p>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-center justify-center px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <span className="text-2xl font-bold font-mono text-emerald-400">
                {assignments.filter(a => a.status === "passed").length}
              </span>
              <span className="text-[10px] uppercase tracking-widest font-mono text-emerald-400/60">Passed</span>
            </div>
            <div className="flex flex-col items-center justify-center px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <span className="text-2xl font-bold font-mono text-amber-400">
                {assignments.filter(a => a.status === "pending").length}
              </span>
              <span className="text-[10px] uppercase tracking-widest font-mono text-amber-400/60">Pending</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin text-emerald-400">
              <Clock size={32} />
            </div>
          </div>
        ) : assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white/[0.02] border border-white/[0.05] rounded-2xl">
            <AlertTriangle size={48} className="text-white/20 mb-4" />
            <h3 className="text-lg font-bold text-white/80">No Missions Assigned</h3>
            <p className="text-sm text-white/40 mb-6 text-center max-w-sm mt-2">
              You haven't requested any homework yet. Head over to the Bar-Raiser AI to start your training.
            </p>
            <button 
              onClick={() => navigate('/ai')}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm rounded-xl transition-all"
            >
              Start Training <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <motion.div variants={containerVar} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((assignment) => (
              <motion.div 
                key={assignment._id}
                variants={itemVar}
                className={`flex flex-col p-5 rounded-2xl border transition-all duration-300 hover:shadow-lg ${
                  assignment.status === "passed" 
                    ? "bg-emerald-500/[0.02] border-emerald-500/20 hover:border-emerald-500/40 hover:shadow-emerald-500/5"
                    : "bg-amber-500/[0.02] border-amber-500/20 hover:border-amber-500/40 hover:shadow-amber-500/5"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2.5 py-1 rounded-md text-[10px] font-bold font-mono tracking-wider border flex items-center gap-1.5 ${
                    assignment.status === "passed"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  }`}>
                    {assignment.status === "passed" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                    {assignment.status.toUpperCase()}
                  </div>
                  <div className="text-[10px] text-white/30 font-mono">
                    {new Date(assignment.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 text-white/50">
                    <Code2 size={14} />
                    <span className="text-xs font-semibold uppercase tracking-widest">Mission Brief</span>
                  </div>
                  <div className="prose prose-invert prose-sm max-w-none text-white/80 line-clamp-3 mb-4">
                    <ReactMarkdown>{assignment.problemStatement}</ReactMarkdown>
                  </div>
                </div>

                {assignment.status === "pending" && (
                  <button 
                    onClick={() => navigate('/ai')}
                    className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-xl transition-all text-sm font-bold tracking-wide"
                  >
                    <Play size={16} fill="currentColor" />
                    SOLVE IN ARENA
                  </button>
                )}
                {assignment.status === "passed" && (
                  <div className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-500/5 text-emerald-500/50 border border-emerald-500/10 rounded-xl text-sm font-bold tracking-wide">
                    <CheckCircle2 size={16} />
                    COMPLETED
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
