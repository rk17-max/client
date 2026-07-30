import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Send, Terminal, Shield, Sparkles, User, Loader2, Award, Code2, Play } from "lucide-react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import Navbar from "./Navbar";
import { useAuth } from "../context/AuthContext";

export default function Mentor() {
  const { user, refreshUser } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeHomework, setActiveHomework] = useState(null);
  const [code, setCode] = useState("");
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const fetchActiveHomework = async () => {
    try {
      const res = await axios.get("http://localhost:5000/user/homework/active", { withCredentials: true });
      if (res.data.success && res.data.homework) {
        setActiveHomework(res.data.homework);
      } else {
        setActiveHomework(null);
      }
    } catch (err) {
      console.error("Failed to fetch active homework");
    }
  };

  useEffect(() => {
    fetchActiveHomework();
    if (user && messages.length === 0) {
      setMessages([
        {
          role: "model",
          text: `Initialization complete. Welcome back, Operator. I have analyzed your FAANG Readiness profile. Your weakest domain is currently **${user.weakestDomain || "Pending"}** and you have completed **${user.aiHomeworkCompleted || 0}** homework missions. How shall we proceed with your training?`
        }
      ]);
    }
  }, [user]);

  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/user/ai/chat",
        {
          message: userMessage.text,
          history: messages.map(m => ({ role: m.role, text: m.text }))
        },
        { withCredentials: true }
      );

      if (res.data.success) {
        setMessages((prev) => [...prev, { role: "model", text: res.data.text }]);
        // Refresh active homework in case AI assigned one (which creates it in DB)
        fetchActiveHomework();
      }
    } catch (error) {
      console.error("Mentor Chat Error:", error);
      setMessages((prev) => [...prev, { role: "model", text: "ERROR: Communication with AI Matrix severed. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const submitCode = async () => {
    if (!code.trim() || !activeHomework || isSubmittingCode) return;
    setIsSubmittingCode(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/user/ai/submit",
        {
          code,
          homeworkId: activeHomework._id
        },
        { withCredentials: true }
      );

      if (res.data.success) {
        setMessages((prev) => [...prev, { role: "model", text: res.data.text }]);
        if (res.data.passed) {
          refreshUser();
          setActiveHomework(null); // Clear active homework
          setCode(""); // Clear code
        }
      }
    } catch (error) {
      console.error("Submit Code Error:", error);
      setMessages((prev) => [...prev, { role: "model", text: "ERROR: Code evaluation failed." }]);
    } finally {
      setIsSubmittingCode(false);
    }
  };

  return (
    <div className="h-screen bg-[#09090b] flex flex-col font-sans overflow-hidden">
      <Navbar />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 py-4 flex gap-4 h-[calc(100vh-64px)]">
        
        {/* LEFT PANE: Chat window */}
        <div className={`flex flex-col h-full bg-[#0a0a0c] border border-white/[0.08] rounded-2xl overflow-hidden transition-all duration-300 ${activeHomework ? "w-1/2" : "w-full max-w-[1000px] mx-auto"}`}>
          {/* Header Stats */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-black/20">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
                <Terminal size={18} />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white/90">Bar-Raiser AI Mentor</h1>
                <p className="text-[10px] text-white/40 font-mono tracking-widest uppercase">Target Role: {user?.targetRole || "SDE"}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/[0.08] rounded-xl">
              <Award size={14} className="text-emerald-400" />
              <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">Missions:</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">{user?.aiHomeworkCompleted || 0}</span>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 custom-scrollbar">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "model" && (
                  <div className="w-8 h-8 shrink-0 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Sparkles size={14} />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                  msg.role === "user" 
                    ? "bg-white/[0.05] border border-white/[0.08] text-white/90"
                    : "bg-transparent text-white/80"
                }`}>
                  {msg.role === "model" ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-black prose-pre:border prose-pre:border-white/[0.08] prose-emerald">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap text-sm">{msg.text}</div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="w-8 h-8 shrink-0 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/50">
                    <User size={14} />
                  </div>
                )}
              </motion.div>
            ))}

            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Loader2 size={14} className="animate-spin" />
                </div>
                <div className="flex items-center text-xs font-mono text-emerald-400/50">
                  Processing algorithmic payload...
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-4 bg-black/20 border-t border-white/[0.08]">
            <form onSubmit={sendMessage} className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask for your daily homework, or ask for a hint..."
                className="w-full bg-black/40 border border-white/[0.1] rounded-xl pl-4 pr-12 py-3.5 text-sm text-white/90 placeholder:text-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none custom-scrollbar"
                rows={2}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute right-3 bottom-3 p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black disabled:opacity-50 disabled:bg-white/[0.05] disabled:text-white/30 transition-all"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT PANE: AI Arena Code Editor (Only visible if activeHomework exists) */}
        {activeHomework && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-1/2 flex flex-col h-full bg-[#0a0a0c] border border-emerald-500/20 rounded-2xl overflow-hidden relative shadow-[0_0_30px_rgba(16,185,129,0.05)]"
          >
            {/* Active Problem Header */}
            <div className="px-5 py-4 border-b border-emerald-500/20 bg-emerald-500/5">
              <div className="flex items-center gap-2 mb-2">
                <Code2 size={16} className="text-emerald-400" />
                <h2 className="text-sm font-bold text-emerald-400 tracking-wide uppercase font-mono">Active Arena Mission</h2>
                <span className="ml-auto px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
                  EVALUATION PENDING
                </span>
              </div>
              <div className="prose prose-invert prose-sm max-w-none prose-emerald text-white/90 max-h-[35vh] overflow-y-auto custom-scrollbar pr-3 mt-3 pb-2">
                <ReactMarkdown>{activeHomework.problemStatement}</ReactMarkdown>
              </div>
            </div>

            {/* Code Editor */}
            <div className="flex-1 relative bg-[#050505] p-4">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="// Write your optimal solution here..."
                className="w-full h-full bg-transparent text-emerald-50 font-mono text-[13px] leading-relaxed resize-none focus:outline-none custom-scrollbar"
                spellCheck="false"
              />
            </div>

            {/* Submit Action */}
            <div className="p-4 border-t border-emerald-500/20 bg-emerald-500/5 flex justify-end">
              <button
                onClick={submitCode}
                disabled={!code.trim() || isSubmittingCode}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono text-sm rounded-xl transition-all disabled:opacity-50"
              >
                {isSubmittingCode ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    JUDGING...
                  </>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" />
                    SUBMIT TO AI JUDGE
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
        
      </main>
    </div>
  );
}
