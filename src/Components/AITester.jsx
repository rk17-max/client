import { useState, useEffect } from "react";
import axios from "axios";
import { Terminal, Play, Settings2, Cpu, Zap, Activity } from "lucide-react";
import Navbar from "./Navbar";

export default function AITester() {
  const [provider, setProvider] = useState("gemini");
  const [model, setModel] = useState("gemini-3.6-flash");
  const [sysPrompt, setSysPrompt] = useState("You are a helpful AI assistant.");
  const [userPrompt, setUserPrompt] = useState("What is the capital of France?");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [liveModels, setLiveModels] = useState([]);

  useEffect(() => {
    const loadModels = async () => {
      setFetchingModels(true);
      try {
        const res = await axios.get(`http://localhost:5000/user/ai/sandbox/models?provider=${provider}`, { withCredentials: true });
        if (res.data.success) {
          setLiveModels(res.data.models || []);
          if (res.data.models?.length > 0) {
            setModel(res.data.models[0]);
          } else {
            setModel("");
          }
        }
      } catch (err) {
        console.error("Failed to fetch live models", err);
        setLiveModels([]);
      } finally {
        setFetchingModels(false);
      }
    };
    loadModels();
  }, [provider]);

  const handleTest = async () => {
    setLoading(true);
    setOutput("Executing Sandbox Request...\nWaiting for model response...");
    try {
      const res = await axios.post("http://localhost:5000/user/ai/sandbox", {
        provider,
        model,
        sysPrompt,
        userPrompt,
        temperature,
        maxTokens
      }, { withCredentials: true });

      if (res.data.success) {
        setOutput(res.data.output);
      } else {
        setOutput("Error: " + res.data.message);
      }
    } catch (err) {
      setOutput("Request Failed:\n" + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const getModelOptions = () => {
    return liveModels;
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <Navbar />
      
      <div className="max-w-[1200px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Panel: Configuration */}
        <div className="lg:col-span-1 flex flex-col gap-5">
          <div className="rounded-xl border border-white/[0.08] bg-black/40 p-5 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
              <Settings2 size={16} className="text-blue-400" />
              <h2 className="font-mono text-sm tracking-widest uppercase text-white/70">Engine Config</h2>
            </div>
            
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-white/40 uppercase tracking-widest font-mono mb-1.5 block">Provider</label>
                <select 
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white/80 focus:outline-none focus:border-blue-500/50"
                  value={provider}
                  onChange={(e) => {
                    setProvider(e.target.value);
                    setModel("");
                  }}
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="github">GitHub Models (GPT/DeepSeek)</option>
                  <option value="nvidia">NVIDIA NIM (GLM/Minimax)</option>
                  <option value="mistral">Mistral AI</option>
                  <option value="groq">Groq (Llama/Mixtral)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/40 uppercase tracking-widest font-mono mb-1.5 block">Model</label>
                <select 
                  className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white/80 focus:outline-none focus:border-blue-500/50"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={fetchingModels}
                >
                  <option value="" disabled>{fetchingModels ? "Fetching live models..." : "Select Model"}</option>
                  {getModelOptions().map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs text-white/40 uppercase tracking-widest font-mono mb-1.5 block">Temp: {temperature}</label>
                  <input type="range" min="0" max="2" step="0.1" value={temperature} onChange={e => setTemperature(e.target.value)} className="w-full" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-white/40 uppercase tracking-widest font-mono mb-1.5 block">Tokens</label>
                  <input type="number" value={maxTokens} onChange={e => setMaxTokens(e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-1 text-sm text-white/80 focus:outline-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-black/40 p-5 backdrop-blur-xl flex-1 flex flex-col">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
              <Cpu size={16} className="text-purple-400" />
              <h2 className="font-mono text-sm tracking-widest uppercase text-white/70">System Prompt</h2>
            </div>
            <textarea 
              className="w-full flex-1 bg-white/[0.02] border border-white/[0.05] rounded-lg p-3 text-sm text-white/80 focus:outline-none focus:border-purple-500/50 resize-none font-mono"
              value={sysPrompt}
              onChange={e => setSysPrompt(e.target.value)}
              placeholder="System behavior instructions..."
            />
          </div>
        </div>

        {/* Right Panel: Prompts & Output */}
        <div className="lg:col-span-2 flex flex-col gap-5 h-[calc(100vh-120px)]">
          
          <div className="rounded-xl border border-white/[0.08] bg-black/40 p-5 backdrop-blur-xl flex flex-col h-1/3">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
              <Zap size={16} className="text-amber-400" />
              <h2 className="font-mono text-sm tracking-widest uppercase text-white/70">User Request</h2>
            </div>
            <textarea 
              className="w-full flex-1 bg-white/[0.02] border border-white/[0.05] rounded-lg p-3 text-sm text-white/90 focus:outline-none focus:border-amber-500/50 resize-none font-mono"
              value={userPrompt}
              onChange={e => setUserPrompt(e.target.value)}
              placeholder="What do you want to ask the model?"
            />
            <div className="mt-3 flex justify-end">
              <button 
                onClick={handleTest}
                disabled={loading || !model}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-all font-mono font-bold tracking-wider disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Activity size={16} className="animate-spin" /> : <Play size={16} className="fill-emerald-400" />}
                {loading ? "EXECUTING..." : "TEST MODEL"}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-black/40 p-5 backdrop-blur-xl flex-1 flex flex-col min-h-0">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
              <Terminal size={16} className="text-emerald-400" />
              <h2 className="font-mono text-sm tracking-widest uppercase text-emerald-400/80">Terminal Output</h2>
            </div>
            <div className="w-full flex-1 bg-[#0a0a0c] border border-white/[0.05] rounded-lg p-4 text-[13px] text-green-400/90 overflow-y-auto font-mono whitespace-pre-wrap shadow-inner relative" style={{scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent"}}>
              {output || <span className="text-white/20">Awaiting execution command...</span>}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
