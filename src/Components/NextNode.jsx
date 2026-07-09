import { useState, useEffect, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";



import Signup from "./Signup";
import {
  Upload, Target, Brain, Mic, BarChart3, Activity,
  ChevronRight, ArrowRight, Cpu, Zap, GitBranch,
  Shield, Code2, Layers, Terminal, CircleDot,
  ExternalLink, Star, TrendingUp, CheckCircle2,
  Server, Database, Cloud, Box
} from "lucide-react";

// ─────────────────────────────────────────
// STATIC DATA
// ─────────────────────────────────────────

const ANNOUNCEMENT = "✨ NextNode v1.0 Engine is live — Graded by algorithms, built for engineers.";

const NAV = [
  { label: "Architecture", href: "#architecture" },
  { label: "Modules", href: "#modules" },
  { label: "Stack", href: "#stack" },
  { label: "Docs", href: "#" },
];

const HERO_STATS = [
  { val: "2,400+", lbl: "Resumes Processed" },
  { val: "94%", lbl: "Offer Rate (90d)" },
  { val: "↓38%", lbl: "Avg. Prep Time" },
];

const TERMINAL_LINES = [
  { t: "comment", s: "# NextNode Evaluation Engine v1.0" },
  { t: "gap" },
  { t: "method", s: "POST", rest: " /api/v1/sessions/evaluate" },
  { t: "header", s: "Content-Type: ", rest: "application/json" },
  { t: "header", s: "Authorization: ", rest: "Bearer sk-nn-••••••••••••3f9a" },
  { t: "gap" },
  { t: "brace", s: "{" },
  { t: "field", s: '  "resume_id":', rest: ' "rsm_8f3k2pq9",' },
  { t: "field", s: '  "targets":', rest: ' ["amazon", "microsoft"],' },
  { t: "field", s: '  "mode":', rest: ' "bar_raiser_strict",' },
  { t: "field", s: '  "depth":', rest: ' 5' },
  { t: "brace", s: "}" },
  { t: "divider", s: "───────────────────────────────" },
  { t: "status", s: "← HTTP 200 OK", rest: "  142ms · 3 hops" },
  { t: "gap" },
  { t: "json", s: "{" },
  { t: "json", s: '  "session_id": "ses_9x7w1qa2",' },
  { t: "json", s: '  "readiness_pct": 74,' },
  { t: "json", s: '  "gaps_detected": 5,' },
  { t: "json", s: '  "weakest_domain": "system_design",' },
  { t: "json", s: '  "next_step": "interview_loop"' },
  { t: "json", s: "}" },
];

const SKILL_BARS = [
  { label: "System Design", pct: 58, color: "#06b6d4" },
  { label: "DSA Patterns", pct: 72, color: "#10b981" },
  { label: "Behavioral", pct: 89, color: "#8b5cf6" },
  { label: "LLD / OOP", pct: 63, color: "#f59e0b" },
];

const BENTO = [
  {
    id: "ingestion",
    col: "lg:col-span-2",
    icon: Upload,
    tag: "MODULE 01",
    tagColor: "emerald",
    title: "AI Ingestion Pipeline",
    desc: "PDF resume parsed into structured JSON telemetry. Skills, tenure, stack footprint, gap signals — every token extracted, normalized, and versioned into the candidate graph.",
    extra: "snippet",
    snippet: '{ "skills": ["React","Node","AWS"], "yoe": 3.2,\n  "signal_strength": 0.87, "domains": 6 }',
  },
  {
    id: "matcher",
    col: "lg:col-span-1",
    icon: Target,
    tag: "MODULE 02",
    tagColor: "cyan",
    title: "Target Matcher",
    desc: "Algorithmic skill-gap Delta computed against Amazon SDE-2 and Microsoft L60 job ontologies. Every gap ranked by interview probability.",
    extra: "targets",
  },
  {
    id: "barraiser",
    col: "lg:col-span-1",
    icon: Brain,
    tag: "MODULE 03",
    tagColor: "violet",
    title: "Bar-Raiser AI",
    desc: "Adaptive interview loops that dynamically hunt resume weaknesses with precision escalation. Each question harder than the last.",
    extra: "none",
  },
  {
    id: "voice",
    col: "lg:col-span-1",
    icon: Mic,
    tag: "MODULE 04",
    tagColor: "amber",
    title: "Zero-Latency Voice",
    desc: "Native WebSpeech API integration. Speak your answers — real-time transcription, AI scoring, and filler word analysis included.",
    extra: "none",
  },
  {
    id: "gauge",
    col: "lg:col-span-2",
    icon: BarChart3,
    tag: "MODULE 05",
    tagColor: "emerald",
    title: "Deterministic Readiness Gauge",
    desc: "A mathematical placement score 0–100, derived from skill coverage matrix, interview performance regression, and gap closure velocity. No black boxes. Just calculus.",
    extra: "gauge",
  },
];

const FLYWHEEL = [
  {
    num: "01", icon: Upload, title: "Resume Upload",
    desc: "PDF ingested and parsed into a skill-signal JSON telemetry object with domain coverage scores.",
    color: "#10b981", border: "rgba(16,185,129,0.2)", bg: "rgba(16,185,129,0.07)"
  },
  {
    num: "02", icon: Target, title: "Gap Analysis",
    desc: "Candidate telemetry diffed against MNC job ontologies. Delta scores assigned per domain, ranked by interview likelihood.",
    color: "#06b6d4", border: "rgba(6,182,212,0.2)", bg: "rgba(6,182,212,0.07)"
  },
  {
    num: "03", icon: Brain, title: "Targeted Interview",
    desc: "AI session spawned with a custom weakness map. Questions escalate in difficulty at each identified gap node.",
    color: "#8b5cf6", border: "rgba(139,92,246,0.2)", bg: "rgba(139,92,246,0.07)"
  },
  {
    num: "04", icon: Activity, title: "Score Mutation",
    desc: "Readiness % recomputed post-session. The flywheel closes: new performance data feeds the next gap analysis cycle.",
    color: "#f59e0b", border: "rgba(245,158,11,0.2)", bg: "rgba(245,158,11,0.07)"
  },
];

const STACK = [
  { name: "React", symbol: "⚛", color: "#61dafb", glow: "rgba(97,218,251,0.15)" },
  { name: "Node.js", symbol: "⬡", color: "#68a063", glow: "rgba(104,160,99,0.15)" },
  { name: "Express", symbol: "∊", color: "#c0c0c0", glow: "rgba(192,192,192,0.1)" },
  { name: "MongoDB", symbol: "⬤", color: "#47a248", glow: "rgba(71,162,72,0.15)" },
  { name: "Gemini AI", symbol: "◈", color: "#8b5cf6", glow: "rgba(139,92,246,0.15)" },
  { name: "Cloudinary", symbol: "☁", color: "#3448c5", glow: "rgba(52,72,197,0.15)" },
  { name: "Docker", symbol: "▣", color: "#2496ed", glow: "rgba(36,150,237,0.15)" },
];

// ─────────────────────────────────────────
// AURORA CANVAS
// ─────────────────────────────────────────

function AuroraCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    let raf, t = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    const orbs = [
      { x: 0.18, y: 0.28, rx: 0.38, ry: 0.30, rgb: "6,182,212", s: 0.00028 },
      { x: 0.72, y: 0.18, rx: 0.28, ry: 0.34, rgb: "16,185,129", s: 0.00036 },
      { x: 0.50, y: 0.75, rx: 0.42, ry: 0.32, rgb: "139,92,246", s: 0.00022 },
      { x: 0.88, y: 0.55, rx: 0.22, ry: 0.26, rgb: "6,182,212", s: 0.00031 },
      { x: 0.30, y: 0.65, rx: 0.20, ry: 0.24, rgb: "16,185,129", s: 0.00040 },
    ];
    const draw = () => {
      const W = c.width, H = c.height;
      ctx.clearRect(0, 0, W, H);
      orbs.forEach((o, i) => {
        const ox = (o.x + Math.sin(t * o.s * 1000 + i * 1.3) * 0.09) * W;
        const oy = (o.y + Math.cos(t * o.s * 700  + i * 2.1) * 0.08) * H;
        const rw = o.rx * W, rh = o.ry * H, rr = Math.max(rw, rh);
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(rw / rr, rh / rr);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
        g.addColorStop(0,   `rgba(${o.rgb},0.14)`);
        g.addColorStop(0.4, `rgba(${o.rgb},0.07)`);
        g.addColorStop(1,   `rgba(${o.rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      t++;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.85 }} />;
}

// ─────────────────────────────────────────
// SPEEDOMETER SVG
// ─────────────────────────────────────────

function Speedometer({ value = 74, size = 200 }) {
  const cx = size / 2, cy = size / 2;
  const r = size * 0.38;
  const toRad = d => (d * Math.PI) / 180;
  const SAng = -215, EAng = 35, range = EAng - SAng;
  const arcPt = (ang, rad) => ({
    x: cx + rad * Math.cos(toRad(ang)),
    y: cy + rad * Math.sin(toRad(ang)),
  });
  const descArc = (sa, ea, rad) => {
    const s = arcPt(sa, rad), e = arcPt(ea, rad);
    const lg = (ea - sa) > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${rad} ${rad} 0 ${lg} 1 ${e.x} ${e.y}`;
  };
  const valAng = SAng + (value / 100) * range;
  const needleTip = arcPt(valAng, r - 14);
  const ticks = Array.from({ length: 9 }, (_, i) => {
    const a = SAng + (i / 8) * range;
    const inner = arcPt(a, r - 18), outer = arcPt(a, r - 8);
    return { inner, outer, major: i % 4 === 0 };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="arcg" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="45%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <filter id="sg" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="ng" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* track */}
      <path d={descArc(SAng, EAng, r)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" strokeLinecap="round" />
      {/* active arc */}
      <path d={descArc(SAng, valAng, r)} fill="none" stroke="url(#arcg)" strokeWidth="10" strokeLinecap="round" filter="url(#sg)" />
      {/* ticks */}
      {ticks.map((tk, i) => (
        <line key={i} x1={tk.outer.x} y1={tk.outer.y} x2={tk.inner.x} y2={tk.inner.y}
          stroke={tk.major ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.10)"}
          strokeWidth={tk.major ? 1.5 : 0.8} />
      ))}
      {/* needle */}
      <line x1={cx} y1={cy} x2={needleTip.x} y2={needleTip.y}
        stroke="#10b981" strokeWidth="2" strokeLinecap="round" filter="url(#ng)" />
      {/* hub */}
      <circle cx={cx} cy={cy} r="7" fill="#10b981" filter="url(#ng)" />
      <circle cx={cx} cy={cy} r="3.5" fill="#09090b" />
      {/* readout */}
      <text x={cx} y={cy + 26} textAnchor="middle"
        style={{ fill: "#fff", fontSize: 28, fontWeight: 700, fontFamily: "Inter,sans-serif" }}>{value}%</text>
      <text x={cx} y={cy + 42} textAnchor="middle"
        style={{ fill: "rgba(255,255,255,0.3)", fontSize: 9, fontFamily: "Inter,sans-serif", letterSpacing: 3 }}>READINESS</text>
      {/* zone labels */}
      <text x={arcPt(SAng + 8, r + 14).x} y={arcPt(SAng + 8, r + 14).y} textAnchor="middle"
        style={{ fill: "#06b6d4", fontSize: 8, fontFamily: "Inter,sans-serif" }}>0</text>
      <text x={arcPt(EAng - 8, r + 14).x} y={arcPt(EAng - 8, r + 14).y} textAnchor="middle"
        style={{ fill: "#f59e0b", fontSize: 8, fontFamily: "Inter,sans-serif" }}>100</text>
    </svg>
  );
}

// ─────────────────────────────────────────
// TYPING TERMINAL
// ─────────────────────────────────────────

function TypeTerminal() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (idx >= TERMINAL_LINES.length) return;
    const delay = TERMINAL_LINES[idx].t === "gap" ? 60 : 90;
    const id = setTimeout(() => setIdx(i => i + 1), delay);
    return () => clearTimeout(id);
  }, [idx]);

  const lineEl = (ln, i) => {
    if (ln.t === "gap") return <div key={i} style={{ height: 6 }} />;
    const divider = ln.t === "divider";
    const colorMap = {
      comment: "rgba(255,255,255,0.22)",
      method: "#10b981",
      header: "rgba(255,255,255,0.5)",
      brace: "rgba(255,255,255,0.55)",
      field: "#8b5cf6",
      divider: "rgba(255,255,255,0.08)",
      status: "#10b981",
      json: "#06b6d4",
    };
    return (
      <div key={i} style={{ display: "flex", lineHeight: "20px", fontSize: 11, fontFamily: "monospace", color: colorMap[ln.t] || "rgba(255,255,255,0.5)" }}>
        {!divider && <span style={{ color: "rgba(255,255,255,0.15)", marginRight: 8, minWidth: 12 }}>
          {ln.t === "method" ? "$" : ln.t === "brace" || ln.t === "json" ? " " : " "}
        </span>}
        <span>{ln.s}</span>
        {ln.rest && <span style={{ color: ln.t === "field" ? "rgba(255,255,255,0.6)" : ln.t === "header" ? "#06b6d4" : ln.t === "status" ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.6)" }}>{ln.rest}</span>}
        {i === idx - 1 && idx < TERMINAL_LINES.length && <span style={{ color: "#10b981", animation: "blink 1s step-end infinite" }}>▌</span>}
      </div>
    );
  };

  return (
    <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(0,0,0,0.45)", backdropFilter: "blur(20px)" }}>
      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
      {/* title bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.015)" }}>
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "rgba(239,68,68,0.5)" }} />
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "rgba(234,179,8,0.5)" }} />
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: "rgba(16,185,129,0.5)" }} />
        <span style={{ marginLeft: 10, fontSize: 10, color: "rgba(255,255,255,0.18)", letterSpacing: 2, fontFamily: "monospace" }}>NEXTNODE API CONSOLE</span>
      </div>
      {/* lines */}
      <div style={{ padding: "14px 16px", minHeight: 220 }}>
        {TERMINAL_LINES.slice(0, idx).map((ln, i) => lineEl(ln, i))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// ANIMATED SKILL BARS
// ─────────────────────────────────────────

function SkillBars() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {SKILL_BARS.map(bar => (
        <div key={bar.label}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "Inter,sans-serif" }}>{bar.label}</span>
            <span style={{ fontSize: 11, color: bar.color, fontFamily: "Inter,sans-serif", fontWeight: 600 }}>{bar.pct}%</span>
          </div>
          <div style={{ height: 4, borderRadius: 99, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
            <motion.div
              initial={{ width: 0 }}
              animate={inView ? { width: `${bar.pct}%` } : {}}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              style={{ height: "100%", borderRadius: 99, background: bar.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────
// MINI RADIAL GAUGE (bento card 5)
// ─────────────────────────────────────────

function MiniGauge({ value = 74 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const toRad = d => (d * Math.PI) / 180;
  const cx = 54, cy = 54, r = 38, SA = -210, EA = 30, rng = EA - SA;
  const arcPath = (sa, ea) => {
    const sx = cx + r * Math.cos(toRad(sa)), sy = cy + r * Math.sin(toRad(sa));
    const ex = cx + r * Math.cos(toRad(ea)), ey = cy + r * Math.sin(toRad(ea));
    return `M ${sx} ${sy} A ${r} ${r} 0 ${(ea - sa) > 180 ? 1 : 0} 1 ${ex} ${ey}`;
  };
  const valAng = SA + (value / 100) * rng;
  return (
    <div ref={ref} style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg viewBox="0 0 108 80" width={108} height={80}>
        <defs>
          <linearGradient id="mg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06b6d4" /><stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <path d={arcPath(SA, EA)} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9" strokeLinecap="round" />
        <motion.path
          d={arcPath(SA, valAng)}
          fill="none" stroke="url(#mg)" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        />
        <text x={cx} y={cy - 2} textAnchor="middle"
          style={{ fill: "#fff", fontSize: 18, fontWeight: 700, fontFamily: "Inter,sans-serif" }}>{value}%</text>
        <text x={cx} y={cy + 14} textAnchor="middle"
          style={{ fill: "rgba(255,255,255,0.28)", fontSize: 7.5, fontFamily: "Inter,sans-serif", letterSpacing: 2 }}>READINESS</text>
      </svg>
      <div>
        <div style={{ fontSize: 30, fontWeight: 700, color: "#fff", lineHeight: 1, fontFamily: "Inter,sans-serif" }}>
          {value}<span style={{ fontSize: 14, fontWeight: 400, color: "rgba(255,255,255,0.3)", marginLeft: 4 }}>/100</span>
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 4, fontFamily: "Inter,sans-serif" }}>Placement Readiness</div>
        <div style={{ fontSize: 11, color: "#10b981", marginTop: 4, fontWeight: 600, fontFamily: "Inter,sans-serif" }}>↑ +12 this week</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// SECTION FADE-UP WRAPPER
// ─────────────────────────────────────────

function FadeUp({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

// ─────────────────────────────────────────
// BENTO CARD EXTRAS
// ─────────────────────────────────────────

function TargetList() {
  const gaps = [
    { label: "System Design depth", delta: "−28%", urgency: "#ef4444" },
    { label: "LLD patterns", delta: "−19%", urgency: "#f59e0b" },
    { label: "OS / concurrency", delta: "−14%", urgency: "#f59e0b" },
  ];
  return (
    <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 7 }}>
      {gaps.map(g => (
        <div key={g.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 10px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontFamily: "Inter,sans-serif" }}>{g.label}</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: g.urgency, fontFamily: "Inter,sans-serif" }}>{g.delta}</span>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────
// ACCENT COLOR MAPS
// ─────────────────────────────────────────

const ACCENTS = {
  emerald: { tag: { background: "rgba(16,185,129,0.08)", color: "#10b981", border: "1px solid rgba(16,185,129,0.2)" }, icon: "#10b981", cardBorder: "rgba(16,185,129,0.18)", glowBg: "rgba(16,185,129,0.05)" },
  cyan:    { tag: { background: "rgba(6,182,212,0.08)",  color: "#06b6d4", border: "1px solid rgba(6,182,212,0.2)"  }, icon: "#06b6d4", cardBorder: "rgba(6,182,212,0.18)",  glowBg: "rgba(6,182,212,0.05)"  },
  violet:  { tag: { background: "rgba(139,92,246,0.08)", color: "#8b5cf6", border: "1px solid rgba(139,92,246,0.2)"}, icon: "#8b5cf6", cardBorder: "rgba(139,92,246,0.18)",glowBg: "rgba(139,92,246,0.05)" },
  amber:   { tag: { background: "rgba(245,158,11,0.08)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.2)"}, icon: "#f59e0b", cardBorder: "rgba(245,158,11,0.18)",glowBg: "rgba(245,158,11,0.05)" },
};

// ─────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────

export default function NextNode() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate(); 
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div style={{ background: "#09090b", minHeight: "100vh", overflowX: "hidden", color: "#fff", fontFamily: "Inter, sans-serif" }}>

      {/* ── ANNOUNCEMENT PILL ── */}
      <div style={{ display: "flex", justifyContent: "center", paddingTop: 20, paddingBottom: 8, position: "relative", zIndex: 30 }}>
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.025)", backdropFilter: "blur(8px)", fontSize: 12, color: "rgba(255,255,255,0.5)", letterSpacing: "0.02em" }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 6px #10b981", animation: "pulse 2s infinite" }} />
          {ANNOUNCEMENT}
          <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}} @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}`}</style>
        </motion.div>
      </div>

      {/* ── STICKY HEADER ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50, height: 64,
        backdropFilter: scrolled ? "blur(20px)" : "none",
        background: scrolled ? "rgba(9,9,11,0.82)" : "transparent",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition: "all 0.3s ease",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px rgba(16,185,129,0.8)" }} />
            <span style={{ fontWeight: 600, fontSize: 17, letterSpacing: "-0.02em" }}>NextNode</span>
          </div>
          <nav style={{ display: "flex", gap: 32 }}>
            {NAV.map(n => (
              <a key={n.label} href={n.href} style={{ fontSize: 13, color: "rgba(255,255,255,0.38)", textDecoration: "none", transition: "color 0.2s", letterSpacing: "0.01em" }}
                onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.8)"}
                onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.38)"}>{n.label}</a>
            ))}
          </nav>
          <motion.button
  whileHover={{ scale: 1.04 }}
  whileTap={{ scale: 0.96 }}
  onClick={() => navigate("/Signup")}  
  style={{
    padding: "8px 18px",
    borderRadius: 10,
    background: "#10b981",
    color: "#000",
    fontWeight: 700,
    fontSize: 13,
    border: "none",
    cursor: "pointer",
    letterSpacing: "0.01em",
    boxShadow: "0 0 20px rgba(16,185,129,0.3)"
  }}
>
  Access Portal
</motion.button>
        </div>
      </header>

      {/* ── HERO ── */}
      <section style={{ position: "relative", minHeight: "calc(100vh - 96px)", display: "flex", alignItems: "center", overflow: "hidden", paddingBottom: 80 }}>
        <AuroraCanvas />
        {/* subtle grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 10, maxWidth: 1100, margin: "0 auto", padding: "60px 24px 0", width: "100%" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }}>

            {/* LEFT */}
            <div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px", borderRadius: 7, border: "1px solid rgba(6,182,212,0.22)", background: "rgba(6,182,212,0.06)", color: "#06b6d4", fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 22 }}>
                <Cpu size={12} />
                Algorithmic Placement Intelligence
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.03, letterSpacing: "-0.035em", marginBottom: 22 }}>
                <span style={{ background: "linear-gradient(180deg, #fff 0%, rgba(255,255,255,0.38) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  Stop Guessing<br />Your Placement<br />Readiness.
                </span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                style={{ fontSize: 15, color: "rgba(255,255,255,0.38)", lineHeight: 1.75, maxWidth: 430, marginBottom: 32 }}>
                NextNode ingests your resume as raw telemetry, computes a precise skill-gap Delta against FAANG bar-raiser standards, and runs adaptive mock interviews that surgically target every weakness — producing a deterministic Readiness Score grounded in mathematics, not intuition.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
                style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 12, background: "#10b981", color: "#000", fontWeight: 700, fontSize: 13, border: "none", cursor: "pointer", boxShadow: "0 0 30px rgba(16,185,129,0.28)", letterSpacing: "0.01em" }}>
                  Test Your Resume — Free <ArrowRight size={15} />
                </motion.button>
                <motion.button whileHover={{ scale: 1.03, background: "rgba(255,255,255,0.06)" }} whileTap={{ scale: 0.97 }}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.65)", fontSize: 13, cursor: "pointer", letterSpacing: "0.01em" }}>
                  Explore Architecture <ChevronRight size={15} />
                </motion.button>
              </motion.div>

              {/* stats */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.45 }}
                style={{ display: "flex", gap: 28, marginTop: 40, paddingTop: 32, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                {HERO_STATS.map(s => (
                  <div key={s.lbl}>
                    <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>{s.val}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 3 }}>{s.lbl}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* RIGHT: DASHBOARD MOCKUP */}
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ animation: "floatY 7s ease-in-out infinite" }}>
              <div style={{ borderRadius: 20, border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.02)", backdropFilter: "blur(24px)", padding: 20, boxShadow: "0 30px 80px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.06) inset" }}>

                {/* mockup header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "0.12em" }}>Candidate Session</div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>Arjun Mehta — SDE-2 Track</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 7, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.22)" }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", animation: "pulse 2s infinite" }} />
                    <span style={{ fontSize: 11, color: "#10b981", fontWeight: 600 }}>Live Analysis</span>
                  </div>
                </div>

                {/* speedometer */}
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
                  <Speedometer value={74} size={200} />
                </div>

                {/* skill bars */}
                <div style={{ marginBottom: 16 }}>
                  <SkillBars />
                </div>

                {/* gap tags */}
                <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
                  {[["Amazon SDE-2", "rgba(255,255,255,0.08)", "rgba(255,255,255,0.3)"], ["MSFT L60", "rgba(255,255,255,0.08)", "rgba(255,255,255,0.3)"], ["5 Gaps Found", "rgba(245,158,11,0.1)", "#f59e0b"]].map(([tag, bg, col]) => (
                    <span key={tag} style={{ padding: "3px 8px", borderRadius: 6, background: bg, border: `1px solid ${col}`, color: col, fontSize: 10, fontWeight: 600 }}>{tag}</span>
                  ))}
                </div>

                {/* terminal */}
                <TypeTerminal />
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── BENTO GRID ── */}
      <section id="modules" style={{ padding: "96px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <FadeUp>
          <div style={{ fontSize: 11, color: "#10b981", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, marginBottom: 10 }}>Core Modules</div>
          <h2 style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: 10, background: "linear-gradient(180deg, #fff 0%, rgba(255,255,255,0.38) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            The Engine, Deconstructed.
          </h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.28)", maxWidth: 440, marginBottom: 40 }}>Five precision modules. One closed loop. Every session makes the model sharper.</p>
        </FadeUp>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {BENTO.map((card, i) => {
            const Icon = card.icon;
            const ac = ACCENTS[card.tagColor];
            const wide = card.col === "lg:col-span-2";
            return (
              <FadeUp key={card.id} delay={i * 0.07} className="" >
                <motion.div whileHover={{ y: -5, scale: 1.015 }} transition={{ duration: 0.2 }}
                  style={{ gridColumn: wide ? "span 2" : "span 1", borderRadius: 18, border: `1px solid ${ac.cardBorder}`, background: "rgba(255,255,255,0.018)", backdropFilter: "blur(16px)", padding: 24, overflow: "hidden", position: "relative", cursor: "pointer", height: "100%" }}>
                  {/* hover glow */}
                  <div style={{ position: "absolute", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%", background: ac.glowBg, filter: "blur(40px)", pointerEvents: "none", opacity: 0.7 }} />
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                      <div style={{ padding: "10px", borderRadius: 12, border: `1px solid ${ac.cardBorder}`, background: "rgba(255,255,255,0.03)" }}>
                        <Icon size={18} color={ac.icon} />
                      </div>
                      <span style={{ ...ac.tag, padding: "3px 9px", borderRadius: 5, fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>{card.tag}</span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: 8, letterSpacing: "-0.015em" }}>{card.title}</div>
                    <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.7 }}>{card.desc}</div>

                    {card.extra === "snippet" && (
                      <div style={{ marginTop: 16, padding: "11px 13px", borderRadius: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.07)", fontFamily: "monospace", fontSize: 11, color: "rgba(16,185,129,0.75)", whiteSpace: "pre" }}>
                        {card.snippet}
                      </div>
                    )}
                    {card.extra === "targets" && <TargetList />}
                    {card.extra === "gauge" && (
                      <div style={{ marginTop: 18 }}>
                        <MiniGauge value={74} />
                      </div>
                    )}
                  </div>
                </motion.div>
              </FadeUp>
            );
          })}
        </div>
      </section>

      {/* ── DATA FLYWHEEL ── */}
      <section id="architecture" style={{ padding: "96px 24px", borderTop: "1px solid rgba(255,255,255,0.04)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.008), transparent)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <div style={{ fontSize: 11, color: "#06b6d4", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, marginBottom: 10 }}>Data Architecture</div>
              <h2 style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", background: "linear-gradient(180deg, #fff 0%, rgba(255,255,255,0.38) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 10 }}>
                The Closed-Loop Flywheel.
              </h2>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.28)", maxWidth: 420, margin: "0 auto" }}>Each session feeds the next. The engine never stops learning about you.</p>
            </div>
          </FadeUp>

          <div style={{ position: "relative" }}>
            {/* connector */}
            <div style={{ position: "absolute", top: 52, left: "12.5%", right: "12.5%", height: 1, background: "linear-gradient(90deg, rgba(16,185,129,0.2), rgba(6,182,212,0.3), rgba(139,92,246,0.3), rgba(245,158,11,0.2))", pointerEvents: "none" }} />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
              {FLYWHEEL.map((step, i) => {
                const Icon = step.icon;
                return (
                  <FadeUp key={step.num} delay={i * 0.1}>
                    <div style={{ position: "relative" }}>
                      <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.018)", padding: 24, textAlign: "center" }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = step.border; e.currentTarget.style.background = step.bg; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "rgba(255,255,255,0.018)"; }}>
                        <div style={{ width: 52, height: 52, borderRadius: 14, border: `1px solid ${step.border}`, background: "rgba(9,9,11,0.8)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", position: "relative", zIndex: 1 }}>
                          <Icon size={20} color={step.color} />
                        </div>
                        <div style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.18)", marginBottom: 7, letterSpacing: "0.05em" }}>{step.num}</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 8, letterSpacing: "-0.01em" }}>{step.title}</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", lineHeight: 1.65 }}>{step.desc}</div>
                      </div>
                      {i < FLYWHEEL.length - 1 && (
                        <div style={{ position: "absolute", top: 46, right: -12, zIndex: 10, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <ChevronRight size={14} color="rgba(255,255,255,0.2)" />
                        </div>
                      )}
                    </div>
                  </FadeUp>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section id="stack" style={{ padding: "80px 24px", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", letterSpacing: "0.14em", textTransform: "uppercase" }}>Powered By</div>
            </div>
          </FadeUp>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
            {STACK.map((tech, i) => (
              <FadeUp key={tech.name} delay={i * 0.06}>
                <motion.div whileHover={{ scale: 1.07, y: -3 }} transition={{ duration: 0.18 }}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)", cursor: "default", backdropFilter: "blur(8px)" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.boxShadow = `0 0 20px ${tech.glow}`; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.boxShadow = "none"; }}>
                  <span style={{ fontSize: 18, color: tech.color, lineHeight: 1 }}>{tech.symbol}</span>
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", fontWeight: 500 }}>{tech.name}</span>
                </motion.div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BAND ── */}
      <section style={{ padding: "96px 24px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <FadeUp>
            <div style={{ borderRadius: 28, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.018)", backdropFilter: "blur(24px)", padding: "72px 56px", textAlign: "center", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 50%, rgba(16,185,129,0.06), transparent 60%), radial-gradient(ellipse at 70% 50%, rgba(139,92,246,0.06), transparent 60%)", pointerEvents: "none" }} />
              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ fontSize: 11, color: "#10b981", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, marginBottom: 16 }}>Start Free</div>
                <h2 style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, background: "linear-gradient(180deg, #fff 0%, rgba(255,255,255,0.38) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 16 }}>
                  Your readiness score<br />is a calculation away.
                </h2>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.3)", marginBottom: 32, maxWidth: 380, margin: "0 auto 32px" }}>
                  Upload your resume. Get your score in under 90 seconds. No sign-up required.
                </p>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "13px 28px", borderRadius: 14, background: "#10b981", color: "#000", fontWeight: 800, fontSize: 14, border: "none", cursor: "pointer", boxShadow: "0 0 40px rgba(16,185,129,0.3)", letterSpacing: "0.01em" }}>
                  <Upload size={16} />
                  Upload Resume — It's Free
                </motion.button>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.04)", padding: "36px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "rgba(16,185,129,0.5)" }} />
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", fontWeight: 500 }}>NextNode</span>
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.18)", textAlign: "center" }}>
            Algorithmic Placement Readiness Platform · v1.0 · Built with precision.
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {["Docs", "API Reference", "Privacy"].map(l => (
              <a key={l} href="#" style={{ fontSize: 12, color: "rgba(255,255,255,0.2)", textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.5)"}
                onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.2)"}>{l}</a>
            ))}
          </div>
        </div>
      </footer>

    </div>
  );
}
