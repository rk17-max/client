import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  Brain,
  Target,
  Activity,
  FileText,
  Mic,
  TrendingUp,
  Zap,
  ChevronRight,
  Terminal,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import Navbar from "./Navbar";
import { useAuth } from "../context/AuthContext";

// ─── Animation Variants ──────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// ─── Static mock telemetry logs (in real app, these come from backend) ───────
const MOCK_LOGS = [
  { time: "10:42 AM", source: "SYSTEM",    color: "text-cyan-400",   msg: "Resume parsed. Gap detected in Distributed Caching." },
  { time: "09:15 AM", source: "AI_MENTOR", color: "text-emerald-400",msg: "Mock interview completed. Arrays score +12%." },
  { time: "08:53 AM", source: "SYSTEM",    color: "text-cyan-400",   msg: "Skill Matrix recalibrated against Amazon bar-raiser ontology." },
  { time: "Yesterday", source: "AI_MENTOR",color: "text-emerald-400",msg: "System Design session: Weak signal in Consistent Hashing." },
  { time: "Yesterday", source: "SYSTEM",   color: "text-violet-400", msg: "Global percentile updated → Top 15% cohort." },
  { time: "2d ago",   source: "SYSTEM",    color: "text-cyan-400",   msg: "Resume v2 uploaded. Delta score: +8 points." },
];

// ─── Helper: readiness badge color ────────────────────────────
const readinessColor = (score) => {
  if (score >= 80) return { text: "text-emerald-400", glow: "shadow-emerald-500/30", border: "border-emerald-500/30" };
  if (score >= 55) return { text: "text-cyan-400",    glow: "shadow-cyan-500/30",    border: "border-cyan-500/30" };
  return               { text: "text-amber-400",    glow: "shadow-amber-500/30",    border: "border-amber-500/30" };
};

// ─── Metric Card ──────────────────────────────────────────────
function MetricCard({ label, value, sub, accent = "emerald", icon: Icon, delay = 0 }) {
  const colors = {
    emerald: { val: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", glow: "shadow-emerald-500/10" },
    cyan:    { val: "text-cyan-400",    bg: "bg-cyan-500/10",    border: "border-cyan-500/20",    glow: "shadow-cyan-500/10" },
    violet:  { val: "text-violet-400",  bg: "bg-violet-500/10",  border: "border-violet-500/20",  glow: "shadow-violet-500/10" },
    amber:   { val: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20",   glow: "shadow-amber-500/10" },
  };
  const c = colors[accent];

  return (
    <motion.div
      variants={itemVariants}
      className={`relative p-5 rounded-2xl bg-black/50 backdrop-blur-xl border ${c.border} shadow-lg ${c.glow} overflow-hidden`}
    >
      {/* Corner accent */}
      <div className={`absolute top-0 right-0 w-16 h-16 ${c.bg} blur-2xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none`} />

      <div className="flex items-start justify-between gap-3">
        <div className={`p-2.5 rounded-xl ${c.bg} border ${c.border}`}>
          <Icon size={18} className={c.val} />
        </div>
        <span className={`text-[10px] font-mono ${c.val} bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full`}>
          LIVE
        </span>
      </div>

      <div className="mt-4">
        <div className={`text-3xl font-bold tracking-tight ${c.val}`}>{value}</div>
        <div className="text-sm text-white/80 font-medium mt-0.5">{label}</div>
        {sub && <div className="text-xs text-white/30 mt-1 font-mono">{sub}</div>}
      </div>
    </motion.div>
  );
}

// ─── Action Card ──────────────────────────────────────────────
function ActionCard({ icon: Icon, title, sub, accent = false, badge, onClick }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`relative p-6 rounded-2xl backdrop-blur-xl border cursor-pointer transition-all duration-300 group overflow-hidden
        ${accent
          ? "bg-emerald-950/30 border-emerald-500/30 hover:border-emerald-400/60 shadow-emerald-500/10 shadow-lg"
          : "bg-black/40 border-white/[0.08] hover:border-white/20"
        }`}
    >
      {/* Glow blob on hover */}
      {accent && (
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl" />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className={`p-3 rounded-xl border transition-colors duration-300
          ${accent
            ? "bg-emerald-500/15 border-emerald-500/30 group-hover:bg-emerald-500/25"
            : "bg-white/[0.04] border-white/[0.08] group-hover:border-white/20"
          }`}
        >
          <Icon size={22} className={accent ? "text-emerald-400" : "text-white/60 group-hover:text-white/90 transition-colors"} />
        </div>

        {badge && (
          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 tracking-widest">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-5">
        <div className="flex items-center gap-2">
          <h3 className={`font-semibold text-base transition-colors duration-300 ${accent ? "text-white" : "text-white/80 group-hover:text-white"}`}>
            {title}
          </h3>
          <ArrowUpRight size={14} className="text-white/20 group-hover:text-white/60 transition-colors duration-300 translate-x-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <p className="text-xs text-white/40 mt-1.5 leading-relaxed">{sub}</p>
      </div>
    </motion.div>
  );
}

// ─── Readiness Score Ring ─────────────────────────────────────
function ReadinessRing({ score }) {
  const c = readinessColor(score);
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-24 h-24 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
        {/* Track */}
        <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        {/* Progress */}
        <motion.circle
          cx="44" cy="44" r={r}
          fill="none"
          stroke={score >= 80 ? "#10b981" : score >= 55 ? "#06b6d4" : "#f59e0b"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-xl font-bold font-mono ${c.text}`}>{score}%</span>
      </div>
    </div>
  );
}

// ─── Terminal Log Line ────────────────────────────────────────
function LogLine({ time, source, color, msg, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex gap-3 text-[11px] font-mono py-1.5 border-b border-white/[0.04] last:border-0"
    >
      <span className="text-white/20 shrink-0 w-16">{time}</span>
      <span className={`shrink-0 w-20 ${color}`}>[{source}]</span>
      <span className="text-white/50">{msg}</span>
    </motion.div>
  );
}

// ─── Calibration Banner ───────────────────────────────────────
function CalibrationBanner({ user, navigate }) {
  const missing = [];
  if (!user?.university) missing.push("University");
  if (!user?.targetRole) missing.push("Target Role");
  if (!user?.cgpa) missing.push("CGPA");

  if (missing.length === 0) return null;

  return (
    <motion.div
      variants={itemVariants}
      className="p-4 rounded-xl bg-amber-500/[0.06] border border-amber-500/20 flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3">
        <AlertCircle size={16} className="text-amber-400 shrink-0" />
        <div className="text-xs text-amber-200/70">
          <span className="text-amber-400 font-semibold">Calibration Required: </span>
          Your profile is missing <span className="text-amber-300">{missing.join(", ")}</span>. Fill these to unlock precision AI targeting.
        </div>
      </div>
      <button
        onClick={() => navigate("/Profile")}
        className="shrink-0 text-[11px] font-mono text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-lg hover:bg-amber-500/10 transition-colors"
      >
        CALIBRATE →
      </button>
    </motion.div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────
export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mock stats (replace with real API calls later)
  const stats = {
    readiness: 65,
    resumeCount: 3,
    interviewCount: 12,
    percentile: 15,
  };

  const c = readinessColor(stats.readiness);
  const firstName = user?.fullName?.split(" ")[0] || "Operator";

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#09090b] text-white font-sans pb-24 relative overflow-x-hidden">

        {/* Ambient Orbs */}
        <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/[0.04] blur-[140px] rounded-full pointer-events-none" />
        <div className="fixed top-1/3 right-0 w-[500px] h-[500px] bg-cyan-500/[0.04] blur-[120px] rounded-full pointer-events-none" />
        <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-violet-500/[0.03] blur-[100px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">

            {/* ── Header ─────────────────────────────────── */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full tracking-widest">
                    OPERATOR_CONTROL_CENTER
                  </span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">
                  Welcome back,{" "}
                  <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    {firstName}.
                  </span>
                </h1>
                <p className="text-sm text-white/40 mt-1 font-mono">
                  Target Vector:{" "}
                  <span className="text-cyan-400">{user?.targetRole || "Undefined — calibrate profile"}</span>
                </p>
              </div>

              {/* Readiness Ring */}
              <div className={`flex items-center gap-4 p-4 rounded-2xl border ${c.border} bg-black/40 backdrop-blur-xl`}>
                <ReadinessRing score={stats.readiness} />
                <div>
                  <div className="text-xs text-white/30 font-mono">READINESS SCORE</div>
                  <div className={`text-lg font-bold ${c.text}`}>Signal Fidelity</div>
                  <div className="text-xs text-white/40 mt-0.5">Updated today</div>
                </div>
              </div>
            </motion.div>

            {/* ── Calibration Banner ─────────────────────── */}
            <CalibrationBanner user={user} navigate={navigate} />

            {/* ── Metrics Grid ───────────────────────────── */}
            <motion.div variants={containerVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard label="Readiness Score" value={`${stats.readiness}%`} sub="Overall Signal Fidelity" accent="emerald" icon={TrendingUp} />
              <MetricCard label="Resumes Ingested" value={stats.resumeCount} sub="PDF → Telemetry runs" accent="cyan" icon={FileText} />
              <MetricCard label="AI Mock Interviews" value={stats.interviewCount} sub="Bar-raiser sessions" accent="violet" icon={Mic} />
              <MetricCard label="Global Percentile" value={`Top ${stats.percentile}%`} sub="Cohort ranking" accent="amber" icon={Zap} />
            </motion.div>

            {/* ── Quick Actions ──────────────────────────── */}
            <div>
              <motion.div variants={itemVariants} className="flex items-center gap-2 mb-4">
                <div className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-cyan-400" />
                <h2 className="text-sm font-semibold text-white/60 tracking-wide uppercase">Quick Actions</h2>
              </motion.div>

              <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <ActionCard
                  icon={UploadCloud}
                  title="Ingest Resume"
                  sub="Upload a PDF to run delta-analysis against FAANG bar-raiser standards."
                  badge="DELTA_SCAN"
                  onClick={() => navigate("/resume")}
                />
                <ActionCard
                  icon={Brain}
                  title="Bar-Raiser AI Mock"
                  sub="Adaptive DSA and system design interview targeting your resume weaknesses."
                  accent={true}
                  badge="AI_LIVE"
                  onClick={() => navigate("/interview")}
                />
                <ActionCard
                  icon={Target}
                  title="Skill Matrix"
                  sub="View your DSA, Aptitude, and System Design completion telemetry."
                  onClick={() => navigate("/skills")}
                />
              </motion.div>
            </div>

            {/* ── Bottom Grid: Activity + Status ─────────── */}
            <motion.div variants={containerVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Terminal Log */}
              <motion.div variants={itemVariants} className="lg:col-span-2 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/[0.08] overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06] bg-white/[0.01]">
                  <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-emerald-400" />
                    <span className="text-xs font-mono text-white/50">SYSTEM_TELEMETRY_STREAM</span>
                  </div>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                  </div>
                </div>

                <div className="p-5 space-y-0.5">
                  {MOCK_LOGS.map((log, i) => (
                    <LogLine key={i} {...log} delay={0.3 + i * 0.07} />
                  ))}
                </div>
              </motion.div>

              {/* Status Panel */}
              <motion.div variants={itemVariants} className="space-y-4">

                {/* Next Actions */}
                <div className="p-5 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/[0.08]">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity size={14} className="text-cyan-400" />
                    <span className="text-xs font-mono text-white/50">NEXT_PRIORITY_ACTIONS</span>
                  </div>

                  {[
                    { label: "Upload updated resume",   done: false, icon: UploadCloud },
                    { label: "Complete profile calibration", done: !!user?.university, icon: CheckCircle2 },
                    { label: "Run AI mock interview",   done: false, icon: Brain },
                    { label: "Review skill matrix gaps", done: false, icon: Target },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-2.5 border-b border-white/[0.04] last:border-0">
                      <item.icon
                        size={13}
                        className={item.done ? "text-emerald-400" : "text-white/20"}
                      />
                      <span className={`text-xs ${item.done ? "text-white/40 line-through" : "text-white/60"}`}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Session Info */}
                <div className="p-5 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/[0.08]">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={14} className="text-violet-400" />
                    <span className="text-xs font-mono text-white/50">SESSION_METADATA</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { k: "Operator",    v: user?.fullName || "—" },
                      { k: "Email",       v: user?.email || "—" },
                      { k: "University",  v: user?.university || "Not set" },
                      { k: "CGPA",        v: user?.cgpa ? `${user.cgpa} / 10` : "Not set" },
                    ].map(({ k, v }) => (
                      <div key={k} className="flex justify-between text-[11px] font-mono">
                        <span className="text-white/25">{k}</span>
                        <span className="text-white/60 truncate max-w-[120px] text-right">{v}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => navigate("/Profile")}
                    className="mt-4 w-full text-[11px] font-mono text-emerald-400 border border-emerald-500/20 py-1.5 rounded-lg hover:bg-emerald-500/10 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>EDIT PROFILE</span>
                    <ChevronRight size={11} />
                  </button>
                </div>
              </motion.div>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </>
  );
}
