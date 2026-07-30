import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mic, PhoneOff, Code2, Terminal, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useWalkieTalkie } from "../hooks/useWalkieTalkie";

export default function LiveInterview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const interviewId = searchParams.get("id");

  const [code, setCode] = useState("");

  const {
    isRecording,
    isThinking,
    isSpeaking,
    volume,
    messages,
    liveTranscript,
    initInterview,
    startRecording,
    stopRecording
  } = useWalkieTalkie(interviewId, code);

  useEffect(() => {
    if (interviewId) {
      initInterview();
    }
  }, [interviewId]);

  return (
    <div className="h-screen bg-[#050505] font-sans flex flex-col text-white overflow-hidden relative">
      
      {/* HEADER */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/5 bg-black/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg border ${isRecording || isSpeaking ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/10 text-white/50"}`}>
            <Terminal size={18} />
          </div>
          <div>
            <h1 className="font-bold tracking-wide">Mock Interview Room</h1>
            <p className="text-xs text-white/50 uppercase tracking-widest font-mono">
              {isRecording ? "RECORDING..." : isThinking ? "PROCESSING..." : isSpeaking ? "AI SPEAKING" : "PUSH TO TALK ACTIVE"}
            </p>
          </div>
        </div>

        <button 
          onClick={() => navigate("/interviews")}
          className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all border border-red-500/20 flex items-center gap-2"
        >
          <PhoneOff size={18} />
          <span className="text-sm font-bold uppercase tracking-wider">Leave</span>
        </button>
      </header>

      {/* MAIN SPLIT PANE */}
      <main className="flex-1 flex w-full relative z-0">
        
        {/* LEFT: Interviewer Orb / Transcription */}
        <div className="w-1/2 flex flex-col h-full border-r border-white/5">
          
          {/* Active Orb Area */}
          <div className="flex-1 flex items-center justify-center relative select-none">
            <div className="relative flex items-center justify-center">
              
              {/* Outer Pulse (Recording or Speaking) */}
              {(isRecording || isSpeaking) && (
                <motion.div 
                  animate={{ scale: 1 + volume * 1.5, opacity: 0.2 + volume * 0.3 }}
                  transition={{ type: "tween", ease: "linear", duration: 0.1 }}
                  className={`absolute w-64 h-64 rounded-full blur-3xl ${isRecording ? "bg-emerald-500" : "bg-amber-500"}`}
                />
              )}
              
              {/* Core Orb */}
              <motion.div 
                onClick={() => {
                  if (isRecording) stopRecording();
                  else startRecording();
                }}
                animate={{ scale: (isRecording || isSpeaking) ? 1 + volume * 0.2 : 1 }}
                className={`w-32 h-32 rounded-full border-4 shadow-2xl flex flex-col items-center justify-center transition-colors duration-300 cursor-pointer ${
                  isRecording 
                    ? "border-emerald-400 bg-emerald-500/10 shadow-[0_0_50px_rgba(16,185,129,0.3)]" 
                    : isThinking
                    ? "border-purple-400 bg-purple-500/10 shadow-[0_0_50px_rgba(167,139,250,0.3)]"
                    : isSpeaking
                    ? "border-amber-400 bg-amber-500/10 shadow-[0_0_50px_rgba(251,191,36,0.3)]"
                    : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
                }`}
              >
                {isThinking ? (
                  <Loader2 size={32} className="text-purple-400 animate-spin" />
                ) : (
                  <Mic size={32} className={isRecording ? "text-emerald-400" : isSpeaking ? "text-amber-400" : "text-white/50"} />
                )}
              </motion.div>
            </div>
            
            {/* Status Hint */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center pointer-events-none w-[90%]">
              {isRecording && liveTranscript ? (
                <p className="text-emerald-400 font-medium italic text-sm truncate px-4">"{liveTranscript}"</p>
              ) : (
                <p className="text-white/50 text-sm font-medium">
                  {isRecording 
                    ? "Listening... (Auto-sends when you pause)" 
                    : isThinking 
                    ? "Evaluating..." 
                    : isSpeaking
                    ? "Interviewer speaking... (Click to interrupt)"
                    : "Click to Start Conversation"}
                </p>
              )}
            </div>
          </div>

          {/* Transcript Area */}
          <div className="h-[40vh] border-t border-white/5 bg-black/40 p-6 overflow-y-auto custom-scrollbar flex flex-col gap-4">
             {messages.length === 0 && <p className="text-white/20 text-sm italic text-center mt-4">Conversation will appear here...</p>}
             {messages.filter(msg => !msg.text.startsWith("[System]")).map((msg, idx) => (
               <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                  <span className={`text-[10px] uppercase font-mono mb-1 ${msg.role === "user" ? "text-emerald-500/50" : "text-amber-500/50"}`}>
                    {msg.role === "user" ? "YOU" : "INTERVIEWER"}
                  </span>
                  <div className={`px-4 py-3 rounded-2xl max-w-[85%] ${
                    msg.role === "user" 
                      ? "bg-white/10 border border-white/10 text-white/90 rounded-br-none" 
                      : "bg-amber-500/10 border border-amber-500/20 text-amber-50 rounded-bl-none prose prose-sm prose-invert"
                  }`}>
                    {msg.role === "user" ? msg.text : <ReactMarkdown>{msg.text}</ReactMarkdown>}
                  </div>
               </div>
             ))}
          </div>
        </div>

        {/* RIGHT: Code Editor */}
        <div className="w-1/2 flex flex-col h-full bg-[#0a0a0c]">
           <div className="px-5 py-3 border-b border-white/5 bg-black/20 flex items-center gap-2">
              <Code2 size={16} className="text-white/40" />
              <h2 className="text-xs font-bold text-white/50 tracking-wide uppercase font-mono">Whiteboard</h2>
           </div>
           
           <div className="flex-1 relative">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="// Write your code here.&#10;// When you speak to the AI, your code will be automatically sent to it for evaluation!"
                className="w-full h-full bg-transparent text-emerald-50 font-mono text-sm leading-relaxed resize-none focus:outline-none p-6 custom-scrollbar"
                spellCheck="false"
              />
           </div>
        </div>
        
      </main>
    </div>
  );
}
