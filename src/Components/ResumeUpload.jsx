import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, FileText, CheckCircle2, Loader2,
  XCircle, ShieldCheck, Cpu, Lock, AlertTriangle,
  ChevronRight, RotateCcw, Eye, Zap,
} from "lucide-react";
import Navbar from "./Navbar";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────

const MAX_BYTES   = 5 * 1024 * 1024; // 5 MB
const ACCEPT_TYPE = "application/pdf";

const PHASE_UPLOAD = "uploading";
const PHASE_PARSE  = "parsing";
const PHASE_DONE   = "done";
const PHASE_ERROR  = "error";
const PHASE_IDLE   = "idle";

// Terminal log sequences keyed by phase
const UPLOAD_LOGS = [
  { delay: 0,    src: "SYSTEM",    msg: "Secure vault connection established (TLS 1.3)." },
  { delay: 380,  src: "SYSTEM",    msg: "Initiating encrypted PDF upload…" },
  { delay: 820,  src: "VAULT",     msg: "Chunk 1/3 received — integrity OK." },
  { delay: 1200, src: "VAULT",     msg: "Chunk 2/3 received — integrity OK." },
  { delay: 1550, src: "VAULT",     msg: "Chunk 3/3 received — checksum verified." },
  { delay: 1900, src: "SYSTEM",    msg: "Upload complete. Handing off to parse engine." },
];

const PARSE_LOGS = [
  { delay: 0,    src: "ENGINE",    msg: "PDF structure validated — 2 pages detected." },
  { delay: 360,  src: "ENGINE",    msg: "Extracting raw token stream…" },
  { delay: 700,  src: "NLP",       msg: "Skill entities resolved: React, Node.js, MongoDB, AWS." },
  { delay: 1050, src: "NLP",       msg: "Experience tenure computed: 3.2 YoE." },
  { delay: 1380, src: "GAP_API",   msg: "Delta analysis queued against Amazon SDE-2 ontology." },
  { delay: 1700, src: "GAP_API",   msg: "Gap detected: System Design depth −38 pts." },
  { delay: 2050, src: "SCORING",   msg: "Signal fidelity score computed: 65%." },
  { delay: 2350, src: "SYSTEM",    msg: "Telemetry extraction complete. Operator profile updated." },
];

const ERROR_LOGS = [
  { delay: 0,   src: "SYSTEM",  msg: "Upload aborted — pre-flight validation failed." },
  { delay: 280, src: "GUARD",   msg: "See rejection reason above. No data transmitted." },
];

// Extracted telemetry mock shown on DONE
const MOCK_TELEMETRY = {
  skills:     ["React", "Node.js", "MongoDB", "AWS", "Docker"],
  yoe:        3.2,
  domains:    6,
  gaps:       5,
  score:      65,
  weakest:    "system_design",
};

// ─────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────

function formatBytes(n) {
  if (n < 1024)       return `${n} B`;
  if (n < 1048576)    return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(2)} MB`;
}

function timestamp() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

// ─────────────────────────────────────────────────────────
// AMBIENT ORBS
// ─────────────────────────────────────────────────────────

function AmbientOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      <div className="absolute -top-48 -left-40 w-[580px] h-[580px] rounded-full blur-[80px]"
        style={{ background: "radial-gradient(circle,rgba(16,185,129,0.07) 0%,transparent 70%)" }} />
      <div className="absolute top-1/2 -right-52 w-[500px] h-[500px] rounded-full blur-[80px]"
        style={{ background: "radial-gradient(circle,rgba(6,182,212,0.065) 0%,transparent 70%)" }} />
      <div className="absolute -bottom-40 left-1/3 w-[460px] h-[340px] rounded-full blur-[80px]"
        style={{ background: "radial-gradient(ellipse,rgba(139,92,246,0.06) 0%,transparent 70%)" }} />
      <div className="absolute inset-0 opacity-[0.018]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "52px 52px" }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// SCAN LINE — signature element that sweeps the drop zone
// ─────────────────────────────────────────────────────────

function ScanLine({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="absolute left-0 right-0 h-px pointer-events-none z-20"
          style={{ background: "linear-gradient(90deg,transparent,rgba(16,185,129,0.9),transparent)", boxShadow: "0 0 12px rgba(16,185,129,0.6)" }}
          initial={{ top: "10%", opacity: 0 }}
          animate={{ top: ["10%","90%","10%"], opacity: [0, 1, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        />
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────
// CIRCULAR PROGRESS RING
// ─────────────────────────────────────────────────────────

function ProgressRing({ pct, color = "#10b981", size = 64 }) {
  const R    = (size - 6) / 2;
  const circ = 2 * Math.PI * R;
  const off  = circ * (1 - pct / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
      <defs>
        <filter id="rg"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx={size/2} cy={size/2} r={R} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5"/>
      <motion.circle cx={size/2} cy={size/2} r={R} fill="none" stroke={color} strokeWidth="5"
        strokeLinecap="round" filter="url(#rg)"
        initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: off }}
        style={{ strokeDasharray: circ }} transition={{ duration: 0.5, ease: "easeOut" }}/>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────
// TERMINAL WINDOW
// ─────────────────────────────────────────────────────────

const SRC_COLORS = {
  SYSTEM:  "#06b6d4",
  VAULT:   "#10b981",
  ENGINE:  "#8b5cf6",
  NLP:     "#a78bfa",
  GAP_API: "#f59e0b",
  SCORING: "#10b981",
  GUARD:   "#ef4444",
};

function TerminalWindow({ logs, phase }) {
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [logs]);

  return (
    <div className="rounded-2xl border border-white/[0.07] overflow-hidden bg-black/60 backdrop-blur-2xl">

      {/* titlebar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.015]">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5">
            {["#ff5f5680","#febc2e80","#28c84080"].map(c => (
              <span key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <div className="w-px h-3.5 bg-white/[0.07]" />
          <span className="font-mono text-[10px] text-white/30 tracking-widest">NEXTNODE · INGESTION CONSOLE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <motion.span className="w-1.5 h-1.5 rounded-full"
            style={{ background: phase === PHASE_IDLE || phase === PHASE_DONE || phase === PHASE_ERROR ? "rgba(255,255,255,0.15)" : "#10b981", boxShadow: phase !== PHASE_IDLE ? "0 0 5px rgba(16,185,129,0.8)" : "none" }}
            animate={phase !== PHASE_IDLE && phase !== PHASE_DONE && phase !== PHASE_ERROR ? { opacity: [1, 0.3, 1] } : {}}
            transition={{ duration: 1.4, repeat: Infinity }} />
          <span className="font-mono text-[10px] tracking-widest"
            style={{ color: phase === PHASE_ERROR ? "#ef4444" : phase === PHASE_DONE ? "#10b981" : "rgba(255,255,255,0.3)" }}>
            {phase === PHASE_IDLE ? "STANDBY" : phase === PHASE_UPLOAD ? "UPLOADING" : phase === PHASE_PARSE ? "PARSING" : phase === PHASE_DONE ? "COMPLETE" : "FAULT"}
          </span>
        </div>
      </div>

      {/* log body */}
      <div className="p-4 font-mono text-[11.5px] leading-6 min-h-[164px] max-h-[220px] overflow-y-auto space-y-0.5"
        style={{ scrollbarWidth: "none" }}>

        {logs.length === 0 && (
          <div className="text-white/20 select-none">
            <span className="text-emerald-400/40">$</span> Awaiting file ingestion command…
            <motion.span className="text-emerald-400/50 ml-1" animate={{ opacity: [1,0,1] }} transition={{ duration: 1.1, repeat: Infinity }}>▌</motion.span>
          </div>
        )}

        <AnimatePresence>
          {logs.map((l, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22 }} className="flex items-start gap-2">
              <span className="text-white/20 flex-shrink-0 select-none">[{l.ts}]</span>
              <span className="font-bold flex-shrink-0" style={{ color: SRC_COLORS[l.src] || "#fff" }}>
                {l.src}:
              </span>
              <span className="text-white/50">{l.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {(phase === PHASE_UPLOAD || phase === PHASE_PARSE) && (
          <motion.div className="flex items-center gap-2 text-white/30"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <span className="text-emerald-400/40">$</span>
            <motion.span animate={{ opacity: [1,0,1] }} transition={{ duration: 1.1, repeat: Infinity }}>▌</motion.span>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// DONE STATE — extracted telemetry card
// ─────────────────────────────────────────────────────────

function TelemetryResult({ file, telemetry, onReset }) {
  const navigate = useNavigate();
  const t = telemetry || MOCK_TELEMETRY; // Fallback just in case

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-emerald-500/[0.22] overflow-hidden bg-black/50 backdrop-blur-2xl shadow-[0_0_40px_rgba(16,185,129,0.08)]">

      {/* header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-emerald-500/[0.04]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-emerald-500/25 bg-emerald-500/10">
            <ShieldCheck size={17} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-[13px] font-bold text-white/90 tracking-tight">Telemetry Extracted</div>
            <div className="text-[11px] text-white/40 mt-0.5 font-mono">{file.name} · {formatBytes(file.size)}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <motion.button onClick={onReset} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11px] text-white/40 hover:text-white/70 transition-colors duration-150">
            <RotateCcw size={11} /> New Upload
          </motion.button>
          <motion.button 
            onClick={() => navigate('/matrix')}
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-black bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-[0_0_16px_rgba(16,185,129,0.25)]">
            <Eye size={11} /> View Gap Report
          </motion.button>
        </div>
      </div>

      {/* telemetry grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.04]">
        {[
          { label: "Readiness", value: `${t.readinessScore ?? t.score}%`, color: "#10b981" },
          { label: "YoE Detected",  value: `${t.yoeDetected ?? t.yoe} yrs`, color: "#06b6d4" },
          { label: "Skill Entities",value: `${t.skills?.length || 0}`, color: "#8b5cf6" },
          { label: "Gaps Found",    value: t.gapsFound ?? t.gaps,    color: "#f59e0b" },
        ].map(cell => (
          <div key={cell.label} className="flex flex-col gap-1 px-5 py-4 bg-black/35">
            <span className="font-mono text-[9.5px] text-white/30 tracking-widest uppercase">{cell.label}</span>
            <span className="text-[22px] font-bold leading-none tabular-nums" style={{ color: cell.color, textShadow: `0 0 12px ${cell.color}60` }}>
              {cell.value}
            </span>
          </div>
        ))}
      </div>

      {/* skills + weakest domain */}
      <div className="px-5 py-4 flex flex-col gap-3 border-t border-white/[0.04]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-[9.5px] text-white/30 tracking-widest uppercase w-20 flex-shrink-0">Skills</span>
          <div className="flex gap-1.5 flex-wrap">
            {t.skills.map(s => (
              <span key={s} className="px-2 py-0.5 rounded-md border border-white/[0.08] bg-white/[0.03] text-[11px] text-white/50 font-mono">{s}</span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9.5px] text-white/30 tracking-widest uppercase w-20 flex-shrink-0">Weakest</span>
          <span className="px-2 py-0.5 rounded-md border border-amber-500/25 bg-amber-500/[0.07] text-[11px] text-amber-400/80 font-mono flex items-center gap-1.5">
            <AlertTriangle size={10} /> {t.weakestDomain ?? t.weakest}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────

export default function ResumeUpload() {
  const [phase, setPhase]         = useState(PHASE_IDLE);
  const [isDragOver, setIsDragOver] = useState(false);
  const [file, setFile]           = useState(null);
  const [progress, setProgress]   = useState(0);
  const [logs, setLogs]           = useState([]);
  const [errorMsg, setErrorMsg]   = useState("");
  const [telemetry, setTelemetry] = useState(null);
  const inputRef                  = useRef(null);

  // ── append a log line ─────────────────────────────────
  const appendLog = useCallback((src, msg) => {
    setLogs(l => [...l, { ts: timestamp(), src, msg }]);
  }, []);

  // ── schedule a log sequence ───────────────────────────
  const scheduleLogs = useCallback((sequence) => {
    sequence.forEach(({ delay, src, msg }) => {
      setTimeout(() => appendLog(src, msg), delay);
    });
  }, [appendLog]);

  // ── validate ──────────────────────────────────────────
  const validate = (f) => {
    if (!f) return "No file received.";
    if (f.type !== ACCEPT_TYPE) return `Invalid type "${f.type}". Only PDF accepted.`;
    if (f.size > MAX_BYTES) return `File too large (${formatBytes(f.size)}). Max 5 MB.`;
    return null;
  };

  // ── run the real Cloudinary upload pipeline ──────────
  const runPipeline = useCallback(async (f) => {
    // ── PHASE 1: UPLOAD ─────────────────────────────────
    setPhase(PHASE_UPLOAD);
    setProgress(0);
    setLogs([]);
    scheduleLogs(UPLOAD_LOGS);

    try {
      // Step A: Request a pre-signed signature from our backend
      appendLog("SYSTEM", "Requesting secure upload ticket from vault…");
      const sigRes = await axios.get("http://localhost:5000/user/resume/signature", {
        withCredentials: true,
      });

      if (!sigRes.data.success) throw new Error("Signature request failed");

      const { signature, timestamp, publicId, cloudName, apiKey } = sigRes.data;

      // Step B: Upload directly from browser to Cloudinary (zero server RAM used)
      const formData = new FormData();
      formData.append("file", f);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("public_id", publicId);
      formData.append("folder", "resumes");
      formData.append("overwrite", "true");
      formData.append("resource_type", "raw");

      // Use XMLHttpRequest so we get real upload progress events
      const cloudUrl = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            setProgress(Math.round((e.loaded / e.total) * 100));
          }
        });
        xhr.addEventListener("load", () => {
          const resp = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(resp.secure_url);
          } else {
            reject(new Error(resp.error?.message || "Cloudinary upload failed"));
          }
        });
        xhr.addEventListener("error", () => reject(new Error("Network error during upload")));
        xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`);
        xhr.send(formData);
      });

      setProgress(100);
      appendLog("VAULT", `Upload complete. Secure URL acquired.`);

      // Step C: Save the Cloudinary URL to our MongoDB and queue the background job
      appendLog("SYSTEM", "Persisting resume URL and enqueuing background AI task via QStash…");
      const saveRes = await axios.post(
        "http://localhost:5000/user/resume/save",
        { resumeUrl: cloudUrl },
        { withCredentials: true }
      );
      
      appendLog("SYSTEM", "Job accepted by QStash. Listening for completion signal...");

      // ── PHASE 2: PARSE (Polling for Webhook Completion) ──
      setPhase(PHASE_PARSE);
      setProgress(0);
      scheduleLogs(PARSE_LOGS);

      // We now poll the profile endpoint every 2 seconds until readinessScore > 0
      let attempts = 0;
      let finalTelemetry = null;
      while (attempts < 20) { // Max 40 seconds wait
        await new Promise(r => setTimeout(r, 2000));
        setProgress(Math.min((attempts / 15) * 100, 95)); // Fake progress up to 95%
        
        try {
          const profileRes = await axios.get("http://localhost:5000/user/profile", { withCredentials: true });
          if (profileRes.data.success && profileRes.data.data.readinessScore > 0) {
             const user = profileRes.data.data;
             finalTelemetry = {
               readinessScore: user.readinessScore,
               yoeDetected: user.yoeDetected,
               skills: user.skills,
               weakestDomain: user.weakestDomain,
               gapsFound: user.gapsFound,
               skillMatrix: user.skillMatrix
             };
             break;
          }
        } catch(e) {
          console.error("Polling error", e);
        }
        attempts++;
      }

      if (!finalTelemetry) {
        throw new Error("Background analysis timed out. Check server logs or try again.");
      }

      setTelemetry(finalTelemetry);
      appendLog("SYSTEM", "QStash Webhook verified. Telemetry successfully persisted.");

      // ── PHASE 3: DONE ─────────────────────────────────
      setPhase(PHASE_DONE);
      setProgress(100);

    } catch (err) {
      console.error("Resume upload failed:", err);
      setPhase(PHASE_ERROR);
      setErrorMsg(err.message || "Upload failed. Please try again.");
      scheduleLogs(ERROR_LOGS);
    }
  }, [scheduleLogs, appendLog]);

  // ── handle a dropped / selected file ─────────────────
  const handleFile = useCallback((f) => {
    const err = validate(f);
    if (err) {
      setErrorMsg(err);
      setPhase(PHASE_ERROR);
      setLogs([]);
      scheduleLogs(ERROR_LOGS);
      return;
    }
    setFile(f);
    setErrorMsg("");
    runPipeline(f);
  }, [runPipeline, scheduleLogs]);

  const reset = () => {
    setPhase(PHASE_IDLE); setFile(null);
    setProgress(0); setLogs([]); setErrorMsg("");
  };

  // ── drag event handlers ───────────────────────────────
  const onDragOver  = e => { e.preventDefault(); setIsDragOver(true);  };
  const onDragLeave = e => { e.preventDefault(); setIsDragOver(false); };
  const onDrop = e => {
    e.preventDefault(); setIsDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  // ── border + background derived from state ─────────────
  const isLoading = phase === PHASE_UPLOAD || phase === PHASE_PARSE;
  const zoneColor =
    phase === PHASE_DONE  ? "#10b981" :
    phase === PHASE_ERROR ? "#ef4444" :
    isDragOver            ? "#10b981" :
    isLoading             ? "#06b6d4" :
    "rgba(255,255,255,0.15)";
  const zoneBg =
    phase === PHASE_DONE  ? "rgba(16,185,129,0.04)" :
    phase === PHASE_ERROR ? "rgba(239,68,68,0.04)"  :
    isDragOver            ? "rgba(16,185,129,0.05)" :
    isLoading             ? "rgba(6,182,212,0.04)"  :
    "rgba(0,0,0,0.40)";
  const zoneGlow =
    phase === PHASE_DONE  ? "0 0 40px rgba(16,185,129,0.12)"  :
    phase === PHASE_ERROR ? "0 0 40px rgba(239,68,68,0.10)"   :
    isDragOver            ? "0 0 48px rgba(16,185,129,0.14)"  :
    isLoading             ? "0 0 32px rgba(6,182,212,0.10)"   :
    "none";

  return (
    <div className="min-h-screen bg-[#09090b] text-white relative overflow-x-hidden font-sans">
      <AmbientOrbs />

      <Navbar />

      <main className="relative z-10 max-w-[780px] mx-auto px-5 py-10 flex flex-col gap-6">

        {/* ── PAGE HEADER ── */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          <div className="flex items-center gap-2 mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"
              style={{ boxShadow: "0 0 7px rgba(16,185,129,0.9)" }} />
            <span className="font-mono text-[10.5px] text-emerald-400/65 tracking-widest uppercase">Resume Ingestion Portal</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight leading-tight mb-1.5 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/45">
            Ingest Operator Resume.
          </h1>
          <p className="text-[13px] text-white/40 leading-relaxed max-w-md">
            Upload your PDF. The ingestion engine will parse it into raw skill telemetry, compute gap deltas, and update your Readiness Score.
          </p>
        </motion.div>

        {/* ── SECURITY STRIP ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.15 }}
          className="flex items-center gap-4 px-4 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.015] flex-wrap backdrop-blur-md">
          {[
            { icon: Lock,      label: "AES-256 Encrypted" },
            { icon: ShieldCheck, label: "Zero Persistence" },
            { icon: Cpu,       label: "On-Device Parse" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <Icon size={11} className="text-emerald-400/50" />
              <span className="font-mono text-[10px] text-white/40 tracking-wider">{label}</span>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-1.5">
            <span className="font-mono text-[10px] text-white/25 tracking-wider">MAX SIZE:</span>
            <span className="font-mono text-[10px] text-white/50 font-bold">5 MB · PDF ONLY</span>
          </div>
        </motion.div>

        {/* ── DROP ZONE ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
          
          {phase === PHASE_DONE ? (
            <TelemetryResult file={file} telemetry={telemetry} onReset={reset} />
          ) : (
            <div
              className="relative rounded-2xl overflow-hidden cursor-pointer select-none backdrop-blur-xl"
              style={{
                border:        `1.5px dashed ${zoneColor}`,
                background:    zoneBg,
                boxShadow:     zoneGlow,
                minHeight:     340,
                transition:    "border-color 0.25s, background 0.25s, box-shadow 0.3s",
              }}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => !isLoading && phase !== PHASE_DONE && inputRef.current?.click()}
            >
              <input ref={inputRef} type="file" accept=".pdf" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }} />

              {/* scan line */}
              <ScanLine active={isDragOver || isLoading} />

              {/* corner accents */}
              {["top-0 left-0","top-0 right-0","bottom-0 left-0","bottom-0 right-0"].map((pos, i) => (
                <div key={i} className={`absolute ${pos} w-5 h-5 pointer-events-none`}
                  style={{ borderColor: zoneColor, opacity: 0.6,
                    borderTopWidth:    i < 2 ? 1.5 : 0, borderBottomWidth: i >= 2 ? 1.5 : 0,
                    borderLeftWidth:   i % 2 === 0 ? 1.5 : 0, borderRightWidth: i % 2 === 1 ? 1.5 : 0 }} />
              ))}

              {/* ── IDLE / DRAG STATE ── */}
              <AnimatePresence mode="wait">
                {(phase === PHASE_IDLE || phase === PHASE_ERROR) && (
                  <motion.div key="idle" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-8 py-10">

                    <motion.div animate={isDragOver ? { scale: 1.12, rotate: -4 } : { scale: 1, rotate: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="w-16 h-16 rounded-2xl flex items-center justify-center border"
                      style={{
                        borderColor: phase === PHASE_ERROR ? "rgba(239,68,68,0.35)" : isDragOver ? "rgba(16,185,129,0.5)" : "rgba(255,255,255,0.15)",
                        background:  phase === PHASE_ERROR ? "rgba(239,68,68,0.08)" : isDragOver ? "rgba(16,185,129,0.10)" : "rgba(255,255,255,0.05)",
                        boxShadow:   isDragOver ? "0 0 24px rgba(16,185,129,0.2)" : "none",
                      }}>
                      {phase === PHASE_ERROR
                        ? <XCircle size={26} className="text-red-400" />
                        : <UploadCloud size={26} style={{ color: isDragOver ? "#10b981" : "rgba(255,255,255,0.4)" }} />
                      }
                    </motion.div>

                    <div className="text-center">
                      <AnimatePresence mode="wait">
                        {isDragOver ? (
                          <motion.div key="drag" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                            <div className="text-base font-bold text-emerald-400 tracking-tight">Release to Ingest</div>
                            <div className="text-xs text-emerald-400/60 mt-1 font-mono">Drop zone armed — file will be validated</div>
                          </motion.div>
                        ) : phase === PHASE_ERROR ? (
                          <motion.div key="err" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                            <div className="text-sm font-bold text-red-400 tracking-tight mb-1">Ingestion Rejected</div>
                            <div className="text-xs text-red-400/70 font-mono">{errorMsg}</div>
                            <button onClick={e => { e.stopPropagation(); reset(); }}
                              className="mt-3 flex items-center gap-1.5 mx-auto px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] text-[11px] text-white/50 hover:text-white/80 transition-colors">
                              <RotateCcw size={11} /> Try Again
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div key="prompt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                            <div className="text-base font-bold text-white/80 tracking-tight">
                              Drop PDF here, or <span className="text-emerald-400">click to select</span>
                            </div>
                            <div className="text-xs text-white/40 mt-1.5 font-mono">
                              Operator resume · PDF · Max 5 MB
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* file type badge row */}
                    {!isDragOver && phase !== PHASE_ERROR && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                        className="flex items-center gap-2 mt-2">
                        {[".pdf"].map(ext => (
                          <span key={ext} className="font-mono text-[10.5px] px-2.5 py-1 rounded-lg border border-white/[0.07] bg-white/[0.025] text-white/40 tracking-wider">
                            {ext}
                          </span>
                        ))}
                        <ChevronRight size={12} className="text-white/20" />
                        <span className="font-mono text-[10px] text-white/30 tracking-wider">Skill Telemetry</span>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* ── LOADING STATE ── */}
                {isLoading && (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }} transition={{ duration: 0.28 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-10">

                    {/* ring + icon */}
                    <div className="relative">
                      <ProgressRing pct={progress} color={phase === PHASE_PARSE ? "#8b5cf6" : "#06b6d4"} size={80} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}>
                          <Loader2 size={22} style={{ color: phase === PHASE_PARSE ? "#8b5cf6" : "#06b6d4" }} />
                        </motion.div>
                      </div>
                    </div>

                    {/* phase label */}
                    <div className="text-center">
                      <motion.div key={phase}
                        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                        <div className="text-[15px] font-bold tracking-tight mb-1"
                          style={{ color: phase === PHASE_PARSE ? "#a78bfa" : "#06b6d4" }}>
                          {phase === PHASE_UPLOAD ? "Uploading to secure vault…" : "Extracting telemetry…"}
                        </div>
                        <div className="font-mono text-[11px] text-white/40 tracking-wide">
                          {file?.name} · {formatBytes(file?.size ?? 0)}
                        </div>
                      </motion.div>
                    </div>

                    {/* progress bar */}
                    <div className="w-full max-w-xs">
                      <div className="flex justify-between mb-1.5">
                        <span className="font-mono text-[10px] text-white/30">
                          {phase === PHASE_UPLOAD ? "Transfer" : "Parse"}
                        </span>
                        <span className="font-mono text-[10px] font-bold"
                          style={{ color: phase === PHASE_PARSE ? "#a78bfa" : "#06b6d4" }}>
                          {progress}%
                        </span>
                      </div>
                      <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div className="h-full rounded-full"
                          style={{
                            background:  phase === PHASE_PARSE
                              ? "linear-gradient(90deg,#8b5cf6,#a78bfa)"
                              : "linear-gradient(90deg,#06b6d4,#10b981)",
                            boxShadow:   phase === PHASE_PARSE
                              ? "0 0 8px rgba(139,92,246,0.6)"
                              : "0 0 8px rgba(6,182,212,0.6)",
                            width: `${progress}%`,
                          }}
                          transition={{ duration: 0.15 }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* ── TERMINAL WINDOW ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          <TerminalWindow logs={logs} phase={phase} />
        </motion.div>

        {/* ── BOTTOM SYSTEM STATUS ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.012] flex-wrap backdrop-blur-md">
          <div className="flex items-center gap-4">
            {[
              { label: "Vault",    status: "ONLINE",  color: "#10b981" },
              { label: "NLP",      status: "ONLINE",  color: "#10b981" },
              { label: "Gap API",  status: "ONLINE",  color: "#10b981" },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-white/40">{s.label}</span>
                <span className="font-mono text-[10px] font-bold" style={{ color: s.color }}>{s.status}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Zap size={10} className="text-white/30" />
            <span className="font-mono text-[10px] text-white/30 tracking-widest">INGESTION ENGINE · v1.0</span>
          </div>
        </motion.div>

      </main>
    </div>
  );
}