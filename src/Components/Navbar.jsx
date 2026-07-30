import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Grid2X2, Brain, Activity, User, LogOut, ChevronDown, Bell, Trophy, ClipboardList, Video, Briefcase, FileText } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// ─────────────────────────────────────────────────────────
// STATIC CONFIG
// ─────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Dashboard",    icon: LayoutDashboard, path: "/Dashboard" },
  { label: "Jobs",         icon: Briefcase,       path: "/jobs"      },
  { label: "Bar-Raiser AI",icon: Brain,           path: "/ai"        },
  { label: "Interviews",   icon: Video,           path: "/interviews"},
];

const MORE_LINKS = [
  { label: "Skill Matrix", icon: Grid2X2,         path: "/matrix"    },
  { label: "Prep Tracker", icon: Trophy,          path: "/tracker"   },
  { label: "Assignments",  icon: ClipboardList,   path: "/assignments"},
  { label: "Resume Upload",icon: FileText,        path: "/resume"    },
];

// Remove static OPERATOR mock object

// Score → color ramp for the Readiness Badge
function scoreColor(s) {
  if (s >= 80) return { text: "#10b981", glow: "rgba(16,185,129,0.55)"  };
  if (s >= 55) return { text: "#06b6d4", glow: "rgba(6,182,212,0.55)"   };
  return           { text: "#f59e0b", glow: "rgba(245,158,11,0.55)"     };
}

// ─────────────────────────────────────────────────────────
// READINESS BADGE
// ─────────────────────────────────────────────────────────

function ReadinessBadge({ score }) {
  const { text, glow } = scoreColor(score);
  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.07] bg-white/[0.025] select-none"
      style={{ backdropFilter: "blur(8px)" }}
    >
      <span className="font-mono text-[10px] text-white/20 tracking-widest hidden sm:inline">
        [&nbsp;SCORE:&nbsp;
      </span>
      <motion.span
        className="font-mono text-[11px] font-bold tracking-wider"
        style={{ color: text, textShadow: `0 0 8px ${glow}` }}
        animate={{ opacity: [1, 0.65, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        {score}%
      </motion.span>
      <span className="font-mono text-[10px] text-white/20 tracking-widest hidden sm:inline">
        &nbsp;]
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// NOTIFICATION BELL
// ─────────────────────────────────────────────────────────

function NotifBell({ count }) {
  const [hover, setHover] = useState(false);
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.93 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="relative flex items-center justify-center w-8 h-8 rounded-lg border border-white/[0.07] transition-colors duration-200 cursor-pointer"
      style={{ background: hover ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.025)" }}
      aria-label="Notifications"
    >
      <Bell size={14} className="text-white/35" />
      {count > 0 && (
        <span
          className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold text-black"
          style={{ background: "#10b981", boxShadow: "0 0 6px rgba(16,185,129,0.7)" }}
        >
          {count}
        </span>
      )}
    </motion.button>
  );
}

// ─────────────────────────────────────────────────────────
// AVATAR / PROFILE CHIP
// ─────────────────────────────────────────────────────────

function ProfileChip({ operator, onLogout }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-white/[0.08] transition-all duration-200 cursor-pointer"
        style={{
          background: open ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.025)",
          backdropFilter: "blur(8px)",
        }}
      >
        {/* avatar */}
        {operator.avatar ? (
          <img src={operator.avatar} alt={operator.name}
            className="w-6 h-6 rounded-lg object-cover" />
        ) : (
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center border border-white/[0.1]"
            style={{ background: "rgba(16,185,129,0.12)" }}
          >
            <User size={12} className="text-emerald-400" />
          </div>
        )}

        {/* name */}
        <div className="hidden md:flex flex-col items-start leading-none gap-0.5 mt-0.5">
          <span className="text-[12px] font-semibold text-white/80 tracking-tight">
            {operator.name}
          </span>
          <span className="text-[9px] text-white/30 font-mono tracking-wide">
            {operator.role}
          </span>
        </div>

        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22 }}
          className="hidden md:block ml-1"
        >
          <ChevronDown size={12} className="text-white/25" />
        </motion.div>
      </motion.button>

      {/* dropdown */}
      <AnimatePresence>
        {open && (
          <>
            {/* backdrop dismiss */}
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-2xl border border-white/[0.08] overflow-hidden"
              style={{
                background: "rgba(9,9,11,0.92)",
                backdropFilter: "blur(28px)",
                boxShadow: "0 20px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)",
              }}
            >
              {/* user card */}
              <div className="px-4 py-3.5 border-b border-white/[0.06] bg-white/[0.01]">
                <div className="text-[12px] font-semibold text-white/80">{operator.name}</div>
                <div className="text-[10px] text-white/30 font-mono tracking-wide mt-1">{operator.role}</div>
              </div>

              {/* menu items */}
              <div className="py-1">
                {[
                  { label: "Profile Settings", onClick: () => navigate("/Profile") },
                  { label: "API Keys",         onClick: () => {} },
                  { label: "Documentation",    onClick: () => {} },
                ].map(item => (
                  <button
                    key={item.label}
                    onClick={() => { item.onClick(); setOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-[12px] font-medium text-white/40 hover:text-white/80 hover:bg-white/[0.035] transition-all duration-150 cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="border-t border-white/[0.06]" />

              {/* logout row */}
              <button
                onClick={() => { onLogout(); setOpen(false); }}
                className="w-full text-left px-4 py-3 text-[12px] font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/[0.07] transition-all duration-150 flex items-center gap-2 cursor-pointer"
              >
                <LogOut size={13} /> Terminate Session
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// NAV LINK
// ─────────────────────────────────────────────────────────

function NavLink({ link, active, onClick }) {
  const Icon    = link.icon;
  const isActive = active === link.label;
  const [hover, setHover] = useState(false);

  return (
    <motion.button
      onClick={() => onClick(link)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors duration-200 outline-none select-none cursor-pointer"
      style={{
        color: isActive
          ? "#ffffff"
          : hover
          ? "rgba(255,255,255,0.75)"
          : "rgba(255,255,255,0.4)",
        background: "transparent",
      }}
      whileTap={{ scale: 0.95 }}
    >
      {/* active pill background */}
      <AnimatePresence>
        {isActive && (
          <motion.span
            layoutId="nav-active-pill"
            className="absolute inset-0 rounded-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            style={{
              background: "rgba(255,255,255,0.06)",
              border:     "1px solid rgba(255,255,255,0.08)",
              boxShadow:  "inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          />
        )}
      </AnimatePresence>

      {/* hover background — only when not active */}
      {!isActive && hover && (
        <motion.span
          className="absolute inset-0 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          style={{ background: "rgba(255,255,255,0.025)" }}
        />
      )}

      {/* icon */}
      <span className="relative z-10 flex-shrink-0">
        <Icon
          size={14}
          style={{
            color: isActive
              ? "#10b981" // emerald-500
              : hover
              ? "rgba(255,255,255,0.55)"
              : "rgba(255,255,255,0.25)",
            transition: "color 0.2s",
            filter: isActive ? "drop-shadow(0 0 6px rgba(16,185,129,0.5))" : "none",
          }}
        />
      </span>

      {/* label */}
      <span className="relative z-10 tracking-tight whitespace-nowrap">{link.label}</span>

      {/* active bottom glow line */}
      <AnimatePresence>
        {isActive && (
          <motion.span
            layoutId="nav-active-line"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px rounded-full"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "60%", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ background: "linear-gradient(90deg, transparent, rgba(16,185,129,0.8), transparent)" }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────

export default function Navbar() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const operator = user ? {
    name: user.fullName || "Operator",
    role: user.targetRole || "Undefined Track",
    score: 65, // Mock score for now
    avatar: user.profilePicture || null,
    notifs: 2, // Mock notifications
  } : {
    name: "Loading...",
    role: "Syncing Vector...",
    score: 0,
    avatar: null,
    notifs: 0,
  };

  const handleLogout = async () => {
    if (logout) await logout();
    navigate("/login");
  };

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-white/[0.08]"
      style={{
        background:     "rgba(9,9,11,0.80)", // Matches bg-[#09090b]/80
        backdropFilter: "blur(28px)",
        WebkitBackdropFilter: "blur(28px)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.03), 0 4px 24px rgba(0,0,0,0.35)",
      }}
    >
      {/* subtle top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-px pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.45) 30%, rgba(6,182,212,0.35) 60%, transparent 100%)",
        }}
      />

      <div className="mx-auto max-w-[1200px] h-14 px-4 sm:px-6 flex items-center justify-between gap-6">

        {/* ── LEFT: BRAND ── */}
        <div className="flex items-center gap-3 flex-shrink-0 cursor-pointer" onClick={() => navigate("/")}>
          {/* logo mark */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <motion.span
                className="block w-2 h-2 rounded-full bg-emerald-400"
                animate={{ scale: [1, 1.25, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                style={{ boxShadow: "0 0 10px rgba(16,185,129,0.95), 0 0 20px rgba(16,185,129,0.45)" }}
              />
            </div>
            <span className="text-white font-bold text-[15px] tracking-tight leading-none" style={{ letterSpacing: "-0.02em" }}>
              NextNode
            </span>
          </div>

          {/* version tag */}
          <span className="font-mono text-[9.5px] text-white/20 tracking-widest px-1.5 py-0.5 rounded-md border border-white/[0.06] bg-white/[0.02] hidden sm:block">
            v1.0
          </span>

          {/* vertical divider */}
          <div className="w-px h-4 bg-white/[0.08] hidden lg:block" />

          {/* environment chip */}
          <span className="font-mono text-[9px] font-bold text-emerald-400/60 tracking-widest hidden lg:block">
            OPERATOR_ACTIVE
          </span>
        </div>

        {/* ── CENTER: NAV LINKS ── */}
        <nav className="hidden md:flex items-center gap-1 relative">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.label}
              link={link}
              active={activeTab}
              onClick={(clickedLink) => {
                setActiveTab(clickedLink.label);
                if (clickedLink.path) navigate(clickedLink.path);
              }}
            />
          ))}

          {/* MORE DROPDOWN */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer">
              <Activity className="w-4 h-4" />
              <span>More Tools</span>
              <ChevronDown className="w-3 h-3 opacity-50" />
            </button>
            <div className="absolute top-full right-0 mt-2 w-48 py-2 bg-[#09090b] border border-white/[0.08] rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              {MORE_LINKS.map(link => {
                const Icon = link.icon;
                return (
                  <div
                    key={link.label}
                    onClick={() => {
                      setActiveTab(link.label);
                      if (link.path) navigate(link.path);
                    }}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-zinc-400 hover:text-emerald-400 hover:bg-emerald-400/10 cursor-pointer transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </div>
                );
              })}
            </div>
          </div>
        </nav>

        {/* ── RIGHT: OPERATOR STATUS ── */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <ReadinessBadge score={operator.score} />

          <div className="w-px h-4 bg-white/[0.07] hidden sm:block" />

          <NotifBell count={operator.notifs} />

          <ProfileChip operator={operator} onLogout={handleLogout} />
        </div>
      </div>

      {/* ── MOBILE NAV STRIP (Horizontal Scroll) ── */}
      <div
        className="md:hidden flex items-center gap-1 px-3 pb-2 pt-1 overflow-x-auto"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }} // Hides scrollbar in FF/IE
      >
        {/* Hides scrollbar in Chrome/Safari/Edge */}
        <style>{`
          .md\\:hidden::-webkit-scrollbar { display: none; }
        `}</style>
        
        {NAV_LINKS.map(link => (
          <NavLink
            key={link.label}
            link={link}
            active={activeTab}
            onClick={(clickedLink) => {
              setActiveTab(clickedLink.label);
              if (clickedLink.path) navigate(clickedLink.path);
            }}
          />
        ))}
        {MORE_LINKS.map(link => (
          <NavLink
            key={link.label}
            link={link}
            active={activeTab}
            onClick={(clickedLink) => {
              setActiveTab(clickedLink.label);
              if (clickedLink.path) navigate(clickedLink.path);
            }}
          />
        ))}
      </div>
    </header>
  );
}