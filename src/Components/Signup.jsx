import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from 'axios'
import {
  User, Mail, Lock, Eye, EyeOff,
  GraduationCap, MapPin, Hash, Target,
  ArrowRight, Loader2, CheckCircle2,
  ChevronLeft, Zap,
} from "lucide-react";

// ─────────────────────────────────────────────────────────
// STATIC CONFIG
// ─────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, token: "IDENTITY_INIT", label: "Identity", desc: "Register your operator credentials." },
  { id: 2, token: "ACADEMIC_VECTOR", label: "Academic Telemetry", desc: "Calibrate your baseline signal profile." },
];

const STEP1_FIELDS = [
  { key: "fullName", label: "Full Name", placeholder: "Arjun Mehta", type: "text", icon: User, autocomplete: "name" },
  { key: "email", label: "Email Address", placeholder: "arjun@example.com", type: "email", icon: Mail, autocomplete: "email" },
  { key: "password", label: "Password", placeholder: "Min. 8 characters", type: "password", icon: Lock, autocomplete: "new-password" },
];

const STEP2_FIELDS = [
  { key: "university", label: "University / College", placeholder: "IIT Delhi, VIT Vellore…", type: "text", icon: GraduationCap, autocomplete: "organization", span: 2 },
  { key: "location", label: "Campus Location", placeholder: "New Delhi, India", type: "text", icon: MapPin, autocomplete: "address-level2", span: 1 },
  { key: "cgpa", label: "Current CGPA", placeholder: "8.4", type: "number", icon: Hash, min: "0", max: "10", step: "0.01", span: 1 },
  { key: "targetRole", label: "Target Role / Dream Job", placeholder: "SDE-1 at Amazon", type: "text", icon: Target, autocomplete: "off", span: 2 },
];

const INITIAL_FORM = { fullName: "", email: "", password: "", university: "", location: "", cgpa: "", targetRole: "" };

// ─────────────────────────────────────────────────────────
// AMBIENT BACKGROUND ORBS (Intensified)
// ─────────────────────────────────────────────────────────

function AmbientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full blur-[80px]"
        style={{ background: "radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)" }} />
      <div className="absolute -top-20 -right-32 w-[400px] h-[400px] rounded-full blur-[60px]"
        style={{ background: "radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)" }} />
      <div className="absolute -bottom-48 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-[90px]"
        style={{ background: "radial-gradient(ellipse, rgba(139,92,246,0.15) 0%, transparent 70%)" }} />
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// STEP INDICATOR
// ─────────────────────────────────────────────────────────

function StepIndicator({ step }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/10 bg-black/40">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ boxShadow: "0 0 8px rgba(16,185,129,1)" }} />
          <span className="font-mono text-[10px] text-white/40 tracking-widest">[ {step} / 2 ]&nbsp;&nbsp;</span>
          <span className="font-mono text-[10px] text-emerald-400 tracking-widest font-bold">{STEPS[step - 1].token}</span>
        </div>
        <div className="font-mono text-[10px] text-white/20 tracking-wider">nextnode://auth/register</div>
      </div>

      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => {
          const done = s.id < step;
          const active = s.id === step;
          return (
            <div key={s.id} className="flex items-center gap-2 flex-1">
              <div className="relative flex-shrink-0">
                <motion.div animate={active ? { scale: [1, 1.12, 1] } : {}} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all duration-300 ${
                    done ? "bg-emerald-500/20 border-emerald-500/50" : active ? "bg-emerald-500/15 border-emerald-500/60" : "bg-black/50 border-white/10"
                  }`}>
                  {done ? <CheckCircle2 size={14} className="text-emerald-400" /> : <span className={`font-mono text-[11px] font-bold ${active ? "text-emerald-400" : "text-white/30"}`}>{s.id}</span>}
                </motion.div>
                {active && <div className="absolute inset-0 rounded-lg" style={{ boxShadow: "0 0 15px rgba(16,185,129,0.5)" }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-[11px] font-semibold truncate transition-colors duration-200 ${active ? "text-white" : done ? "text-emerald-400/80" : "text-white/30"}`}>{s.label}</div>
                {active && <div className="text-[10px] text-white/40 truncate">{s.desc}</div>}
              </div>
              {i < STEPS.length - 1 && (
                <div className="w-8 h-px flex-shrink-0 mx-1 rounded-full overflow-hidden bg-white/10">
                  <motion.div className="h-full bg-emerald-500" initial={{ width: "0%" }} animate={{ width: done ? "100%" : "0%" }} transition={{ duration: 0.4, ease: "easeInOut" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// STYLED INPUT (High Contrast Terminal Style)
// ─────────────────────────────────────────────────────────

function Field({ field, value, onChange, error, revealMap, onToggleReveal }) {
  const Icon = field.icon;
  const isPassword = field.type === "password";
  const inputType = isPassword && revealMap?.[field.key] ? "text" : field.type;
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className={field.span === 2 ? "col-span-2" : "col-span-1"}>
      <label className="block text-[11px] font-bold text-white/60 tracking-widest uppercase mb-2 select-none">{field.label}</label>
      <div className="relative group">
        <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isFocused ? "text-emerald-400" : "text-white/30"}`}>
          <Icon size={16} />
        </div>
        <input
          type={inputType} value={value} onChange={e => onChange(field.key, e.target.value)}
          placeholder={field.placeholder} autoComplete={field.autocomplete} min={field.min} max={field.max} step={field.step}
          onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}
          className={`w-full pl-10 pr-${isPassword ? "10" : "4"} py-3.5 bg-black/50 rounded-xl text-sm text-white font-medium border transition-all duration-200 outline-none placeholder:text-white/20 placeholder:font-mono placeholder:text-xs ${
            error ? "border-red-500/50 focus:border-red-500 focus:ring-1 focus:ring-red-500/50" : "border-white/10 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30"
          }`}
          style={{ boxShadow: isFocused ? "inset 0 2px 4px rgba(0,0,0,0.5), 0 0 12px rgba(16,185,129,0.15)" : "inset 0 2px 4px rgba(0,0,0,0.5)" }}
        />
        {isPassword && (
          <button type="button" tabIndex={-1} onClick={() => onToggleReveal(field.key)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors duration-150">
            {revealMap?.[field.key] ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
      {error && (
        <motion.p initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, y: -4, height: 0 }}
          className="text-[11px] font-medium text-red-400 mt-1.5 pl-1">{error}</motion.p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────

export default function Signup() {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [reveal, setReveal] = useState({ password: false });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate(); 

  const handleChange = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key]; return n; });
  };
  const handleToggleReveal = key => setReveal(r => ({ ...r, [key]: !r[key] }));

  const validate = (s) => {
    const errs = {};
    if (s === 1) {
      if (!form.fullName.trim()) errs.fullName = "Name is required.";
      if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Enter a valid email.";
      if (form.password.length < 8) errs.password = "Password must be ≥ 8 characters.";
    } else {
      if (!form.university.trim()) errs.university = "University is required.";
      if (!form.location.trim()) errs.location = "Campus location is required.";
      if (form.cgpa !== "" && (isNaN(form.cgpa) || +form.cgpa < 0 || +form.cgpa > 10)) errs.cgpa = "Enter a CGPA between 0 and 10.";
      if (!form.targetRole.trim()) errs.targetRole = "Dream role is required.";
    }
    return errs;
  };

  const handleNext = () => { const e = validate(1); if (Object.keys(e).length) return setErrors(e); setErrors({}); setDir(1); setStep(2); };
  const handleBack = () => { setErrors({}); setDir(-1); setStep(1); };
  
  const handleSubmit = async () => {
    // 1. Run local validation first
    const e = validate(2); 
    if (Object.keys(e).length) return setErrors(e); 
    
    setErrors({}); 
    setLoading(true);
    
    // 2. Log the raw telemetry (form data) so you can see it in your browser console
    console.log("🚀 Payload ready for backend:", form);

    try {
      // 3. Send the POST request to your Express server
      // Make sure the URL matches the port your backend is running on (e.g., 5000)
      const response = await axios.post("http://localhost:5000/auth/register", form, {
        headers: {
          "Content-Type": "application/json"
        }
      });

      console.log("✅ Server response:", response.data);
      
      // 4. Trigger the success animation
      setLoading(false); 
      setSuccess(true);
      
      // Optional: Automatically redirect to login after a few seconds
      // setTimeout(() => navigate("/login"), 3000);

    } catch (error) {
      console.error("❌ Registration failed:", error);
      setLoading(false);
      
      // Extract the error message from the backend if it exists, otherwise use a generic one
      const errorMsg = error.response?.data?.message || "Registration failed. Please try again.";
      
      // Since this is step 2, we can attach the general error to the targetRole field just to show it, 
      // or you can create a dedicated 'serverError' state if you prefer.
      setErrors({ targetRole: errorMsg }); 
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 py-12 relative overflow-hidden font-sans">
      <AmbientOrbs />
      <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md">
        
        {/* Deep Glass Card */}
        <div className="relative rounded-2xl border border-white/10 bg-[#09090b]/80 backdrop-blur-2xl shadow-2xl">
          <div className="px-7 pt-7 pb-6 border-b border-white/5">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <span className="font-bold tracking-tight text-base text-white">NextNode</span>
              </div>
              <span className="text-[10px] font-mono text-white/30 tracking-widest">v1.0</span>
            </div>
            <StepIndicator step={step} />
            <AnimatePresence mode="wait">
              <motion.div key={`header-${step}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <h1 className="text-xl font-bold tracking-tight text-white">{step === 1 ? "Create your operator account." : "Calibrate your signal profile."}</h1>
                <p className="text-[13px] text-white/40 mt-1.5">{step === 1 ? "Start your algorithmic placement journey." : "This data seeds your Readiness Score baseline."}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="px-7 pt-6 pb-7">
            <AnimatePresence mode="wait" custom={dir}>
              {success ? (
                 <motion.div key="success" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center py-6 gap-4">
                 <div className="w-16 h-16 rounded-2xl flex items-center justify-center border border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                   <CheckCircle2 size={32} className="text-emerald-400" />
                 </div>
                 <div>
                   <div className="text-white font-bold text-xl tracking-tight">Profile Initialized.</div>
                   <div className="text-white/50 text-sm mt-2">Your operator profile is live.<br />Engine is calibrating your Readiness Score.</div>
                 </div>
                 <div className="mt-4 px-4 py-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 font-mono text-[11px] text-emerald-400 tracking-widest w-full text-center">
                   POST /api/v1/auth/register → 201 Created
                 </div>
               </motion.div>
              ) : step === 1 ? (
                <motion.div key="step1" custom={dir} variants={{ enter: d => ({ x: d > 0 ? 30 : -30, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: d => ({ x: d > 0 ? -30 : 30, opacity: 0 }) }} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                  <div className="flex flex-col gap-5">
                    {STEP1_FIELDS.map(f => <Field key={f.key} field={f} value={form[f.key]} onChange={handleChange} error={errors[f.key]} revealMap={reveal} onToggleReveal={handleToggleReveal} />)}
                  </div>
                  <motion.button onClick={handleNext} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    className="mt-8 w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-bold text-sm bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-emerald-400 transition-colors cursor-pointer">
                    Next: Academic Telemetry <ArrowRight size={16} />
                  </motion.button>

                  <div className="relative flex items-center justify-center mt-6 mb-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10"></div>
                    </div>
                    <div className="relative bg-[#09090b] px-3 text-[11px] font-mono text-white/30 tracking-widest uppercase">Or continue with</div>
                  </div>

                  <a href="http://localhost:5000/auth/google"
                     className="mt-4 w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-bold text-sm bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:bg-gray-100 transition-colors cursor-pointer">
                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                    Google
                  </a>

                  <a href="http://localhost:5000/auth/github"
                    className="w-full flex items-center justify-center gap-2.5 py-3.5 mt-3 rounded-xl border border-white/10 bg-black/50 text-white/60 text-sm font-bold transition-colors hover:bg-white/5 hover:scale-[1.02]">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-white/60">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                    </svg>
                    GitHub
                  </a>
                </motion.div>
              ) : (
                <motion.div key="step2" custom={dir} variants={{ enter: d => ({ x: d > 0 ? 30 : -30, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: d => ({ x: d > 0 ? -30 : 30, opacity: 0 }) }} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                    {STEP2_FIELDS.map(f => <Field key={f.key} field={f} value={form[f.key]} onChange={handleChange} error={errors[f.key]} />)}
                  </div>
                  {form.targetRole && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-cyan-500/20 bg-black/60 overflow-hidden">
                      <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-cyan-500/10 bg-cyan-500/5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,1)]" />
                        <span className="font-mono text-[9.5px] text-cyan-400 tracking-widest uppercase font-bold">Live Telemetry Preview</span>
                      </div>
                      <div className="px-4 py-3.5 space-y-1 bg-[#050505]">
                        {Object.entries({ target: form.targetRole || "—", university: form.university || "—", cgpa: form.cgpa ? +form.cgpa : "—" }).map(([k, v]) => (
                          <div key={k} className="flex gap-2 font-mono text-[11.5px]"><span className="text-violet-400">"{k}"</span><span className="text-white/30">:</span><span className="text-emerald-400">{typeof v === "number" ? v : `"${v}"`}</span></div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  <div className="flex gap-3 mt-8">
                    <motion.button onClick={handleBack} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="flex items-center gap-1.5 px-4 py-3.5 rounded-xl border border-white/10 bg-black/50 text-white/60 text-sm font-bold hover:text-white hover:bg-white/5 transition-colors cursor-pointer">
                      <ChevronLeft size={16} /> Back
                    </motion.button>
                    <motion.button onClick={handleSubmit} disabled={loading} whileHover={loading ? {} : { scale: 1.02 }} whileTap={loading ? {} : { scale: 0.97 }}
                      className="flex-1 flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-bold text-sm bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-emerald-400 transition-colors cursor-pointer">
                      {loading ? <span className="flex items-center gap-2 font-mono text-xs"><Loader2 size={15} className="animate-spin" /> INITIALIZING...</span> : <span className="flex items-center gap-2"><Zap size={16} /> Initialize Profile</span>}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!success && (
            <div className="px-7 pb-6 flex items-center justify-center gap-1.5 border-t border-white/5 pt-5">
  <span className="text-xs text-white/40">
    Already have an account?
  </span>

  <a
    onClick={() => navigate("/login")}
    className="text-xs text-emerald-400 font-bold hover:text-emerald-300 transition-colors cursor-pointer"
  >
    Authenticate here
  </a>
</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}