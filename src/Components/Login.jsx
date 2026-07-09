import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, LogIn, Loader2, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────────────────────
// STATIC CONFIG
// ─────────────────────────────────────────────────────────

const FIELDS = [
  { key: "email", label: "Email Address", placeholder: "arjun@example.com", type: "email", icon: Mail, autocomplete: "email" },
  { key: "password", label: "Password", placeholder: "Enter your password", type: "password", icon: Lock, autocomplete: "current-password" },
];

const INITIAL_FORM = { email: "", password: "" };

// ─────────────────────────────────────────────────────────
// AMBIENT ORBS (Intensified to match NextNode.jsx)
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
// TERMINAL BADGE
// ─────────────────────────────────────────────────────────

function TerminalBadge() {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/10 bg-black/40 self-start">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ boxShadow: "0 0 8px rgba(16,185,129,1)" }} />
      <span className="font-mono text-[10px] text-white/40 tracking-widest">[ AUTHENTICATION ]&nbsp;&nbsp;</span>
      <span className="font-mono text-[10px] text-emerald-400 tracking-widest font-bold">SECURE_LINK</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// STYLED INPUT (High Contrast Terminal Style)
// ─────────────────────────────────────────────────────────

function Field({ field, value, onChange, error, revealed, onToggleReveal }) {
  const [isFocused, setIsFocused] = useState(false);
  const Icon = field.icon;
  const isPass = field.key === "password";
  const inputType = isPass && revealed ? "text" : field.type;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] font-bold text-white/60 tracking-widest uppercase select-none">{field.label}</label>
        {isPass && (
          <button type="button" className="text-[11px] text-emerald-400 hover:text-emerald-300 transition-colors font-medium">
            Forgot Password?
          </button>
        )}
      </div>

      <div className="relative group">
        <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isFocused ? "text-emerald-400" : "text-white/30"}`}>
          <Icon size={16} />
        </div>

        <input
          type={inputType} value={value} onChange={e => onChange(field.key, e.target.value)}
          placeholder={field.placeholder} autoComplete={field.autocomplete}
          onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}
          className={`w-full pl-10 ${isPass ? "pr-10" : "pr-4"} py-3.5 bg-black/50 rounded-xl text-sm text-white font-medium border transition-all duration-200 outline-none placeholder:text-white/20 placeholder:font-mono placeholder:text-xs ${
            error ? "border-red-500/50 focus:border-red-500 focus:ring-1 focus:ring-red-500/50" : "border-white/10 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30"
          }`}
          style={{ boxShadow: isFocused ? "inset 0 2px 4px rgba(0,0,0,0.5), 0 0 12px rgba(16,185,129,0.15)" : "inset 0 2px 4px rgba(0,0,0,0.5)" }}
        />

        {isPass && (
          <button type="button" tabIndex={-1} onClick={onToggleReveal} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors duration-150">
            {revealed ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, y: -4, height: 0 }}
            className="text-[11px] font-medium text-red-400 mt-1.5 pl-1">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// SUCCESS STATE
// ─────────────────────────────────────────────────────────

function SuccessState() {
  return (
    <motion.div key="success" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="flex flex-col items-center text-center py-6 gap-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center border border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.3)]">
        <ShieldCheck size={32} className="text-emerald-400" />
      </div>
      <div>
        <div className="text-white font-bold text-xl tracking-tight">Session Established.</div>
        <div className="text-white/50 text-sm mt-2">Operator identity verified.<br />Routing to your dashboard.</div>
      </div>
      <div className="mt-4 px-4 py-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 font-mono text-[11px] text-emerald-400 tracking-widest w-full text-center">
        POST /api/v1/auth/login → 200 OK
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────

export default function Login() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key]; return n; });
  };

  const validate = () => {
    const errs = {};
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Enter a valid email address.";
    if (form.password.length < 8) errs.password = "Password must be ≥ 8 characters.";
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({}); setLoading(true);

    // Simulate Network Request
    await new Promise(r => setTimeout(r, 1500));
    
    setLoading(false); 
    setSuccess(true);

    // Simulate redirect to dashboard after success animation
    setTimeout(() => {
        // navigate('/dashboard') 
    }, 2000);
  };

  const handleKeyDown = e => { if (e.key === "Enter" && !loading && !success) handleSubmit(); };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 py-12 relative overflow-hidden font-sans" onKeyDown={handleKeyDown}>
      <AmbientOrbs />

      <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} className="relative z-10 w-full max-w-sm">
        
        {/* Deep Glass Card */}
        <div className="relative rounded-2xl border border-white/10 bg-[#09090b]/80 backdrop-blur-2xl shadow-2xl">
          
          {/* ── CARD HEADER ── */}
          <div className="px-7 pt-7 pb-6 border-b border-white/5 flex flex-col gap-5">
            <TerminalBadge />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <span className="text-white font-bold tracking-tight text-base leading-none">NextNode</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight leading-snug text-white">Authenticate Operator.</h1>
              <p className="text-[13px] text-white/40 leading-snug mt-1">Access your readiness dashboard and resume engine.</p>
            </div>
          </div>

          {/* ── FORM BODY ── */}
          <div className="px-7 pt-6 pb-7">
            <AnimatePresence mode="wait">
              {success ? (
                <SuccessState key="success" />
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="flex flex-col gap-5">
                  
                  {FIELDS.map(f => (
                    <Field key={f.key} field={f} value={form[f.key]} onChange={handleChange} error={errors[f.key]} revealed={f.key === "password" ? revealed : false} onToggleReveal={() => setRevealed(r => !r)} />
                  ))}

                  <motion.button onClick={handleSubmit} disabled={loading} whileHover={loading ? {} : { scale: 1.02 }} whileTap={loading ? {} : { scale: 0.97 }}
                    className="mt-2 w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-bold text-sm bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-emerald-400 transition-colors cursor-pointer">
                    <AnimatePresence mode="wait">
                      {loading ? (
                        <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 font-mono text-[12px] tracking-widest">
                          <Loader2 size={15} className="animate-spin" /> AUTHENTICATING…
                        </motion.span>
                      ) : (
                        <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                          <LogIn size={16} /> Initialize Session
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-[10px] text-white/30 font-mono tracking-widest">OR</span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>

                  <a href="http://localhost:5000/auth/google"
                     className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-bold text-sm bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:bg-gray-100 transition-colors cursor-pointer mt-1 mb-1">
                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                    Continue with Google
                  </a>

                  <a href="http://localhost:5000/auth/github"
                    className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl border border-white/10 bg-black/50 text-white/60 text-sm font-bold transition-colors hover:bg-white/5 hover:scale-[1.02]">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-white/60">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                    </svg>
                    Continue with GitHub
                  </a>

                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── CARD FOOTER ── */}
          {!success && (
            <div className="px-7 pb-6 flex items-center justify-center gap-1.5 border-t border-white/5 pt-5">
              <span className="text-xs text-white/40">New to NextNode?</span>
              <button onClick={() => navigate('/signup')} className="text-xs text-emerald-400 font-bold hover:text-emerald-300 transition-colors">
                Register credentials here
              </button>
            </div>
          )}
        </div>

        {!success && (
          <p className="text-center text-[10px] text-white/30 mt-4 font-mono tracking-widest">
            TLS 1.3 · AES-256-GCM · ZERO TRUST
          </p>
        )}
      </motion.div>
    </div>
  );
}