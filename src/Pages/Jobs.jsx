import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Briefcase, MapPin, Sparkles, Building, Loader2, CheckCircle2, X } from "lucide-react";
import Navbar from "../Components/Navbar";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("software engineer");
  const [location, setLocation] = useState("bangalore");
  const [country, setCountry] = useState("in");
  
  // Auto-Apply Modal State
  const [selectedJob, setSelectedJob] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [aiData, setAiData] = useState(null);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/jobs/search?role=${encodeURIComponent(role)}&location=${encodeURIComponent(location)}&country=${encodeURIComponent(country)}`, {
        withCredentials: true
      });
      setJobs(res.data.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line
  }, []);

  const handleAutoApply = async (job) => {
    setSelectedJob(job);
    setIsApplying(true);
    setAiData(null);
    try {
      const res = await axios.post("http://localhost:5000/jobs/auto-apply", {
        externalJobId: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description
      }, { withCredentials: true });
      
      setAiData(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to generate AI application.");
      setSelectedJob(null);
    }
    setIsApplying(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
            AI Job Board
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Find jobs and let Bar-Raiser AI automatically generate perfectly tailored cover letters and application answers based on your resume.
          </p>
        </div>

        {/* Search Bar */}
        <div className="flex gap-4 mb-10 max-w-4xl mx-auto">
          <div className="flex-[2] relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-zinc-500" />
            <input 
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="Job Title (e.g., Frontend Developer)"
            />
          </div>
          <div className="flex-1 relative">
            <select 
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
            >
              <option value="in">🇮🇳 India</option>
              <option value="us">🇺🇸 United States</option>
              <option value="gb">🇬🇧 United Kingdom</option>
              <option value="ca">🇨🇦 Canada</option>
              <option value="au">🇦🇺 Australia</option>
            </select>
          </div>
          <div className="flex-1 relative">
            <MapPin className="absolute left-3 top-3 w-5 h-5 text-zinc-500" />
            <input 
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="City (e.g., Bangalore)"
            />
          </div>
          <button 
            onClick={fetchJobs}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Search
          </button>
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900 border border-zinc-800 rounded-xl">
            <h3 className="text-xl font-bold text-white mb-2">No Jobs Found</h3>
            <p className="text-zinc-400">Try changing your location or job title to see more results.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={job.id} 
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-emerald-500/50 transition-colors flex flex-col h-full relative overflow-hidden"
              >
                {/* Source Badge */}
                <div className="absolute top-0 right-0 bg-zinc-800 text-xs font-semibold px-3 py-1 rounded-bl-xl text-zinc-400">
                  {job.source}
                </div>

                <div className="flex items-start justify-between mb-4 mt-2">
                  <div className="p-3 bg-zinc-800 rounded-lg">
                    <Briefcase className="w-6 h-6 text-emerald-400" />
                  </div>
                  
                  {job.matchScore && (
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1 font-bold">
                        <span className={job.matchScore >= 80 ? 'text-emerald-400' : job.matchScore >= 50 ? 'text-yellow-400' : 'text-red-400'}>
                          {job.matchScore >= 80 ? '🟢' : job.matchScore >= 50 ? '🟡' : '🔴'} {job.matchScore}%
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">AI Match</span>
                    </div>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2">{job.title}</h3>
                <div className="flex items-center gap-2 text-sm text-zinc-400 mb-2">
                  <Building className="w-4 h-4" />
                  {job.company}
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-400 mb-4">
                  <MapPin className="w-4 h-4" />
                  {job.location}
                </div>
                
                {job.matchReason && (
                  <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-3 mb-4 text-xs text-emerald-400/90 italic">
                    <Sparkles className="w-3 h-3 inline-block mr-1 text-emerald-500" />
                    {job.matchReason}
                  </div>
                )}

                <p className="text-zinc-500 text-sm line-clamp-3 mb-6 flex-grow">
                  {job.description}
                </p>
                
                <button 
                  onClick={() => handleAutoApply(job)}
                  className="w-full mt-auto flex items-center justify-center gap-2 bg-zinc-800 hover:bg-emerald-600 border border-zinc-700 hover:border-emerald-500 text-white py-2.5 rounded-lg font-medium transition-all group"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400 group-hover:text-white" />
                  Auto-Apply with AI
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Auto-Apply Review Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between p-6 border-b border-zinc-800 bg-zinc-900/50">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-400" />
                    AI Application Sandbox
                  </h2>
                  <p className="text-sm text-zinc-400">Reviewing application for {selectedJob.company}</p>
                </div>
                <button onClick={() => setSelectedJob(null)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-grow">
                {isApplying ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">Generating Application...</h3>
                    <p className="text-sm text-zinc-400 max-w-sm">
                      Bar-Raiser AI is reading the job description and writing a perfectly tailored cover letter using your resume data.
                    </p>
                  </div>
                ) : aiData ? (
                  <div className="space-y-6">
                    <div className="bg-emerald-950/30 border border-emerald-900/50 rounded-lg p-4 flex gap-3">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-emerald-400">Generation Complete</h4>
                        <p className="text-sm text-emerald-500/80">Review the auto-filled fields below before submitting.</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-1">Tailored Cover Letter</label>
                        <textarea 
                          className="w-full h-64 bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-white text-sm focus:border-emerald-500 focus:outline-none resize-none"
                          defaultValue={aiData.aiCoverLetter}
                        />
                      </div>
                      
                      {aiData.aiCustomAnswers && Object.entries(aiData.aiCustomAnswers).map(([key, value]) => (
                        <div key={key}>
                          <label className="block text-sm font-medium text-zinc-400 mb-1 capitalize">
                            Question: {key.replace(/([A-Z])/g, ' $1').trim()}
                          </label>
                          <textarea 
                            className="w-full h-24 bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-white text-sm focus:border-emerald-500 focus:outline-none resize-none"
                            defaultValue={value}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedJob(null)}
                  className="px-5 py-2.5 rounded-lg font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  disabled={isApplying || !aiData}
                  onClick={() => {
                    alert("Application Submitted & Saved to Database!");
                    setSelectedJob(null);
                  }}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  Confirm & Submit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
