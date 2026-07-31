import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  Camera, 
  Lightbulb, 
  BrainCircuit, 
  Sparkles, 
  Lock, 
  HeartHandshake,
  Paperclip,
  User,
  Zap,
  HelpCircle,
  BookOpen,
  ArrowRight,
  Image as ImageIcon,
  PanelLeft,
  Menu,
  X
} from 'lucide-react';
import { Problem, ChatMessage, MisconceptionType } from '../types';
import { GemmaService } from '../services/gemmaService';
import { SpeechService } from '../services/speechService';
import { MisconceptionBadge } from './MisconceptionBadge';
import katex from 'katex';

interface SocraticChatProps {
  problem?: Problem;
  onProblemSolved: (stepsCount: number, hintsCount: number) => void;
  onOpenImageUpload: () => void;
  onOpenScratchpad: () => void;
  autoSpeak: boolean;
  onMessagesChange?: (messages: ChatMessage[]) => void;
  onToggleSidebar?: () => void;
  attachedImageSrc?: string | null;
  attachedQuestionText?: string | null;
}

export const SocraticChat: React.FC<SocraticChatProps> = ({
  problem,
  onProblemSolved,
  onOpenImageUpload,
  onOpenScratchpad,
  autoSpeak,
  onMessagesChange,
  onToggleSidebar,
  attachedImageSrc,
  attachedQuestionText
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintsUsedCount, setHintsUsedCount] = useState(0);
  const [consecutiveErrors, setConsecutiveErrors] = useState(0);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [activeModelName, setActiveModelName] = useState<string>('Gemma 4');
  const [selectedZoomImage, setSelectedZoomImage] = useState<string | null>(null);

  useEffect(() => {
    GemmaService.checkOllamaStatus().then(status => {
      if (status.modelName) {
        setActiveModelName(status.modelName);
      }
    });
  }, []);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Handle problem or attached image initialization
  useEffect(() => {
    if (attachedImageSrc && attachedQuestionText) {
      // 1. Student Message with attached circuit image
      const studentMsg: ChatMessage = {
        id: `msg-img-user-${Date.now()}`,
        sender: 'student',
        text: attachedQuestionText,
        imageAttachment: attachedImageSrc,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      // 2. Gemma AI Tutor Socratic response asking for method selection with hint
      const tutorMsg: ChatMessage = {
        id: `msg-img-tutor-${Date.now() + 1}`,
        sender: 'gemma_tutor',
        text: `I see your attached circuit diagram and your question: "${attachedQuestionText}".\n\n💡 **Hint for Step 1 - Method Selection**: Which solving method or approach would you prefer to use to solve this circuit?\n\n- **Option 1**: Nodal Analysis (KCL at nodes v1, v2, v3)\n- **Option 2**: Mesh / Loop Analysis (KVL for loops I1, I2, I3)\n- **Option 3**: Equivalent Component Simplification`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stepNumber: 1,
        misconceptionType: 'NONE'
      };

      const initList = [studentMsg, tutorMsg];
      setMessages(initList);
      setHintLevel(0);
      setHintsUsedCount(0);
      setConsecutiveErrors(0);

      if (onMessagesChange) onMessagesChange(initList);
      if (autoSpeak) SpeechService.speak(tutorMsg.text);

    } else if (problem && problem.initialQuestion && problem.id !== 'empty-default') {
      const initialMsg: ChatMessage = {
        id: 'init-1',
        sender: 'gemma_tutor',
        text: problem.initialQuestion,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        stepNumber: 1
      };
      const initList = [initialMsg];
      setMessages(initList);
      setHintLevel(0);
      setHintsUsedCount(0);
      setConsecutiveErrors(0);

      if (onMessagesChange) onMessagesChange(initList);
      if (autoSpeak) SpeechService.speak(problem.initialQuestion);

    } else {
      setMessages([]);
    }
  }, [problem, attachedImageSrc, attachedQuestionText, autoSpeak]);

  const prevMessagesLengthRef = useRef(messages.length);

  // Scroll to bottom only when a new message is added or loading starts
  useEffect(() => {
    if (messages.length > prevMessagesLengthRef.current || isLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      prevMessagesLengthRef.current = messages.length;
    }
    if (onMessagesChange) {
      onMessagesChange(messages);
    }
  }, [messages.length, isLoading]);

  // Helper to render LaTeX math nicely
  const renderMathText = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\$[^\$]+\$)/g);

    return (
      <span>
        {parts.map((part, i) => {
          if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
            const math = part.slice(1, -1);
            try {
              const html = katex.renderToString(math, { throwOnError: false });
              return (
                <span
                  key={i}
                  className="inline-block px-1.5 py-0.5 font-mono text-indigo-300 font-semibold"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            } catch {
              return <code key={i} className="text-indigo-300 font-mono">{part}</code>;
            }
          }
          return <span key={i}>{part}</span>;
        })}
      </span>
    );
  };

  // Handle Speech Recognition Mic Toggle
  const handleToggleListening = () => {
    if (isListening) {
      SpeechService.stopListening();
      setIsListening(false);
    } else {
      const success = SpeechService.initRecognition(
        (transcript) => {
          setInputText(transcript);
        },
        () => setIsListening(false),
        (error) => console.warn("STT Error:", error)
      );

      if (success) {
        setIsListening(true);
        SpeechService.startListening();
      }
    }
  };

  // Handle TTS Audio Readout
  const handleSpeakMessage = (msgId: string, text: string) => {
    if (activeSpeechId === msgId) {
      SpeechService.stopSpeaking();
      setActiveSpeechId(null);
    } else {
      setActiveSpeechId(msgId);
      SpeechService.speak(
        text,
        () => setActiveSpeechId(msgId),
        () => setActiveSpeechId(null)
      );
    }
  };

  // Submit Student Message to Gemma Socratic Engine
  const handleSubmit = async (overrideInput?: string) => {
    const textToSend = overrideInput !== undefined ? overrideInput : inputText;
    if (!textToSend.trim() || isLoading) return;

    const studentMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'student',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, studentMsg];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      const activeProblemText = problem?.problemStatement || attachedQuestionText || textToSend;
      const targetConcept = problem?.targetConcept || 'Circuit & Diagram Analysis';

      const guidance = await GemmaService.generateSocraticGuidance(
        activeProblemText,
        targetConcept,
        messages,
        textToSend,
        hintLevel,
        consecutiveErrors
      );

      const isError = guidance.misconceptionType && guidance.misconceptionType !== 'NONE';
      if (isError) {
        setConsecutiveErrors(prev => prev + 1);
      } else if (guidance.isCorrect) {
        setConsecutiveErrors(0);
      }

      const tutorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'gemma_tutor',
        text: guidance.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        misconceptionType: guidance.misconceptionType,
        misconceptionExplanation: guidance.misconceptionExplanation,
        suggestedNudge: guidance.suggestedNudge,
        stepNumber: messages.filter(m => m.sender === 'gemma_tutor').length + 1
      };

      setMessages(prev => [...prev, tutorMsg]);

      if (
        guidance.isFinalAnswerReached ||
        guidance.text.includes('CONGRATULATIONS') || 
        guidance.text.includes('FANTASTIC JOB') ||
        guidance.text.includes('Aha') || 
        guidance.text.includes('🎉')
      ) {
        onProblemSolved(newHistory.length, hintsUsedCount);
      }

      if (autoSpeak) {
        handleSpeakMessage(tutorMsg.id, tutorMsg.text);
      }
    } catch (err) {
      console.error("Gemma Socratic Query error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Request Progressive Hint
  const handleRequestHint = () => {
    const nextLevel = Math.min(hintLevel + 1, 3);
    setHintLevel(nextLevel);
    setHintsUsedCount(prev => prev + 1);

    const hintLabels = [
      '',
      '💡 Requesting Level 1 Gentle Hint...',
      '💡 Requesting Level 2 Easy Concept Reminder...',
      '💡 Requesting Level 3 Micro-Step Breakdown...'
    ];

    handleSubmit(hintLabels[nextLevel]);
  };

  // Quick Prompt Cards for Welcome Screen
  const QUICK_PROMPTS = [
    {
      title: "Linear Equation",
      query: "How do I solve 3x + 12 = 27?",
      icon: "📐",
      color: "border-indigo-500/30 hover:border-indigo-500"
    },
    {
      title: "Circuit Resistance",
      query: "Find equivalent resistance of 6Ω and 3Ω resistors in parallel connected to 4Ω series",
      icon: "⚡",
      color: "border-amber-500/30 hover:border-amber-500"
    },
    {
      title: "Physics Kinematics",
      query: "A car accelerates at 3 m/s² for 6 seconds from rest. Calculate total displacement.",
      icon: "🏎️",
      color: "border-emerald-500/30 hover:border-emerald-500"
    },
    {
      title: "Attach Circuit Image",
      action: onOpenImageUpload,
      query: "Attach circuit diagram, graph, or handwritten schematic photo",
      icon: "📷",
      color: "border-purple-500/30 hover:border-purple-500"
    }
  ];

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto relative">
      
      {/* Top ChatGPT / Gemini Header Bar */}
      <div className="sticky top-0 z-20 flex items-center justify-between p-3.5 px-4 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="flex items-center space-x-2">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              title="Toggle Sidebar (Chat History & Sessions)"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition mr-1"
            >
              <PanelLeft className="w-4 h-4 text-indigo-400" />
            </button>
          )}
          <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30">
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-bold text-sm text-white tracking-tight">
                {problem?.title || (attachedImageSrc ? 'Circuit / Diagram Session' : 'StepWise Socratic AI')}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-indigo-300 font-mono">
                {activeModelName}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenScratchpad}
            title="Open Scratchpad"
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Scratchpad</span>
          </button>

          <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
            <Lock className="w-3 h-3 text-amber-400" />
            <span>AI Teacher: Zero Final Answers Revealed</span>
          </span>
        </div>
      </div>

      {/* Encouragement Banner if struggling */}
      {consecutiveErrors >= 2 && (
        <div className="mx-4 mt-3 p-3 rounded-2xl bg-pink-950/40 border border-pink-500/30 flex items-center justify-between text-xs text-pink-200">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-pink-400 shrink-0" />
            <span>
              <strong>You're doing great!</strong> Gemma has simplified the next hint to make it super easy for you.
            </span>
          </div>
        </div>
      )}

      {/* Main Stream Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        
        {/* ChatGPT / Gemini Welcome Screen if no messages */}
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-12 text-center space-y-8 animate-fadeIn">
            
            {/* Sparkle Icon */}
            <div className="mx-auto w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-2xl shadow-indigo-500/30">
              <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                <BrainCircuit className="w-8 h-8 text-indigo-400 animate-pulse-subtle" />
              </div>
            </div>

            {/* Welcome Heading */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                What would you like to solve today?
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                StepWise is your AI tutor powered by Gemma. Type any question or attach a circuit diagram/graph below—I will guide you step-by-step without giving away direct answers!
              </p>
            </div>

            {/* Quick Prompt Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {QUICK_PROMPTS.map((card, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    if (card.action) {
                      card.action();
                    } else {
                      handleSubmit(card.query);
                    }
                  }}
                  className={`p-3.5 rounded-2xl bg-slate-900/80 border ${card.color} cursor-pointer hover:bg-slate-900 transition flex items-start space-x-3 group`}
                >
                  <span className="text-lg shrink-0">{card.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-bold text-xs text-white group-hover:text-indigo-300 transition flex items-center justify-between">
                      <span>{card.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      "{card.query}"
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        ) : (
          /* Active Messages Stream */
          messages.map((msg) => {
            const isTutor = msg.sender === 'gemma_tutor';

            return (
              <div key={msg.id} className="flex space-x-3 sm:space-x-4 max-w-3xl mx-auto">
                
                {/* Avatar */}
                <div className="shrink-0 mt-0.5">
                  {isTutor ? (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Message Content */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-200">
                      {isTutor ? 'StepWise (Gemma AI)' : 'You'}
                    </span>
                    <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                  </div>

                  {/* Render Attached Image Preview with Click-to-Zoom */}
                  {msg.imageAttachment && (
                    <div className="my-2.5 max-w-sm rounded-2xl overflow-hidden border border-indigo-500/40 bg-slate-950 p-2 shadow-lg group">
                      <div className="relative cursor-pointer overflow-hidden rounded-xl" onClick={() => setSelectedZoomImage(msg.imageAttachment!)}>
                        <img
                          src={msg.imageAttachment}
                          alt="Attached circuit or graph diagram"
                          className="rounded-xl max-h-72 object-contain w-full group-hover:scale-105 transition-transform duration-200"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-semibold text-white gap-1">
                          <span>Click to Zoom Diagram</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-indigo-300 font-mono block mt-1.5 px-1 font-semibold">
                        📷 Attached Circuit / Graph Diagram
                      </span>
                    </div>
                  )}

                  {/* Misconception Alert Banner */}
                  {isTutor && msg.misconceptionType && msg.misconceptionType !== 'NONE' && (
                    <MisconceptionBadge
                      type={msg.misconceptionType}
                      explanation={msg.misconceptionExplanation}
                      nudge={msg.suggestedNudge}
                    />
                  )}

                  {/* Body Text */}
                  <div className={`text-xs sm:text-sm leading-relaxed ${
                    isTutor ? 'text-slate-100 font-sans' : 'text-slate-200 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 inline-block'
                  }`}>
                    <div className="whitespace-pre-line">{renderMathText(msg.text)}</div>
                  </div>

                  {/* Audio TTS Button */}
                  {isTutor && (
                    <div className="pt-1 flex items-center space-x-3">
                      <button
                        onClick={() => handleSpeakMessage(msg.id, msg.text)}
                        className={`text-[11px] font-medium flex items-center gap-1 transition ${
                          activeSpeechId === msg.id ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{activeSpeechId === msg.id ? 'Speaking...' : 'Listen'}</span>
                      </button>

                      {msg.stepNumber && (
                        <span className="text-[10px] text-slate-600 font-mono">
                          Step {msg.stepNumber}
                        </span>
                      )}
                    </div>
                  )}

                </div>

              </div>
            );
          })
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex space-x-3 max-w-3xl mx-auto">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center animate-spin">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center space-x-2 text-xs text-indigo-400 pt-1.5">
              <span>Gemma AI is formulating your next Socratic hint...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating ChatGPT / Gemini Bottom Input Pill */}
      <div className="p-4 bg-slate-900/95 backdrop-blur-md border-t-2 border-indigo-500/30 shadow-[0_-4px_24px_rgba(99,102,241,0.15)]">
        
        <div className="max-w-3xl mx-auto space-y-2">

          
          {/* Easy Action Chips Above Input for Impatient Students */}
          {messages.length > 0 && (
            <div className="flex items-center justify-between text-xs text-slate-400 px-1 overflow-x-auto gap-2">
              <div className="flex items-center space-x-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleRequestHint}
                  disabled={isLoading || hintLevel >= 3}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-500/30 text-[11px] font-semibold transition disabled:opacity-40"
                >
                  <Lightbulb className="w-3 h-3 text-amber-400" />
                  <span>⚡ Make Hint Super Easy ({3 - hintLevel} left)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit("Give me a quick 5-second clue!")}
                  disabled={isLoading}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500/30 text-[11px] font-semibold transition disabled:opacity-40"
                >
                  <span>🔍 Quick 5-Second Clue</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmit("Break this step down into simple choices A or B")}
                  disabled={isLoading}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 text-[11px] font-semibold transition disabled:opacity-40 hidden sm:flex"
                >
                  <span>🎯 Give me Choice A or B</span>
                </button>
              </div>

              <span className="text-[10px] text-slate-500 hidden md:inline shrink-0">
                AI Teacher • Fun & Easy Clues
              </span>
            </div>
          )}

          {/* Gemini/ChatGPT Style Pill Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="relative flex items-center bg-slate-800/80 border-2 border-indigo-500/60 rounded-full shadow-2xl shadow-indigo-500/20 p-1.5 focus-within:border-indigo-400 focus-within:shadow-indigo-400/40 focus-within:shadow-xl transition-all duration-300 ring-1 ring-indigo-500/20"
          >
            
            {/* Attachment Button for Circuit / Diagram Image */}
            <button
              type="button"
              onClick={onOpenImageUpload}
              title="Attach Circuit Diagram, Graph, or Math Photo"
              className="p-2.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition ml-1"
            >
              <Paperclip className="w-4 h-4 text-indigo-400" />
            </button>

            {/* Microphone STT Button */}
            <button
              type="button"
              onClick={handleToggleListening}
              title={isListening ? "Stop Microphone" : "Speak reasoning out loud (Voice STT)"}
              className={`p-2.5 rounded-full transition ${
                isListening
                  ? 'bg-red-500/20 text-red-400 animate-pulse'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4 text-red-400" /> : <Mic className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* Input Text Field */}
            <input
              type="text"
              id="chat-input"
              name="chat-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isListening
                  ? "Listening to your voice..."
                  : "Ask any math, circuit, physics, or coding question..."
              }
              disabled={isLoading}
              className="flex-1 px-3 py-2 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 text-white transition shadow-md shadow-indigo-500/20 mr-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

      {/* Full-Screen Image Zoom Lightbox Modal */}
      {selectedZoomImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn cursor-zoom-out"
          onClick={() => setSelectedZoomImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-indigo-500/40 bg-slate-950 p-2 shadow-2xl">
            <button
              onClick={() => setSelectedZoomImage(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-black/80 text-white hover:bg-red-600 transition z-10 text-xs font-bold"
            >
              ✕ Close Zoom
            </button>
            <img
              src={selectedZoomImage}
              alt="Full zoom circuit diagram"
              className="max-h-[85vh] w-auto object-contain rounded-xl mx-auto"
            />
            <div className="p-2 text-center text-xs text-slate-300 font-mono font-semibold">
              📷 Handwritten Circuit / Graph Diagram (Full Resolution Inspection)
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
