
import React, { useState, useRef, useEffect } from 'react';
import { Icons, Icons3D } from '../constants';
import { UserProfile, FoodLogEntry } from '../types';
import { chatWithCoach, ChatMessage } from '../services/geminiService';

interface AiCoachProps {
  userProfile: UserProfile;
  foodLogs: FoodLogEntry[];
}

// Simple Markdown Parser component
const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\*\*.*?\*\*|\n)/g); // Split by bold syntax and newlines
  
  return (
    <span className="leading-7">
      {parts.map((part, i) => {
        if (part === '\n') return <br key={i} className="block content-[''] mb-2" />;
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-bold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
        }
        // Handle bullet points manually for cleaner rendering
        if (part.trim().startsWith('* ') || part.trim().startsWith('- ')) {
            const content = part.trim().substring(2);
            return <span key={i} className="block pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-emerald-500 mb-1">{content}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};

const AiCoach: React.FC<AiCoachProps> = ({ userProfile, foodLogs }) => {
  // Load history from localStorage
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
        const saved = localStorage.getItem('nutriscan_chat_history');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
  });

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Save history to localStorage whenever messages change
  useEffect(() => {
    localStorage.setItem('nutriscan_chat_history', JSON.stringify(messages));
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isTyping) return;

    // Add User Message
    const userMsg: ChatMessage = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
        // Fetch AI Response
        const responseText = await chatWithCoach(textToSend, messages, userProfile, foodLogs);
        setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
        setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting. Please try again." }]);
    } finally {
        setIsTyping(false);
        // Keep focus on input for rapid messaging on desktop, 
        // maybe avoid on mobile to prevent keyboard popping up unexpectedly
        if (window.innerWidth > 768) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }
  };

  const startListening = () => {
    // Check support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser. Please use Chrome or Safari.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);

    recognition.onstart = () => {
        setIsListening(true);
    };

    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
            setInput(prev => prev ? `${prev} ${transcript}` : transcript);
        }
    };

    recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
            alert("Microphone access blocked. Please allow microphone access in your browser settings to use voice commands.");
        } else if (event.error === 'no-speech') {
            // Ignore no-speech errors, just stop listening UI
            return;
        } else {
             // Optional: Alert for other errors
             // alert("Voice recognition error: " + event.error);
        }
    };

    recognition.onend = () => {
        setIsListening(false);
    };

    try {
        recognition.start();
    } catch (e) {
        console.error("Failed to start recognition", e);
        setIsListening(false);
    }
  };

  const handleClearHistory = () => {
      setMessages([]);
      localStorage.removeItem('nutriscan_chat_history');
  };

  const quickChips = [
    { label: "Rate my Day", icon: <Icons.Chart className="w-3 h-3"/>, query: "Analyze my food logs for today. How did I do?" },
    { label: "Suggest Snack", icon: <Icons3D.Apple className="w-3 h-3"/>, query: "Suggest a healthy snack based on my remaining calories." },
    { label: "High Protein?", icon: <Icons.Flame className="w-3 h-3"/>, query: "Which foods that I ate today were highest in protein?" },
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-50 dark:bg-slate-950 animate-fade-in relative overflow-hidden">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 pt-12 pb-4 px-6 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 z-20 flex items-center justify-between transition-all duration-300">
             <div className="flex items-center gap-3">
                 <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 p-[2px] shadow-lg shadow-indigo-500/20">
                        <div className="w-full h-full bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
                            <Icons.Robot className="w-5 h-5 text-indigo-500"/>
                        </div>
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    </div>
                 </div>
                 <div>
                    <h1 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">NutriCoach</h1>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        AI Nutritionist <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span> Online
                    </span>
                 </div>
             </div>
             <button onClick={handleClearHistory} className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-wider px-3 py-1 bg-slate-100 dark:bg-slate-900 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10">
                 Clear
             </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto pt-28 pb-64 scroll-smooth no-scrollbar px-4 relative z-0">
            {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] opacity-0 animate-[fadeIn_0.5s_ease-out_0.2s_forwards]">
                    <div className="w-24 h-24 bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-2xl shadow-indigo-500/10 border border-white/50 dark:border-white/5 relative">
                        <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full"></div>
                        <Icons3D.Coach className="w-12 h-12 relative z-10" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 text-center tracking-tight">Hello, {userProfile.name}</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-center max-w-xs mb-10 text-base leading-relaxed font-medium">
                        I've analyzed your goal of <span className="text-emerald-500 font-bold">{userProfile.targetWeight}kg</span>. Ask me anything about your diet or logs.
                    </p>
                </div>
            ) : (
                <div className="space-y-8 max-w-2xl mx-auto">
                    {messages.map((msg, idx) => {
                        const isUser = msg.role === 'user';
                        return (
                            <div key={idx} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-[slideUp_0.3s_ease-out]`}>
                                <div className={`flex max-w-[90%] sm:max-w-[80%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                                    {/* Avatar */}
                                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm mt-1 ${isUser ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300' : 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30'}`}>
                                        {isUser ? userProfile.name.charAt(0) : <Icons.Robot className="w-4 h-4"/>}
                                    </div>
                                    
                                    {/* Bubble */}
                                    <div className={`group relative px-6 py-4 rounded-3xl text-[15px] leading-relaxed shadow-sm ${
                                        isUser 
                                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-tr-sm' 
                                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800 rounded-tl-sm'
                                    }`}>
                                        <FormattedText text={msg.text} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            
            {/* Typing Indicator */}
            {isTyping && (
                <div className="flex w-full justify-start animate-fade-in mt-4 max-w-2xl mx-auto pl-[3rem]">
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-5 py-4 rounded-3xl rounded-tl-sm shadow-sm inline-flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-[bounce_1.4s_infinite_0ms]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-[bounce_1.4s_infinite_200ms]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-[bounce_1.4s_infinite_400ms]"></div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} className="h-6" />
        </div>

        {/* Footer / Input Area */}
        <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none">
            {/* Gradient Mask */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent dark:from-slate-950 dark:via-slate-950/95 h-full backdrop-blur-md"></div>
            
            {/* Input Container */}
            <div className="relative z-40 px-4 pb-28 pt-4 pointer-events-auto max-w-xl mx-auto space-y-4">
                
                {/* Quick Chips (Only show when not typing and input is empty) */}
                {!isTyping && !input && (
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mask-linear-fade">
                        {quickChips.map((chip, i) => (
                            <button 
                                key={i} 
                                onClick={() => handleSend(chip.query)}
                                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-indigo-500 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all active:scale-95 whitespace-nowrap"
                            >
                                {chip.icon}
                                {chip.label}
                            </button>
                        ))}
                    </div>
                )}

                <form 
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }} 
                    className="flex items-end gap-2 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] shadow-xl shadow-slate-200/50 dark:shadow-black/50 transition-all focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/50"
                >
                    <div className="flex-1 relative flex items-center">
                        <button 
                            type="button"
                            onClick={startListening}
                            className={`ml-3 p-2 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-indigo-500'}`}
                            title="Voice Input"
                        >
                            <Icons.Mic className="w-5 h-5" />
                        </button>
                        <input 
                            ref={inputRef}
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isListening ? "Listening..." : "Message NutriCoach..."}
                            className="w-full bg-transparent border-none px-3 py-4 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0 text-[16px] max-h-32"
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={!input.trim() || isTyping}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shrink-0 mb-0.5 ${
                            input.trim() && !isTyping
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:scale-105 active:scale-95' 
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-700 cursor-not-allowed'
                        }`}
                    >
                        {isTyping ? (
                             <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                             <Icons.ArrowRight className="w-5 h-5"/>
                        )}
                    </button>
                </form>
            </div>
        </div>
    </div>
  );
};

export default AiCoach;
