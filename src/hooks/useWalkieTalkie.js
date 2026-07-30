import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";

export function useWalkieTalkie(interviewId, currentCode = "") {
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const isRecordingRef = useRef(false);
  const isThinkingRef = useRef(false);
  const isSpeakingRef = useRef(false);

  const setRecording = (val) => { setIsRecording(val); isRecordingRef.current = val; };
  const setThinking = (val) => { setIsThinking(val); isThinkingRef.current = val; };
  const setSpeaking = (val) => { setIsSpeaking(val); isSpeakingRef.current = val; };

  const [messages, setMessages] = useState([]);
  const [volume, setVolume] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const codeRef = useRef(currentCode);
  const silenceTimerRef = useRef(null);
  const socketRef = useRef(null);
  
  // Microphone visualizer refs
  const micAudioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const mediaStreamRef = useRef(null);
  
  // ElevenLabs Playback refs
  const playbackAudioCtxRef = useRef(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef([]);
  const volumeIntervalRef = useRef(null);

  const currentFullTextRef = useRef("");
  const accumulatedModelTextRef = useRef("");

  useEffect(() => {
    codeRef.current = currentCode;
  }, [currentCode]);

  const stopPlayback = () => {
    activeSourcesRef.current.forEach(source => {
      try { source.stop(); } catch(e) {}
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;
    setSpeaking(false);
    setVolume(0);
    if (volumeIntervalRef.current) clearInterval(volumeIntervalRef.current);
  };

  // --- WebSocket Connection ---
  useEffect(() => {
    if (!interviewId) return;

    const socket = io("http://localhost:5000", {
      withCredentials: true,
    });
    socketRef.current = socket;

    // Live UI text updates
    socket.on("chat_chunk", (data) => {
      currentFullTextRef.current += data.text;
      accumulatedModelTextRef.current += data.text;
      
      setMessages(prev => {
        const newMessages = [...prev];
        if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === "model") {
          newMessages[newMessages.length - 1] = { role: "model", text: accumulatedModelTextRef.current };
        }
        return newMessages;
      });
    });

    // ElevenLabs Audio chunks
    socket.on("chat_audio", async (data) => {
      setThinking(false);
      setSpeaking(true);
      
      if (!playbackAudioCtxRef.current) {
        playbackAudioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      const audioCtx = playbackAudioCtxRef.current;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      try {
        const audioBuffer = await audioCtx.decodeAudioData(data.audio);
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioCtx.destination);
        
        // Calculate gapless start time
        let startTime = Math.max(nextStartTimeRef.current, audioCtx.currentTime);
        source.start(startTime);
        nextStartTimeRef.current = startTime + audioBuffer.duration;
        
        activeSourcesRef.current.push(source);

        // Visual feedback simulator for ElevenLabs voice
        if (!volumeIntervalRef.current) {
           volumeIntervalRef.current = setInterval(() => {
              setVolume(0.3 + Math.random() * 0.4);
           }, 100);
        }
        
        source.onended = () => {
          activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
          
          if (activeSourcesRef.current.length === 0) {
             setSpeaking(false);
             setVolume(0);
             if (volumeIntervalRef.current) {
                clearInterval(volumeIntervalRef.current);
                volumeIntervalRef.current = null;
             }
             nextStartTimeRef.current = 0;
             
             // Auto-loop
             setTimeout(() => {
                if (!isRecordingRef.current && !isThinkingRef.current) {
                   startRecording();
                }
             }, 300);
          }
        };
      } catch (err) {
        console.error("Audio decode error", err);
      }
    });

    // Fallback if ElevenLabs is out of credits
    socket.on("chat_fallback_tts", (data) => {
      setThinking(false);
      setSpeaking(true);
      
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(data.text);
      
      utterance.onend = () => {
         setSpeaking(false);
         setTimeout(() => {
            if (!isRecordingRef.current && !isThinkingRef.current) {
               startRecording();
            }
         }, 300);
      };
      
      synth.speak(utterance);
    });

    socket.on("chat_complete", (data) => {
      setMessages(data.messages);
    });

    socket.on("chat_error", (errorMsg) => {
      console.error("Socket error", errorMsg);
      setMessages(prev => [...prev, { role: "model", text: "Error: " + errorMsg }]);
      setThinking(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connect error", err);
      setMessages(prev => {
        const newMessages = [...prev];
        if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === "model") {
          newMessages[newMessages.length - 1] = { role: "model", text: "Connection Error: " + err.message };
        } else {
          newMessages.push({ role: "model", text: "Connection Error: " + err.message });
        }
        return newMessages;
      });
      setThinking(false);
    });

    socket.on("connect", () => {
       console.log("WebSocket connected successfully!");
    });

    return () => {
      socket.disconnect();
      stopPlayback();
    };
  }, [interviewId]);

  const getMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      micAudioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = micAudioCtxRef.current.createMediaStreamSource(stream);
      analyserRef.current = micAudioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      const updateVolume = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setVolume(Math.min(1, avg / 128));
        animationFrameRef.current = requestAnimationFrame(updateVolume);
      };
      
      updateVolume();
      return stream;
    } catch (err) {
      console.error("Microphone access denied:", err);
      return null;
    }
  };

  const startRecording = async () => {
    // Barge-in interruption
    if (isSpeakingRef.current) {
      stopPlayback();
    }
    
    const stream = await getMicrophone();
    if (!stream) return;

    finalTranscriptRef.current = "";
    setLiveTranscript("");

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        finalTranscriptRef.current = transcript;
        setLiveTranscript(transcript);

        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        
        silenceTimerRef.current = setTimeout(() => {
          if (transcript.trim().length > 0 && isRecordingRef.current) {
            stopRecording();
          }
        }, 1500);
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          setLiveTranscript("Microphone permission denied.");
        } else {
          setLiveTranscript(`Error: ${event.error}`);
        }
      };

      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Error starting speech recognition:", err);
      }
    } else {
      console.warn("Speech recognition not supported in this browser.");
      setLiveTranscript("Browser does not support Speech Recognition.");
    }

    setRecording(true);
  };

  const stopRecording = async () => {
    if (isRecordingRef.current) {
      setRecording(false);
      setThinking(true);
      
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch(err) {}
      }

      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (micAudioCtxRef.current) {
        micAudioCtxRef.current.close().catch(() => {});
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      setVolume(0);

      const text = finalTranscriptRef.current.trim();
      if (text.length > 0) {
        sendText(text);
      } else {
        setThinking(false);
        setLiveTranscript("");
      }
    }
  };

  const initInterview = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/interview/${interviewId}`, { withCredentials: true });
      if (res.data.success) {
        const fetchedMessages = res.data.interview.messages || [];
        setMessages(fetchedMessages);
        
        if (fetchedMessages.length === 0) {
          setThinking(true);
          sendText("[System]: The candidate has just joined the interview room. Please welcome them and ask your first technical question.", true);
        }
      }
    } catch (err) {
      console.error("Failed to fetch interview", err);
    }
  };

  const sendText = async (text, hidden = false) => {
    try {
      if (!hidden) {
        setMessages(prev => [...prev, { role: "user", text }]);
        setMessages(prev => [...prev, { role: "model", text: "" }]);
      }

      currentFullTextRef.current = "";
      accumulatedModelTextRef.current = "";

      if (socketRef.current) {
        socketRef.current.emit("chat_message", {
          interviewId,
          userText: text,
          code: codeRef.current
        });
      }
    } catch (err) {
      console.error("Failed to send text", err);
      if (!hidden) {
        setMessages(prev => [...prev, { role: "model", text: "Error connecting to AI. Please try speaking again." }]);
      }
      setThinking(false);
    }
  };

  return {
    isRecording,
    isThinking,
    isSpeaking,
    volume,
    messages,
    liveTranscript,
    initInterview,
    startRecording,
    stopRecording
  };
}
