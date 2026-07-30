import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  CheckCircle2, AlertTriangle, XCircle, ChevronRight,
  Brain, Cpu, Layers, Activity, Target, Zap,
  TrendingUp, TrendingDown, BarChart2, Clock,
  BookOpen, Network, Shield, Lock, Loader2, Calculator
} from "lucide-react";
import { useAuth } from "../context/AuthContext"; // Import your AuthContext
import Navbar from "./Navbar";
import axios from "axios";

// ─────────────────────────────────────────────────────────
// STATIC CONFIG
// ─────────────────────────────────────────────────────────

const TABS = [
  { id: "dsa",          label: "DSA",            icon: Brain,   color: "#10b981", abbr: "Data Structures & Algorithms" },
  { id: "systemDesign", label: "System Design",  icon: Network, color: "#06b6d4", abbr: "Distributed Systems Architecture" },
  { id: "coreCS",       label: "Core CS",        icon: Cpu,     color: "#8b5cf6", abbr: "Operating Systems & Internals" },
  { id: "logicalReasoning", label: "Reasoning",  icon: Brain,   color: "#f59e0b", abbr: "Logical & Analytical Reasoning" },
  { id: "aptitude",     label: "Aptitude",       icon: Calculator, color: "#ec4899", abbr: "Quantitative Aptitude" },
];

const STATUS_MAP = {
  mastered: {
    label:  "Mastered",
    icon:   CheckCircle2,
    color:  "#10b981",
    bg:     "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    bar:    "#10b981",
  },
  pending: {
    label:  "Pending",
    icon:   AlertTriangle,
    color:  "#f59e0b",
    bg:     "rgba(245,158,11,0.07)",
    border: "rgba(245,158,11,0.22)",
    bar:    "#f59e0b",
  },
  gap: {
    label:  "Gap",
    icon:   XCircle,
    color:  "#ef4444",
    bg:     "rgba(239,68,68,0.07)",
    border: "rgba(239,68,68,0.22)",
    bar:    "#ef4444",
  },
};

const DOMAIN_LABEL_MAP = {
  dsa:          "DSA",
  systemDesign: "System Design",
  coreCS:       "Core CS",
  logicalReasoning: "Logical Reasoning",
  aptitude:     "Aptitude",
};

// ─────────────────────────────────────────────────────────
// FRAMER VARIANTS
// ─────────────────────────────────────────────────────────

const containerVar = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const itemVar = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// ─────────────────────────────────────────────────────────
// AMBIENT ORBS
// ─────────────────────────────────────────────────────────

function AmbientOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      <div className="absolute -top-48 -left-40 w-[580px] h-[580px] rounded-full"
        style={{ background: "radial-gradient(circle,rgba(16,185,129,0.07) 0%,transparent 70%)", filter: "blur(80px)" }} />
      <div className="absolute top-1/2 -right-48 w-[500px] h-[500px] rounded-full"
        style={{ background: "radial-gradient(circle,rgba(6,182,212,0.065) 0%,transparent 70%)", filter: "blur(80px)" }} />
      <div className="absolute -bottom-40 left-1/3 w-[460px] h-[340px] rounded-full"
        style={{ background: "radial-gradient(ellipse,rgba(139,92,246,0.06) 0%,transparent 70%)", filter: "blur(80px)" }} />
      <div className="absolute inset-0 opacity-[0.018]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "52px 52px" }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// MINI ARC (used in metric card)
// ─────────────────────────────────────────────────────────

function MiniArc({ pct, color, size = 52 }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });
  const R      = (size - 6) / 2;
  const circ   = 2 * Math.PI * R;
  const SPAN   = 240;
  const dash   = circ * (SPAN / 360);
  const gap    = circ - dash;
  const off    = dash - ((pct || 0) / 100) * dash; // Fallback to 0

  return (
    <div ref={ref} className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ transform: "rotate(150deg)" }}>
        <defs>
          <filter id={`arc-glow-${color.replace("#","")}`}>
            <feGaussianBlur stdDeviation="1.8" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx={size/2} cy={size/2} r={R} fill="none"
          stroke="rgba(255,255,255,0.05)" strokeWidth="4.5"
          strokeDasharray={`${dash} ${gap}`} strokeLinecap="round" />
        <motion.circle cx={size/2} cy={size/2} r={R} fill="none" stroke={color} strokeWidth="4.5"
          strokeLinecap="round"
          style={{ strokeDasharray: `${dash} ${gap}`, filter: `url(#arc-glow-${color.replace("#","")})` }}
          initial={{ strokeDashoffset: dash }}
          animate={inView ? { strokeDashoffset: off } : { strokeDashoffset: dash }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-bold text-[13px] tabular-nums" style={{ color, textShadow: `0 0 10px ${color}80` }}>
          {pct || 0}%
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// METRIC CARD
// ─────────────────────────────────────────────────────────

function MetricCard({ label, sub, color, border, glow, children }) {
  return (
    <motion.div variants={itemVar} whileHover={{ y: -2, scale: 1.01 }} transition={{ duration: 0.16 }}
      className="relative rounded-2xl border p-4 overflow-hidden flex flex-col gap-2"
      style={{ borderColor: border, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(20px)" }}>
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 70%)` }} />
      <div className="relative z-10">
        <div className="font-mono text-[9.5px] text-white/25 tracking-widest uppercase mb-0.5">{label}</div>
        <div className="text-[11px] text-white/20">{sub}</div>
      </div>
      <div className="relative z-10">{children}</div>
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg,transparent,${color}30,transparent)` }} />
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
// DOMAIN COVERAGE MINI-BAR (inside tab header)
// ─────────────────────────────────────────────────────────

function DomainCoverage({ topics, color }) {
  if (!topics || topics.length === 0) return null; // Safe fallback

  const statusCounts = topics.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});
  const total = topics.length;
  // Fallback to weight or default to 0 if the AI didn't provide a weight
  const avg = Math.round(topics.reduce((s, t) => s + (t.weight || 0), 0) / total);

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden flex">
        {["mastered","pending","gap"].map(s => {
          const w = ((statusCounts[s] || 0) / total) * 100;
          return (
            <div key={s} style={{ width: `${w}%`, background: STATUS_MAP[s].bar, transition: "width 0.6s ease" }} />
          );
        })}
      </div>
      <span className="font-mono text-[10px] font-bold tabular-nums" style={{ color, minWidth: 32 }}>{avg}%</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// WEIGHT BAR — animated horizontal fill
// ─────────────────────────────────────────────────────────

function WeightBar({ pct, color, delay = 0 }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref} className="h-0.5 rounded-full bg-white/[0.05] overflow-hidden">
      <motion.div className="h-full rounded-full"
        style={{ background: color, boxShadow: `0 0 5px ${color}60` }}
        initial={{ width: 0 }}
        animate={inView ? { width: `${pct || 0}%` } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: delay * 0.04 }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// STATUS BADGE
// ─────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg  = STATUS_MAP[status] || STATUS_MAP["pending"]; // Fallback if AI gives weird string
  const Icon = cfg.icon;
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border"
      style={{ background: cfg.bg, borderColor: cfg.border }}>
      <Icon size={11} style={{ color: cfg.color }} />
      <span className="font-mono text-[10px] font-bold tracking-wider" style={{ color: cfg.color }}>
        {cfg.label.toUpperCase()}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// TOPIC CARD
// ─────────────────────────────────────────────────────────

function TopicCard({ topic, index, domainColor }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_MAP[topic.status] || STATUS_MAP["pending"];

  return (
    <motion.div variants={itemVar}
      className="rounded-xl border transition-all duration-200 overflow-hidden"
      style={{
        borderColor:    expanded ? cfg.border : "rgba(255,255,255,0.06)",
        background:     "rgba(0,0,0,0.40)",
        backdropFilter: "blur(16px)",
      }}
      whileHover={{ borderColor: cfg.border }}
    >
      {/* card header — always visible */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full text-left px-4 py-3.5 flex flex-col gap-2.5"
      >
        {/* top row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {/* index chip */}
            <span className="font-mono text-[10px] text-white/18 flex-shrink-0 tabular-nums w-5">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-[13px] font-semibold text-white/80 tracking-tight truncate">{topic.topic}</span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <StatusBadge status={topic.status} />
            <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronRight size={13} className="text-white/20" />
            </motion.div>
          </div>
        </div>

        {/* weight bar + score - Safe fallback if AI doesn't return weight */}
        <div className="flex items-center gap-3 pl-7">
          <div className="flex-1">
            <WeightBar pct={topic.weight || (topic.status === 'mastered' ? 90 : topic.status === 'gap' ? 30 : 60)} color={cfg.bar} delay={index} />
          </div>
          <span className="font-mono text-[10px] tabular-nums font-bold flex-shrink-0"
            style={{ color: cfg.color }}>{topic.weight || (topic.status === 'mastered' ? 90 : topic.status === 'gap' ? 30 : 60)}%</span>
        </div>

        {/* tags - Safe fallback if AI forgets to send tags array */}
        {topic.tags && topic.tags.length > 0 && (
           <div className="flex gap-1.5 pl-7 flex-wrap mt-2">
            {topic.tags.map(tag => (
              <span key={tag}
                className="font-mono text-[9.5px] px-2 py-0.5 rounded-md border border-white/[0.07] bg-white/[0.02] text-white/28">
                {tag}
              </span>
            ))}
          </div>
        )}
      </button>

      {/* expanded reasoning panel */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0">
              <div className="rounded-lg border border-white/[0.06] px-4 py-3"
                style={{ background: "rgba(255,255,255,0.015)" }}>
                {/* reasoning header */}
                <div className="flex items-center gap-2 mb-2">
                  <Brain size={11} className="text-white/22 flex-shrink-0" />
                  <span className="font-mono text-[9.5px] text-white/22 tracking-widest uppercase">AI Reasoning</span>
                  <div className="flex-1 h-px bg-white/[0.05]" />
                </div>
                {/* reasoning body — terminal output style */}
                <p className="text-[12px] text-white/45 leading-[1.75] font-mono"
                  style={{ whiteSpace: "pre-wrap" }}>
                  {topic.reasoning}
                </p>

                {/* action nudge for gaps */}
                {(topic.status === "gap" || topic.status === "pending") && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="flex items-center gap-2 mt-3 pt-3 border-t border-white/[0.05]">
                    <Zap size={11} className="text-amber-400/60 flex-shrink-0" />
                    <span className="text-[11px] text-amber-400/55">
                      {topic.status === "gap"
                        ? "Prioritize this for next Bar-Raiser session."
                        : "Recommended: 2–3 targeted practice sessions."}
                    </span>
                    <button className="ml-auto flex items-center gap-1 text-[11px] text-white/30 hover:text-white/55 transition-colors font-mono">
                      Start Session <ChevronRight size={10} />
                    </button>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
// DOMAIN STATUS SUMMARY — counts per status
// ─────────────────────────────────────────────────────────

function DomainSummary({ topics }) {
  if (!topics || topics.length === 0) return null;
  const counts = topics.reduce((a, t) => { a[t.status] = (a[t.status] || 0) + 1; return a; }, {});
  
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {["mastered", "pending", "gap"].map(s => (
        counts[s] ? (
          <div key={s} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border"
            style={{ background: STATUS_MAP[s].bg, borderColor: STATUS_MAP[s].border }}>
            {(() => { const I = STATUS_MAP[s].icon; return <I size={11} style={{ color: STATUS_MAP[s].color }} />; })()}
            <span className="font-mono text-[10px] font-bold" style={{ color: STATUS_MAP[s].color }}>
              {counts[s]} {STATUS_MAP[s].label}
            </span>
          </div>
        ) : null
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────

export default function SkillMatrix() {
  const [activeTab, setActiveTab] = useState("dsa");
  const [isRecalibrating, setIsRecalibrating] = useState(false);
  const { user, loading, refreshUser } = useAuth(); // Hook into your global state!

  const handleRecalibrate = async () => {
    setIsRecalibrating(true);
    try {
      const res = await axios.post("http://localhost:5000/user/recalibrate", {}, { withCredentials: true });
      if (res.data.success) {
        await refreshUser();
      }
    } catch (err) {
      console.error("Recalibrate Error:", err);
      alert(err.response?.data?.message || "Failed to recalibrate AI");
    } finally {
      setIsRecalibrating(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center flex-col gap-4">
        <Loader2 size={32} className="animate-spin text-emerald-400" />
        <span className="font-mono text-xs text-white/40 tracking-widest uppercase">Fetching Telemetry...</span>
      </div>
    );
  }

  // Graceful fallback if the AI hasn't run yet or skillMatrix is empty
  if (!user.skillMatrix || !user.skillMatrix.dsa) {
    return (
       <div className="min-h-screen bg-[#09090b] flex flex-col">
          <Navbar />
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
             <div className="p-4 rounded-xl bg-amber-500/[0.08] border border-amber-500/20 text-center max-w-md">
                 <AlertTriangle size={32} className="text-amber-400 mx-auto mb-3" />
                 <h2 className="text-white font-bold mb-1">Matrix Not Initialized</h2>
                 <p className="text-sm text-white/50">Please upload your resume to trigger the AI Delta Analysis and generate your personalized skill matrix.</p>
             </div>
          </div>
       </div>
    )
  }

  const { skillMatrix, readinessScore, gapsFound, weakestDomain, yoeDetected, targetRole } = user;
  
  // Ensure we safely extract active topics, defaulting to empty array if AI missed a domain
  const activeTopics  = skillMatrix[activeTab] || [];
  const activeCfg     = TABS.find(t => t.id === activeTab);
  
  // Safe calculation for average coverage
  const averageCoverage = activeTopics.length > 0 
      ? Math.round(activeTopics.reduce((s, t) => s + (t.weight || (t.status === 'mastered'? 90 : t.status === 'gap'? 30 : 60)), 0) / activeTopics.length)
      : 0;

  return (
    <div className="min-h-screen bg-[#09090b] text-white relative" style={{ fontFamily: "Inter, sans-serif" }}>
      <AmbientOrbs />

      <Navbar />

      <main className="relative z-10 max-w-[1040px] mx-auto px-5 py-8 pb-16">
        <motion.div variants={containerVar} initial="hidden" animate="show" className="flex flex-col gap-7">

          {/* ── PAGE HEADER ── */}
          <motion.div variants={itemVar} className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"
                  style={{ boxShadow: "0 0 7px rgba(16,185,129,0.9)" }} />
                <span className="font-mono text-[10.5px] text-emerald-400/65 tracking-widest uppercase">Operator Skill Matrix</span>
              </div>
              <h1 className="text-[24px] font-bold tracking-tight mb-1.5"
                style={{ background: "linear-gradient(180deg,#fff 0%,rgba(255,255,255,0.45) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                AI-Calibrated FAANG Readiness.
              </h1>
              <p className="text-[13px] text-white/30 leading-snug max-w-md">
                Baseline generated from resume telemetry against&nbsp;
                <span className="text-white/50 font-medium">{targetRole || "target"}</span> bar-raiser standards.
              </p>
            </div>
            <button 
              onClick={handleRecalibrate}
              disabled={isRecalibrating}
              className="group flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all self-start cursor-pointer"
              style={{ backdropFilter: "blur(12px)", boxShadow: "0 0 15px rgba(16,185,129,0.1)" }}>
              {isRecalibrating ? (
                <Loader2 size={12} className="text-emerald-400 animate-spin" />
              ) : (
                <Activity size={12} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              )}
              <span className="font-mono text-[11px] text-emerald-400/90 font-semibold tracking-wide">
                {isRecalibrating ? "RECALIBRATING..." : "RE-CALIBRATE AI"}
              </span>
            </button>
          </motion.div>

          {/* ── METRICS GRID ── */}
          <motion.div variants={containerVar}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3">

            <MetricCard label="Readiness Score" sub="Overall signal fidelity"
              color="#10b981" border="rgba(16,185,129,0.18)" glow="rgba(16,185,129,0.12)">
              <div className="flex items-center gap-3">
                <MiniArc pct={readinessScore || 0} color="#10b981" />
                <div>
                  <div className="text-[10px] text-white/25 font-mono mb-0.5">vs. Target bar</div>
                  <div className="flex items-center gap-1">
                    <TrendingUp size={11} className="text-emerald-400" />
                    <span className="text-[11px] text-emerald-400/70 font-mono">Calibrated</span>
                  </div>
                </div>
              </div>
            </MetricCard>

            <MetricCard label="Gaps Detected" sub="Requires prioritized focus"
              color="#f59e0b" border="rgba(245,158,11,0.18)" glow="rgba(245,158,11,0.10)">
              <div className="flex items-end gap-2">
                <span className="text-[36px] font-bold leading-none tabular-nums"
                  style={{ color: "#f59e0b", textShadow: "0 0 14px rgba(245,158,11,0.55)" }}>
                  {gapsFound || 0}
                </span>
                <div className="mb-1.5">
                  <div className="text-[10px] text-white/22 font-mono">critical</div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <TrendingDown size={11} className="text-red-400/60" />
                    <span className="text-[11px] text-red-400/55 font-mono">High pri.</span>
                  </div>
                </div>
              </div>
            </MetricCard>

            <MetricCard label="Weakest Domain" sub="Needs immediate attention"
              color="#8b5cf6" border="rgba(139,92,246,0.18)" glow="rgba(139,92,246,0.10)">
              <div>
                <div className="text-[18px] font-bold leading-tight tracking-tight"
                  style={{ color: "#8b5cf6", textShadow: "0 0 14px rgba(139,92,246,0.5)" }}>
                  {DOMAIN_LABEL_MAP[weakestDomain] || "Unknown"}
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  <AlertTriangle size={10} className="text-amber-400/60" />
                  <span className="font-mono text-[10px] text-amber-400/55">Priority Domain</span>
                </div>
              </div>
            </MetricCard>

            <MetricCard label="Experience Level" sub="From resume signal"
              color="#06b6d4" border="rgba(6,182,212,0.18)" glow="rgba(6,182,212,0.10)">
              <div>
                <div className="text-[32px] font-bold leading-none tabular-nums"
                  style={{ color: "#06b6d4", textShadow: "0 0 14px rgba(6,182,212,0.55)" }}>
                  {yoeDetected || 0}
                  <span className="text-[14px] font-normal text-white/28 ml-1.5">yrs</span>
                </div>
                <div className="font-mono text-[10px] text-white/22 mt-1.5">AI Estimation</div>
              </div>
            </MetricCard>

          </motion.div>

          {/* ── TAB BAR ── */}
          <motion.div variants={itemVar}
            className="rounded-2xl border border-white/[0.08] overflow-hidden"
            style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(20px)" }}>

            {/* tab strip */}
            <div className="flex border-b border-white/[0.07] relative">
              {TABS.map(tab => {
                const topics  = skillMatrix[tab.id] || [];
                const isActive = activeTab === tab.id;
                const Icon     = tab.icon;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className="relative flex-1 flex flex-col gap-0 px-4 py-4 text-left transition-colors duration-200 outline-none group"
                    style={{ borderRight: "1px solid rgba(255,255,255,0.05)" }}>

                    {/* active indicator line */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div layoutId="tab-indicator"
                          className="absolute bottom-0 left-0 right-0 h-0.5"
                          style={{ background: `linear-gradient(90deg, transparent, ${tab.color}, transparent)` }}
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        />
                      )}
                    </AnimatePresence>

                    {/* active bg */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div layoutId="tab-bg"
                          className="absolute inset-0 pointer-events-none"
                          style={{ background: `${tab.color}07` }}
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        />
                      )}
                    </AnimatePresence>

                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon size={13} style={{ color: isActive ? tab.color : "rgba(255,255,255,0.22)" }} />
                        <span className={`text-[13px] font-semibold tracking-tight transition-colors duration-200 ${isActive ? "text-white/90" : "text-white/35"}`}>
                          {tab.label}
                        </span>
                        <span className="ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded-md border border-white/[0.07] bg-white/[0.02]"
                          style={{ color: "rgba(255,255,255,0.22)" }}>
                          {topics.length}
                        </span>
                      </div>
                      <DomainCoverage topics={topics} color={tab.color} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* tab content */}
            <div className="p-5">

              {/* domain header */}
              <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                <div>
                  <div className="font-mono text-[9.5px] tracking-widest uppercase mb-1" style={{ color: activeCfg.color }}>
                    {activeCfg.abbr}
                  </div>
                  <DomainSummary topics={activeTopics} />
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02]">
                  <BarChart2 size={12} className="text-white/22" />
                  <span className="font-mono text-[10px] text-white/30 tracking-wider">
                    Avg&nbsp;
                    <span className="font-bold" style={{ color: activeCfg.color }}>
                      {averageCoverage}%
                    </span>
                    &nbsp;coverage
                  </span>
                </div>
              </div>

              {/* topic cards */}
              <AnimatePresence mode="wait">
                <motion.div key={activeTab} variants={containerVar} initial="hidden" animate="show" exit="exit"
                  className="flex flex-col gap-3">
                  {activeTopics.length > 0 ? (
                      activeTopics.map((topic, i) => (
                        <TopicCard key={topic.topic || i} topic={topic} index={i} domainColor={activeCfg.color} />
                      ))
                  ) : (
                     <div className="p-6 text-center text-white/30 font-mono text-sm border border-dashed border-white/10 rounded-xl">
                        No telemetry found for {activeCfg.label}
                     </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ── BOTTOM STATUS BAR ── */}
          <motion.div variants={itemVar}
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.012] flex-wrap"
            style={{ backdropFilter: "blur(12px)" }}>
            <div className="flex items-center gap-4 flex-wrap">
              {[
                { label: "Matrix Engine", status: "ONLINE",  color: "#10b981" },
                { label: "Gap API",       status: "ONLINE",  color: "#10b981" },
                { label: "Target Bar",    status: targetRole || "SDE",   color: "#06b6d4" },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-white/22">{s.label}</span>
                  <span className="font-mono text-[10px] font-bold" style={{ color: s.color }}>{s.status}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <Shield size={10} className="text-white/18" />
              <span className="font-mono text-[10px] text-white/18 tracking-widest">NEXTNODE · SKILL TELEMETRY v1.0</span>
            </div>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
}