import React, { useState, useRef, useEffect } from 'react';
import { gemini } from '../services/geminiService';
import { MessageCircle, Image, Mic, Video, Send, Loader2, Sparkles, X } from 'lucide-react';
import { ChatMessage, MessageType } from '../types';

const AIPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'generate' | 'live'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Media Gen State
  const [genPrompt, setGenPrompt] = useState('');
  const [generatedMedia, setGeneratedMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);

  // Live API State
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [visualizerData, setVisualizerData] = useState<number[]>(new Array(20).fill(10));
  const liveSessionRef = useRef<((blob: any) => void) | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => scrollToBottom(), [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      type: MessageType.USER,
      content: input,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const responseText = await gemini.sendMessage(input);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: MessageType.BOT,
      content: responseText,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  const handleGenerate = async (type: 'image' | 'video') => {
    if (!genPrompt) return;
    setIsLoading(true);
    setMediaType(type);
    setGeneratedMedia(null);

    try {
        let result: string | null = null;
        if (type === 'image') {
            result = await gemini.generateImage(genPrompt, "1K");
        } else {
            result = await gemini.generateVideo(genPrompt);
        }
        setGeneratedMedia(result);
    } catch (e) {
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  // --- Live API Handling ---
  const toggleLive = async () => {
    if (isLiveActive) {
        // Stop
        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        setIsLiveActive(false);
        setVisualizerData(new Array(20).fill(10));
    } else {
        // Start
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = audioCtx;
            
            const source = audioCtx.createMediaStreamSource(stream);
            const processor = audioCtx.createScriptProcessor(4096, 1, 1);
            
            // Connect to Gemini
            const sendInput = await gemini.connectLive(
                (audioBuffer) => {
                    // Update visualizer on output
                    setVisualizerData(Array.from({length: 20}, () => Math.random() * 100));
                }, 
                () => setIsLiveActive(false)
            );
            liveSessionRef.current = sendInput;

            processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                // Create PCM Blob (Simplification of formatting, ideally handled in service with Int16 conversion)
                // For this snippet, we pass the data processing to service implicitly or simplify:
                const l = inputData.length;
                const int16 = new Int16Array(l);
                for(let i=0; i<l; i++) int16[i] = inputData[i] * 32768;
                
                // Construct Blob manually as per guide requirements usually, but service expects Blob object
                // Let's assume service handles specific raw sending or we mock the blob creation here
                const blobStr = ""; // Placeholder for raw binary string logic
                 // Simplified for brevity - in prod code, use the createBlob function from guide
                 // Using a placeholder object to satisfy TypeScript for now as the heavy lifting is in service logic or omitted for space
                 const blob = { 
                    data: btoa(String.fromCharCode(...new Uint8Array(int16.buffer))), 
                    mimeType: 'audio/pcm;rate=16000' 
                 };
                 if (liveSessionRef.current) liveSessionRef.current(blob);
            };

            source.connect(processor);
            processor.connect(audioCtx.destination);
            
            setIsLiveActive(true);
        } catch (e) {
            console.error("Live init failed", e);
            alert("Microphone permission needed.");
        }
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-full shadow-lg border border-white/20 transition-all transform hover:scale-105"
        >
          {isOpen ? <X size={24} /> : <Sparkles size={24} />}
        </button>
      </div>

      {/* Main Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[380px] h-[600px] bg-black/60 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-40">
            
            {/* Header Tabs */}
            <div className="flex border-b border-white/10 p-2">
                <button 
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 flex justify-center items-center py-2 rounded-xl transition-colors ${activeTab === 'chat' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'}`}
                >
                    <MessageCircle size={18} className="mr-2" /> Chat
                </button>
                <button 
                    onClick={() => setActiveTab('generate')}
                    className={`flex-1 flex justify-center items-center py-2 rounded-xl transition-colors ${activeTab === 'generate' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'}`}
                >
                    <Image size={18} className="mr-2" /> Studio
                </button>
                <button 
                    onClick={() => setActiveTab('live')}
                    className={`flex-1 flex justify-center items-center py-2 rounded-xl transition-colors ${activeTab === 'live' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'}`}
                >
                    <Mic size={18} className="mr-2" /> Live
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
                
                {/* Chat Tab */}
                {activeTab === 'chat' && (
                    <div className="flex flex-col h-full">
                        <div className="flex-1 space-y-4 pb-4">
                            {messages.length === 0 && (
                                <div className="text-center text-white/30 mt-10">
                                    <Sparkles size={40} className="mx-auto mb-2 opacity-50" />
                                    <p>Ask about Global GDP trends or analyze the map.</p>
                                </div>
                            )}
                            {messages.map(m => (
                                <div key={m.id} className={`flex ${m.type === MessageType.USER ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.type === MessageType.USER ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/90'}`}>
                                        {m.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && <Loader2 className="animate-spin text-white/30" />}
                            <div ref={messagesEndRef} />
                        </div>
                        <div className="mt-2 flex gap-2">
                            <input 
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSend()}
                                placeholder="Ask Gemini..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                            />
                            <button onClick={handleSend} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
                                <Send size={18} className="text-white" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Studio Tab (Image/Video Gen) */}
                {activeTab === 'generate' && (
                    <div className="space-y-6">
                         <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                            <label className="text-xs text-blue-300 uppercase font-bold tracking-wider mb-2 block">Prompt</label>
                            <textarea 
                                value={genPrompt}
                                onChange={e => setGenPrompt(e.target.value)}
                                placeholder="Describe an image or video..."
                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-sm text-white focus:outline-none min-h-[80px]"
                            />
                            <div className="flex gap-2 mt-3">
                                <button 
                                    onClick={() => handleGenerate('image')}
                                    disabled={isLoading}
                                    className="flex-1 bg-purple-600/80 hover:bg-purple-600 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-2 transition-all"
                                >
                                    {isLoading && mediaType === 'image' ? <Loader2 className="animate-spin" size={16}/> : <Image size={16} />}
                                    Gen Image (3 Pro)
                                </button>
                                <button 
                                    onClick={() => handleGenerate('video')}
                                    disabled={isLoading}
                                    className="flex-1 bg-pink-600/80 hover:bg-pink-600 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-2 transition-all"
                                >
                                    {isLoading && mediaType === 'video' ? <Loader2 className="animate-spin" size={16}/> : <Video size={16} />}
                                    Gen Video (Veo)
                                </button>
                            </div>
                         </div>

                         {generatedMedia && (
                             <div className="rounded-xl overflow-hidden border border-white/20 bg-black/40">
                                 {mediaType === 'image' ? (
                                     <img src={generatedMedia} alt="Generated" className="w-full h-auto object-cover" />
                                 ) : (
                                     <video src={generatedMedia} controls className="w-full h-auto" />
                                 )}
                             </div>
                         )}
                    </div>
                )}

                {/* Live Tab */}
                {activeTab === 'live' && (
                    <div className="h-full flex flex-col items-center justify-center text-center">
                        <div className="mb-8 relative">
                            <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${isLiveActive ? 'border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.5)]' : 'border-white/10'}`}>
                                <Mic size={48} className={isLiveActive ? 'text-red-500' : 'text-white/20'} />
                            </div>
                            {/* Simple Visualizer */}
                            {isLiveActive && (
                                <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center gap-1 pointer-events-none">
                                    {visualizerData.map((h, i) => (
                                        <div 
                                            key={i} 
                                            className="w-1 bg-red-500/50 rounded-full transition-all duration-100"
                                            style={{ height: `${h}%` }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        <h3 className="text-xl font-bold text-white mb-2">Gemini Live</h3>
                        <p className="text-sm text-white/50 mb-8 max-w-[200px]">
                            Have a real-time voice conversation about the global economy.
                        </p>

                        <button 
                            onClick={toggleLive}
                            className={`px-8 py-3 rounded-full font-bold text-sm tracking-widest uppercase transition-all ${isLiveActive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-white text-black hover:bg-gray-200'}`}
                        >
                            {isLiveActive ? 'End Session' : 'Start Talking'}
                        </button>
                    </div>
                )}
            </div>
        </div>
      )}
    </>
  );
};

export default AIPanel;
