import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, GraduationCap, MapPin, Award, Target,
  Camera, Check, Plus, Key, Code, Terminal, X,
  Shield, Save, Loader2, AlertCircle, Sparkles, Lock,
  Cpu, Database, CheckCircle2, RefreshCw, Activity
} from "lucide-react";
import axios from "axios";
import Navbar from "./Navbar";
import { useAuth } from "../context/AuthContext";

// ============================================================================
// MOCK INITIAL STATE 
// ============================================================================
const INITIAL_PROFILE = {
  fullName: "Arjun Mehta",
  email: "arjun.mehta@domain.io",
  university: "",
  campusLocation: "",
  cgpa: "",
  targetRole: "",
  avatarUrl: null,
};

const INITIAL_ACCOUNTS = {
  google: { connected: true, email: "arjun.mehta@domain.io" },
  github: { connected: false, email: null },
  password: { connected: false, lastUpdated: null },
  leetcode: { connected: false, username: null },
};

// ============================================================================
// REUSABLE FIELD PRIMITIVE
// ============================================================================
function Field({
  label,
  icon: Icon,
  type = "text",
  value,
  onChange,
  placeholder,
  disabled = false,
  tooltip = null,
  min,
  max,
  step,
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-white/70 tracking-wide flex items-center gap-1.5">
          {label}
        </label>
        {tooltip && (
          <span className="text-[10px] text-emerald-400/80 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono">
            <Lock size={10} /> {tooltip}
          </span>
        )}
      </div>

      <div
        className={`relative rounded-xl border transition-all duration-200 overflow-hidden ${
          disabled
            ? "bg-white/[0.01] border-white/[0.04] opacity-60 cursor-not-allowed"
            : isFocused
            ? "bg-black/80 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
            : "bg-black/50 border-white/[0.08] hover:border-white/[0.15]"
        }`}
      >
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 transition-colors duration-200">
          <Icon
            size={16}
            className={isFocused && !disabled ? "text-emerald-400" : "text-white/40"}
          />
        </div>

        <input
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          onFocus={() => !disabled && setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full bg-transparent py-3 pl-10 pr-4 text-sm text-white placeholder-white/20 focus:outline-none font-sans disabled:cursor-not-allowed"
        />

        {disabled && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/20">
            <Shield size={14} />
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// CONNECTED ACCOUNT ROW PRIMITIVE
// ============================================================================
function ConnectedAccountRow({ icon: Icon, title, desc, status, actionLabel, onAction, variant = "default" }) {
  const isConnected = status === "connected";

  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.1] transition-all duration-200">
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-lg border ${
            isConnected
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-white/[0.03] border-white/[0.08] text-white/50"
          }`}
        >
          <Icon size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white">{title}</span>
            {isConnected && (
              <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ACTIVE
              </span>
            )}
          </div>
          <p className="text-xs text-white/40 mt-0.5">{desc}</p>
        </div>
      </div>

      <button
        onClick={onAction}
        disabled={isConnected}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
          isConnected
            ? "bg-transparent text-white/30 cursor-default"
            : variant === "emerald"
            ? "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
            : "bg-white/[0.05] hover:bg-white/[0.1] text-white/80 border border-white/[0.1]"
        }`}
      >
        {isConnected ? (
          <>
            <Check size={13} className="text-emerald-400" />
            Linked
          </>
        ) : (
          <>
            <Plus size={13} />
            {actionLabel}
          </>
        )}
      </button>
    </div>
  );
}

// ============================================================================
// TELEMETRY LIVE CONSOLE
// ============================================================================
function TelemetryPreview({ profile }) {
  const isComplete =
    profile.university && profile.campusLocation && profile.cgpa && profile.targetRole;

  // Compute a mock signal fidelity score
  const fidelityScore = useMemo(() => {
    let score = 25; // Base identity score
    if (profile.university) score += 20;
    if (profile.campusLocation) score += 15;
    if (profile.cgpa) score += 20;
    if (profile.targetRole) score += 20;
    return score;
  }, [profile]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-black/80 font-mono text-xs overflow-hidden relative group">
      {/* Subtle radar background grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03] pointer-events-none" />

      {/* Console Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.03] border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Terminal size={13} className="text-emerald-400" />
          <span className="text-[10px] text-white/50 uppercase tracking-wider">
            Live Vector Stream
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-white/40">FIDELITY:</span>
          <span
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              fidelityScore === 100
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
            }`}
          >
            {fidelityScore}%
          </span>
        </div>
      </div>

      {/* JSON Payload */}
      <div className="p-4 space-y-1 text-white/70 text-[11px] leading-relaxed">
        <div className="text-white/30">// Real-time algorithmic payload preview</div>
        <div>
          <span className="text-violet-400">const</span>{" "}
          <span className="text-cyan-400">academicTelemetry</span> ={" "}
          <span className="text-white/50">&#123;</span>
        </div>

        <div className="pl-4 space-y-0.5">
          <div>
            <span className="text-white/50">"operator_id":</span>{" "}
            <span className="text-emerald-300">"opr_89f2a01c"</span>,
          </div>
          <div>
            <span className="text-white/50">"institution":</span>{" "}
            <span className={profile.university ? "text-amber-300" : "text-white/20 italic"}>
              "{profile.university || "null"}"
            </span>,
          </div>
          <div>
            <span className="text-white/50">"campus_loc":</span>{" "}
            <span className={profile.campusLocation ? "text-amber-300" : "text-white/20 italic"}>
              "{profile.campusLocation || "null"}"
            </span>,
          </div>
          <div>
            <span className="text-white/50">"cgpa_metric":</span>{" "}
            <span className={profile.cgpa ? "text-cyan-300 font-bold" : "text-white/20 italic"}>
              {profile.cgpa || "0.00"}
            </span>,
          </div>
          <div>
            <span className="text-white/50">"target_vector":</span>{" "}
            <span className={profile.targetRole ? "text-emerald-300" : "text-white/20 italic"}>
              "{profile.targetRole || "null"}"
            </span>
          </div>
        </div>

        <div>
          <span className="text-white/50">&#125;;</span>
        </div>

        <div className="pt-2 border-t border-white/[0.06] mt-2 flex items-center justify-between text-[10px]">
          <span className="text-white/40 flex items-center gap-1">
            <Activity size={10} className="text-cyan-400 animate-pulse" />
            Sync Status: <span className="text-white/70">Ready for Ingestion</span>
          </span>
          {isComplete && (
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 size={11} /> VECTOR CALIBRATED
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function ProfileSettings() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  // LeetCode Modal State
  const [showLeetCodeModal, setShowLeetCodeModal] = useState(false);
  const [leetCodeInput, setLeetCodeInput] = useState("");
  const [isConnectingLeetCode, setIsConnectingLeetCode] = useState(false);
  const [leetCodeError, setLeetCodeError] = useState("");

  useEffect(() => {
    if (user) {
      setProfile({
        fullName: user.fullName || "",
        email: user.email || "",
        university: user.university || "",
        campusLocation: user.location || "", 
        cgpa: user.cgpa || "",
        targetRole: user.targetRole || "",
        avatarUrl: user.profilePicture || null,
      });

      setAccounts(prev => ({
        ...prev,
        google: { 
           connected: !!user.googleId, 
           email: user.googleId ? user.email : null 
        },
        github: { 
           connected: !!user.githubId, 
           email: null 
        },
        leetcode: {
           connected: !!user.leetcodeUsername,
           username: user.leetcodeUsername || null
        }
      }));
    }
  }, [user]); 

  // Check if profile has been modified
  const isDirty = useMemo(() => {
    return JSON.stringify(profile) !== JSON.stringify(INITIAL_PROFILE);
  }, [profile]);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (saveSuccess) setSaveSuccess(false);
  };

  const handleSave = async () => {
    if (!isDirty || isSaving) return;
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      // 1. Prepare the exact data payload
      const updateData = {
        fullName: profile.fullName,
        university: profile.university,
        location: profile.campusLocation, // Mapped to match backend schema
        cgpa: profile.cgpa ? Number(profile.cgpa) : null,
        targetRole: profile.targetRole,
      };

      // 2. Make the HTTP PUT request using Axios
      const response = await axios.put(
        "http://localhost:5000/user/profile/update", // Adjust this to match your actual route
        updateData,
        {
          withCredentials: true // CRITICAL: This sends your JWT cookie to the backend!
        }
      );

      // 3. Handle success
      if (response.data.success) {
        setSaveSuccess(true);
        if (refreshUser) refreshUser();
        // Auto-hide success message after 3 seconds
        setTimeout(() => setSaveSuccess(false), 3000);
      }

    } catch (error) {
      // Axios puts backend error messages inside error.response.data
      const errorMessage = error.response?.data?.message || error.message;
      console.error("Failed to update profile:", errorMessage);
      // You could set an error state here to show a red toast notification to the user
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 5MB Limit Check
    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit. Please choose a smaller image.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploadingAvatar(true);

    try {
      // 1. Get Signature from Node backend
      const sigResponse = await axios.get("http://localhost:5000/user/profile/avatar/signature", {
        withCredentials: true,
      });

      if (!sigResponse.data.success) {
         throw new Error("Failed to get signature");
      }

      const { signature, timestamp, cloudName, apiKey, publicId } = sigResponse.data;

      // 2. Upload directly to Cloudinary
      const cloudinaryFormData = new FormData();
      cloudinaryFormData.append("file", file);
      cloudinaryFormData.append("api_key", apiKey);
      cloudinaryFormData.append("timestamp", timestamp);
      cloudinaryFormData.append("signature", signature);
      cloudinaryFormData.append("folder", "avatars");
      cloudinaryFormData.append("public_id", publicId);
      cloudinaryFormData.append("overwrite", "true");

      const cloudinaryResponse = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        cloudinaryFormData
      );

      const secureUrl = cloudinaryResponse.data.secure_url;

      // 3. Send URL to Node backend to save in MongoDB
      const backendResponse = await axios.post(
        "http://localhost:5000/user/profile/avatar",
        { profilePicture: secureUrl },
        {
          withCredentials: true,
        }
      );

      if (backendResponse.data.success) {
        setProfile((prev) => ({
          ...prev,
          avatarUrl: backendResponse.data.profilePicture,
        }));
        if (refreshUser) refreshUser();
      }
    } catch (error) {
      console.error("Failed to upload avatar:", error);
      alert("Failed to upload avatar. Please try again.");
    } finally {
      setIsUploadingAvatar(false);
      // Clear input so same file can be re-selected if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const connectGithub = () => {
    alert("Initiating GitHub OAuth flow...");
    setAccounts((p) => ({ ...p, github: { connected: true, email: profile.email } }));
  };

  const connectLeetCode = async () => {
    setLeetCodeError("");
    if (!leetCodeInput.trim()) {
      setLeetCodeError("Username is required");
      return;
    }
    setIsConnectingLeetCode(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/user/leetcode",
        { leetcodeUsername: leetCodeInput.trim() },
        { withCredentials: true }
      );
      if (res.data.success) {
        setAccounts((p) => ({ ...p, leetcode: { connected: true, username: leetCodeInput.trim() } }));
        await refreshUser(); // Update context
        setShowLeetCodeModal(false);
        setLeetCodeInput("");
      }
    } catch (error) {
      setLeetCodeError(error.response?.data?.message || "Failed to verify LeetCode profile.");
    } finally {
      setIsConnectingLeetCode(false);
    }
  };

  const addPassword = () => {
    setAccounts((prev) => ({
      ...prev,
      password: { connected: true, lastUpdated: "Just now" },
    }));
  };



  return (
    <div className="min-h-screen bg-black text-white selection:bg-emerald-500/30 selection:text-emerald-200">
      <Navbar />

      {/* ====================================================================
          LEETCODE CONNECTION MODAL
      ==================================================================== */}
      <AnimatePresence>
        {showLeetCodeModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => !isConnectingLeetCode && setShowLeetCodeModal(false)}
            />
            
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md bg-[#09090b] border border-white/[0.1] rounded-2xl p-6 shadow-[0_0_60px_rgba(16,185,129,0.1)] overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
              
              <button 
                onClick={() => !isConnectingLeetCode && setShowLeetCodeModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Terminal size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">Connect LeetCode</h3>
                  <p className="text-xs text-white/50">Verify algorithmic telemetry</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70 ml-1">Username</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={leetCodeInput}
                      onChange={(e) => setLeetCodeInput(e.target.value)}
                      placeholder="e.g. neetcode"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.05] transition-all"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') connectLeetCode();
                      }}
                    />
                  </div>
                  {leetCodeError && (
                    <div className="flex items-center gap-1.5 mt-2 text-red-400/90 text-xs ml-1">
                      <AlertCircle size={12} />
                      {leetCodeError}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    onClick={() => setShowLeetCodeModal(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-white/50 hover:text-white hover:bg-white/[0.05] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={connectLeetCode}
                    disabled={isConnectingLeetCode || !leetCodeInput.trim()}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-500 text-black hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]"
                  >
                    {isConnectingLeetCode ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Connect Account"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Ambient background glow */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[400px] h-[400px] bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />

      {/* Top Navigation Anchor / Container */}
      <div className="max-w-6xl mx-auto px-6 pt-10 relative z-10">
        {/* ====================================================================
            HEADER SECTION
        ==================================================================== */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span>[ SYSTEM_PREFS ] TELEMETRY_CONSOLE</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/60">
              Operator Profile & Telemetry
            </h1>
            <p className="text-sm text-white/40 mt-1 max-w-xl">
              Calibrate your baseline signal profile and manage identity credentials. Academic vectors directly influence gap analysis weighting.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <AnimatePresence>
              {saveSuccess && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded-xl"
                >
                  <CheckCircle2 size={14} />
                  <span>TELEMETRY_SYNCED</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={isDirty ? { scale: 1.02 } : {}}
              whileTap={isDirty ? { scale: 0.98 } : {}}
              onClick={handleSave}
              disabled={!isDirty || isSaving}
              className={`relative px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 flex items-center gap-2 overflow-hidden ${
                !isDirty && !isSaving
                  ? "bg-white/[0.05] text-white/30 border border-white/[0.08] cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-cyan-500 text-black font-semibold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] border border-emerald-400/50"
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="animate-spin text-black" />
                  <span className="font-mono text-xs">PERSISTING...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* ====================================================================
            MAIN GRID LAYOUT (Two Columns)
        ==================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* ------------------------------------------------------------------
              COLUMN A: IDENTITY & AUTHENTICATION (5 Spans)
          ------------------------------------------------------------------ */}
          <div className="lg:col-span-5 space-y-6">
            {/* Avatar & Identity Badge Card */}
            <div className="p-6 rounded-2xl bg-[#09090b]/80 backdrop-blur-xl border border-white/[0.08] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors duration-500" />

              <div className="flex items-center gap-5 relative z-10">
                <div className="relative">
                  <div className="w-18 h-18 rounded-full border-2 border-white/[0.1] bg-black/60 overflow-hidden flex items-center justify-center relative group/avatar">
                    {profile.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl font-bold font-mono text-white/40">
                        {profile.fullName.split(" ").map((n) => n[0]).join("")}
                      </span>
                    )}

                    {/* Hidden file input */}
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                    />
                    
                    {/* Upload Overlay */}
                    <button
                      onClick={handleAvatarClick}
                      disabled={isUploadingAvatar}
                      className="absolute inset-0 bg-black/70 backdrop-blur-xs opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1 text-[10px] text-white/80"
                    >
                      {isUploadingAvatar ? (
                        <Loader2 size={16} className="animate-spin text-emerald-400" />
                      ) : (
                        <>
                          <Camera size={16} className="text-emerald-400" />
                          <span>Update</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-black border border-white/20 flex items-center justify-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-white">
                      {profile.fullName || "Operator"}
                    </h3>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 text-white/60">
                      L1_AUTH
                    </span>
                  </div>
                  <p className="text-xs text-white/40 mt-0.5 font-mono">
                    ID: opr_89f2a01c
                  </p>
                  <button
                    onClick={handleAvatarClick}
                    className="mt-2.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <RefreshCw size={12} /> Update Avatar Image
                  </button>
                </div>
              </div>
            </div>

            {/* Basic Info Form Card */}
            <div className="p-6 rounded-2xl bg-[#09090b]/80 backdrop-blur-xl border border-white/[0.08] space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <User size={16} className="text-emerald-400" />
                  <span>Primary Identity</span>
                </div>
                <span className="text-[10px] font-mono text-white/30">OAUTH_VERIFIED</span>
              </div>

              <div className="space-y-4">
                <Field
                  label="Full Name"
                  icon={User}
                  value={profile.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  placeholder="Enter full legal name"
                />

                <Field
                  label="Email Address"
                  icon={Mail}
                  value={profile.email}
                  disabled={true}
                  tooltip="Linked to identity provider"
                />
              </div>
            </div>

            {/* Connected Accounts Card */}
            <div className="p-6 rounded-2xl bg-[#09090b]/80 backdrop-blur-xl border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <Shield size={16} className="text-cyan-400" />
                  <span>Connected Credentials</span>
                </div>
                <span className="text-[10px] font-mono text-white/30">ZERO_TRUST</span>
              </div>

              <div className="space-y-2.5">
                <ConnectedAccountRow
                  icon={Mail}
                  title="Google"
                  desc={accounts.google.email}
                  status={accounts.google.connected ? "connected" : "disconnected"}
                  actionLabel="Connect"
                />

                <ConnectedAccountRow
                  icon={Code}
                  title="GitHub"
                  desc={
                    accounts.github.connected
                      ? accounts.github.email
                      : "Required for repository telemetry"
                  }
                  status={accounts.github.connected ? "connected" : "disconnected"}
                  actionLabel="Connect"
                  onAction={connectGithub}
                />

                <ConnectedAccountRow
                  icon={Key}
                  title="Password Auth"
                  desc={
                    accounts.password.connected
                      ? `Modified ${accounts.password.lastUpdated}`
                      : "No fallback credentials set"
                  }
                  status={accounts.password.connected ? "connected" : "disconnected"}
                  actionLabel="Add Password"
                  onAction={addPassword}
                  variant="emerald"
                />

                <ConnectedAccountRow
                  icon={Terminal}
                  title="LeetCode"
                  desc={
                    accounts.leetcode.connected
                      ? `Username: ${accounts.leetcode.username}`
                      : "Required for live algorithmic telemetry verification"
                  }
                  status={accounts.leetcode.connected ? "connected" : "disconnected"}
                  actionLabel="Link Account"
                  onAction={() => setShowLeetCodeModal(true)}
                />
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------
              COLUMN B: ACADEMIC TELEMETRY (7 Spans)
          ------------------------------------------------------------------ */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 md:p-8 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/[0.08] relative overflow-hidden space-y-6">
              {/* Radar/Technical Corner Accents */}
              <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-emerald-500/20 rounded-tr-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-cyan-500/20 rounded-bl-2xl pointer-events-none" />

              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 text-emerald-400">
                    <Cpu size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-white tracking-tight">
                        Academic Telemetry Vector
                      </h2>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                        RADAR_SYNC
                      </span>
                    </div>
                    <p className="text-xs text-white/40 mt-0.5">
                      Algorithmic weighting parameters for MNC target evaluation.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono text-white/50 bg-white/[0.03] px-3 py-1.5 rounded-lg border border-white/[0.06] self-start sm:self-auto">
                  <Database size={13} className="text-emerald-400" />
                  <span>SCHEMA_V1.4</span>
                </div>
              </div>

              {/* Notice Banner if empty fields exist */}
              {(!profile.university || !profile.targetRole) && (
                <div className="p-3.5 rounded-xl bg-amber-500/[0.08] border border-amber-500/20 flex items-start gap-3">
                  <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-200/80 leading-relaxed">
                    <span className="font-semibold text-amber-400">Calibration Required:</span> Your OAuth profile lacks academic baseline metrics. Fill these fields to activate precision Bar-Raiser mock interview targeting.
                  </div>
                </div>
              )}

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="md:col-span-2">
                  <Field
                    label="University / College Institution"
                    icon={GraduationCap}
                    value={profile.university}
                    onChange={(e) => handleChange("university", e.target.value)}
                    placeholder="e.g. Indian Institute of Technology (IIT), Delhi"
                  />
                </div>

                <Field
                  label="Campus Location"
                  icon={MapPin}
                  value={profile.campusLocation}
                  onChange={(e) => handleChange("campusLocation", e.target.value)}
                  placeholder="e.g. New Delhi, India"
                />

                <Field
                  label="Current CGPA / Grade Metric"
                  icon={Award}
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={profile.cgpa}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "" || (Number(val) >= 0 && Number(val) <= 10)) {
                      handleChange("cgpa", val);
                    }
                  }}
                  placeholder="0.00 - 10.00"
                />

                <div className="md:col-span-2">
                  <Field
                    label="Target Role & Dream MNC Vector"
                    icon={Target}
                    value={profile.targetRole}
                    onChange={(e) => handleChange("targetRole", e.target.value)}
                    placeholder="e.g. SDE-2 at Amazon / Software Engineer L60 at Microsoft"
                  />
                </div>
              </div>

              {/* Algorithmic Impact Explainer */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Sparkles size={18} className="text-cyan-400 shrink-0" />
                  <div className="text-xs text-white/60">
                    <span className="text-white font-medium">Dynamic Delta Mapping:</span> Target vector updates automatically trigger an algorithmic re-indexing against FAANG job ontologies.
                  </div>
                </div>
              </div>

              {/* Live Telemetry Preview Window */}
              <div className="pt-2">
                <div className="text-xs font-mono text-white/40 mb-2 flex items-center justify-between">
                  <span>LIVE_INGESTION_PAYLOAD</span>
                  <span>100ms DEBOUNCE</span>
                </div>
                <TelemetryPreview profile={profile} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}