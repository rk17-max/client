import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Video, Plus, Clock, CheckCircle, ChevronRight, Trash2 } from "lucide-react";
import axios from "axios";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [isScheduling, setIsScheduling] = useState(false);
  const [topic, setTopic] = useState("Dynamic Programming");
  const [date, setDate] = useState("");
  const navigate = useNavigate();

  const fetchInterviews = async () => {
    try {
      const res = await axios.get("http://localhost:5000/interview/all", { withCredentials: true });
      if (res.data.success) {
        setInterviews(res.data.interviews);
      }
    } catch (err) {
      console.error("Failed to fetch interviews", err);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this interview?")) return;
    try {
      const res = await axios.delete(`http://localhost:5000/interview/${id}`, { withCredentials: true });
      if (res.data.success) {
        fetchInterviews();
      }
    } catch (err) {
      console.error("Failed to delete interview", err);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/interview/schedule",
        { topic, scheduledDate: date },
        { withCredentials: true }
      );
      if (res.data.success) {
        setIsScheduling(false);
        fetchInterviews();
      }
    } catch (err) {
      console.error("Failed to schedule", err);
    }
  };

  const upcoming = interviews.filter(i => i.status === "Scheduled");
  const past = interviews.filter(i => i.status === "Completed");

  return (
    <div className="min-h-screen bg-[#09090b] font-sans text-white">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Mock Interviews</h1>
            <p className="text-white/50">Schedule and manage your live FAANG-style voice interviews.</p>
          </div>
          <button 
            onClick={() => setIsScheduling(true)}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
          >
            <Plus size={18} />
            Schedule Interview
          </button>
        </div>

        {isScheduling && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#111113] border border-white/10 rounded-2xl p-6 mb-10">
            <h2 className="text-xl font-bold mb-6">Schedule New Mock Interview</h2>
            <form onSubmit={handleSchedule} className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm text-white/50 mb-2">Topic</label>
                <select 
                  value={topic} 
                  onChange={e => setTopic(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                >
                  <option>Dynamic Programming</option>
                  <option>Graphs & Trees</option>
                  <option>System Design</option>
                  <option>Arrays & Strings</option>
                  <option>Behavioral (Leadership)</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm text-white/50 mb-2">Date & Time</label>
                <input 
                  type="datetime-local" 
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                  style={{ colorScheme: 'dark' }}
                />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setIsScheduling(false)} className="px-6 py-3 border border-white/10 rounded-xl hover:bg-white/5 transition-all">Cancel</button>
                <button type="submit" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all">Confirm</button>
              </div>
            </form>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upcoming */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Clock className="text-amber-400" /> Upcoming 
            </h2>
            <div className="space-y-4">
              {upcoming.length === 0 && <p className="text-white/30 text-sm">No upcoming interviews scheduled.</p>}
              {upcoming.map(interview => (
                <div key={interview._id} className="bg-[#111113] border border-white/10 rounded-2xl p-5 hover:border-emerald-500/30 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg">{interview.topic}</h3>
                      <p className="text-white/50 text-sm mt-1">{new Date(interview.scheduledDate).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-mono">SCHEDULED</span>
                      <button onClick={() => handleDelete(interview._id)} className="text-white/30 hover:text-red-500 transition-colors p-1" title="Delete Interview">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate(`/interviews/live?id=${interview._id}`)}
                    className="w-full py-3 bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 border border-white/5 hover:border-emerald-500/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Video size={16} /> Enter Live Room
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Past */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <CheckCircle className="text-emerald-400" /> Past Interviews
            </h2>
            <div className="space-y-4">
              {past.length === 0 && <p className="text-white/30 text-sm">No past interviews.</p>}
              {past.map(interview => (
                <div key={interview._id} className="bg-[#111113] border border-white/10 rounded-2xl p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold">{interview.topic}</h3>
                      <p className="text-white/50 text-sm mt-1">{new Date(interview.scheduledDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-emerald-400 font-mono">
                        <span>Score: {interview.score || 0}/100</span>
                      </div>
                      <button onClick={() => handleDelete(interview._id)} className="text-white/30 hover:text-red-500 transition-colors p-1" title="Delete Interview">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
