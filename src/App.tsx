import React, { useState, useEffect } from 'react';
import { SocraticChat } from './components/SocraticChat';
import { TeacherDashboard } from './components/TeacherDashboard';
import { ReasoningTree } from './components/ReasoningTree';
import { ImageUploadModal } from './components/ImageUploadModal';
import { ScratchpadModal } from './components/ScratchpadModal';
import { AhaMomentModal } from './components/AhaMomentModal';
import { SAMPLE_PROBLEMS } from './data/sampleProblems';
import { Problem, OllamaStatus, ChatMessage, ChatSession } from './types';
import { GemmaService } from './services/gemmaService';
import { 
  BrainCircuit, 
  Sparkles, 
  Plus, 
  GraduationCap, 
  ShieldCheck, 
  Volume2, 
  VolumeX, 
  Cpu, 
  BookOpen, 
  GitBranch,
  Menu,
  X,
  Zap,
  MessageSquare,
  ChevronRight,
  Clock,
  Trash2,
  History
} from 'lucide-react';

const STORAGE_KEY = 'stepwise_chat_history_v1';

export function App() {
  const [activeTab, setActiveTab] = useState<'student' | 'teacher'>('student');
  const [currentProblem, setCurrentProblem] = useState<Problem | undefined>(undefined);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>(`session-${Date.now()}`);

  // Image attachment states
  const [attachedImageSrc, setAttachedImageSrc] = useState<string | null>(null);
  const [attachedQuestionText, setAttachedQuestionText] = useState<string | null>(null);
  
  // Chat History list
  const [chatHistory, setChatHistory] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Failed to load chat history:", e);
    }
    return [
      {
        id: 'hist-sample-1',
        title: 'Solving 3x + 12 = 27',
        timestamp: 'Yesterday',
        problem: SAMPLE_PROBLEMS[0],
        messages: [
          { id: 'm1', sender: 'gemma_tutor', text: 'Great question! Let\'s solve 3x + 12 = 27 together step-by-step. What is our first step?', timestamp: '4:15 PM', stepNumber: 1 },
          { id: 'm2', sender: 'student', text: 'Subtract 12 from both sides', timestamp: '4:16 PM' },
          { id: 'm3', sender: 'gemma_tutor', text: 'Spot on! That gives 3x = 15. Now what is the final step to isolate x?', timestamp: '4:16 PM', stepNumber: 2 }
        ],
        stepCount: 2
      }
    ];
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isReasoningTreeOpen, setIsReasoningTreeOpen] = useState(false);

  const [ollamaStatus, setOllamaStatus] = useState<OllamaStatus>({
    isConnected: false,
    modelName: 'gemma (simulated)',
    latencyMs: 0,
    isSimulatedFallback: true
  });
  const [autoSpeak, setAutoSpeak] = useState(false);

  // Modals
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isAhaModalOpen, setIsAhaModalOpen] = useState(false);

  // Solved Stats
  const [solvedStats, setSolvedStats] = useState<{ steps: number; hints: number } | null>(null);

  // Save chat history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chatHistory));
    } catch (e) {
      console.warn("Failed to save chat history:", e);
    }
  }, [chatHistory]);

  // Check Ollama Gemma status on mount
  useEffect(() => {
    const checkStatus = async () => {
      const status = await GemmaService.checkOllamaStatus();
      setOllamaStatus(status);
    };
    checkStatus();
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  // Update current active session in history when messages change
  const handleMessagesChange = (msgs: ChatMessage[]) => {
    setCurrentMessages(msgs);
    if (msgs.length > 0) {
      const firstUserMsg = msgs.find(m => m.sender === 'student')?.text || currentProblem?.title || 'Socratic Session';
      const sessionTitle = firstUserMsg.length > 30 ? firstUserMsg.slice(0, 30) + '...' : firstUserMsg;

      setChatHistory(prev => {
        const existingIdx = prev.findIndex(s => s.id === activeSessionId);
        const updatedSession: ChatSession = {
          id: activeSessionId,
          title: sessionTitle,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          problem: currentProblem,
          messages: msgs,
          stepCount: msgs.filter(m => m.sender === 'gemma_tutor').length
        };

        if (existingIdx >= 0) {
          const list = [...prev];
          list[existingIdx] = updatedSession;
          return list;
        } else {
          return [updatedSession, ...prev];
        }
      });
    }
  };

  const handleProblemSolved = (stepsCount: number, hintsCount: number) => {
    setSolvedStats({ steps: stepsCount, hints: hintsCount });
    setIsAhaModalOpen(true);
  };

  const handleImageAttached = (imageSrc: string, customQuestion: string) => {
    const newSessionId = `img-session-${Date.now()}`;
    const imageProblem: Problem = {
      id: `img-${Date.now()}`,
      title: 'Handwritten Circuit Analysis',
      subject: 'Physics',
      difficulty: 'Intermediate',
      problemStatement: customQuestion,
      latexFormula: '',
      referenceSteps: ['Handwritten RLC Circuit Analysis'],
      finalAnswerHidden: 'Solution',
      initialQuestion: `I see your attached circuit diagram and question: "${customQuestion}". Let's solve it step-by-step together! What solving method (Nodal Analysis, Mesh Analysis, or Component Simplification) would you prefer to use?`,
      targetConcept: 'RLC Circuit & Node Analysis'
    };
    setActiveSessionId(newSessionId);
    setAttachedImageSrc(imageSrc);
    setAttachedQuestionText(customQuestion);
    setCurrentProblem(imageProblem);
    setActiveTab('student');
  };

  // "+ New Chat" Button Handler
  const handleStartNewChat = () => {
    const newId = `session-${Date.now()}`;
    setActiveSessionId(newId);
    setAttachedImageSrc(null);
    setAttachedQuestionText(null);
    setCurrentProblem(undefined);
    setCurrentMessages([]);
    setActiveTab('student');
  };

  // Select past chat from history
  const handleSelectHistorySession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setAttachedImageSrc(null);
    setAttachedQuestionText(null);
    setCurrentProblem(session.problem);
    setCurrentMessages(session.messages);
    setActiveTab('student');
  };

  // Delete chat from history
  const handleDeleteHistorySession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    setChatHistory(prev => prev.filter(s => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      handleStartNewChat();
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden selection:bg-indigo-500 selection:text-white">
      
      {/* ChatGPT / Gemini Left Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900/90 backdrop-blur-xl border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        
        <div className="p-4 space-y-5 overflow-y-auto flex-1">
          
          {/* Logo & Brand Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-md shadow-indigo-500/20">
                <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <BrainCircuit className="h-4 h-4 text-indigo-400" />
                </div>
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white block">StepWise</span>
                <span className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider block">Gemma Socratic AI</span>
              </div>
            </div>

            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* "+ New Chat" Button */}
          <button
            onClick={handleStartNewChat}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 font-semibold text-xs text-white shadow-lg shadow-indigo-500/20 flex items-center justify-center space-x-2 transition group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
            <span>+ New Chat</span>
          </button>

          {/* Chat History Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <History className="w-3.5 h-3.5 text-indigo-400" />
                Recent Chats
              </span>
              <span className="text-[10px] text-slate-500 font-mono">{chatHistory.length}</span>
            </div>

            <div className="space-y-1">
              {chatHistory.map((sess) => (
                <div
                  key={sess.id}
                  onClick={() => handleSelectHistorySession(sess)}
                  className={`w-full p-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition cursor-pointer group ${
                    activeSessionId === sess.id && activeTab === 'student'
                      ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{sess.title}</span>
                  </div>

                  <button
                    onClick={(e) => handleDeleteHistorySession(e, sess.id)}
                    title="Delete Chat"
                    className="p-1 rounded text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {chatHistory.length === 0 && (
                <p className="text-[11px] text-slate-500 italic px-2 py-1">No saved chats yet.</p>
              )}
            </div>
          </div>

          {/* Practice Challenges Bank */}
          <div className="space-y-2 pt-2 border-t border-slate-800/60">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
              Practice Challenges
            </span>
            <div className="space-y-1">
              {SAMPLE_PROBLEMS.map((prob) => (
                <button
                  key={prob.id}
                  onClick={() => {
                    setCurrentProblem(prob);
                    setAttachedImageSrc(null);
                    setAttachedQuestionText(null);
                    setActiveSessionId(`sample-${prob.id}`);
                    setActiveTab('student');
                  }}
                  className={`w-full text-left p-2 rounded-xl text-xs font-medium flex items-center justify-between transition ${
                    currentProblem?.id === prob.id && activeTab === 'student'
                      ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/30'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{prob.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-1">{prob.subject}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Step Graph Button */}
          {activeTab === 'student' && (
            <button
              onClick={() => setIsReasoningTreeOpen(true)}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-medium text-indigo-300 flex items-center justify-between transition"
            >
              <div className="flex items-center space-x-2">
                <GitBranch className="w-4 h-4 text-indigo-400" />
                <span>Visual Reasoning Tree</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>
          )}

        </div>

        {/* Sidebar Bottom Controls */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/60">
          
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              onClick={() => setActiveTab('student')}
              className={`py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition ${
                activeTab === 'student' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student</span>
            </button>
            <button
              onClick={() => setActiveTab('teacher')}
              className={`py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition ${
                activeTab === 'teacher' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Teacher</span>
            </button>
          </div>

          {/* Gemma Status & Voice Toggle */}
          <div className="flex items-center justify-between text-xs pt-1">
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[11px] font-medium">{ollamaStatus.modelName}</span>
            </div>

            <button
              onClick={() => setAutoSpeak(!autoSpeak)}
              title={autoSpeak ? "Auto Voice TTS ON" : "Auto Voice TTS OFF"}
              className={`p-1.5 rounded-lg border transition ${
                autoSpeak ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

        </div>

      </aside>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Toggle Button */}
        <div className="lg:hidden p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 rounded-lg bg-slate-900 text-slate-300 border border-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-sm text-white">StepWise</span>
          <div className="w-9" />
        </div>

        {/* Content View */}
        {activeTab === 'student' ? (
          <SocraticChat
            key={activeSessionId}
            problem={currentProblem}
            attachedImageSrc={attachedImageSrc}
            attachedQuestionText={attachedQuestionText}
            onProblemSolved={handleProblemSolved}
            onOpenImageUpload={() => setIsImageModalOpen(true)}
            onOpenScratchpad={() => setIsScratchpadOpen(true)}
            autoSpeak={autoSpeak}
            onMessagesChange={handleMessagesChange}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />
        ) : (
          <div className="flex-1 overflow-y-auto">
            <TeacherDashboard />
          </div>
        )}

      </div>

      {/* Reasoning Tree Slide-over Drawer */}
      {isReasoningTreeOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <GitBranch className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">Reasoning Tree & Step Map</h3>
              </div>
              <button onClick={() => setIsReasoningTreeOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <ReasoningTree
              messages={currentMessages}
              problemTitle={currentProblem?.title || attachedQuestionText || 'Custom Circuit Session'}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onImageAttached={handleImageAttached}
      />

      <ScratchpadModal
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />

      <AhaMomentModal
        isOpen={isAhaModalOpen}
        onClose={() => setIsAhaModalOpen(false)}
        problemTitle={currentProblem?.title || attachedQuestionText || 'Circuit Challenge'}
        totalSteps={solvedStats?.steps || 4}
        timeSpentSec={180}
        hintsUsed={solvedStats?.hints || 1}
      />

    </div>
  );
}
