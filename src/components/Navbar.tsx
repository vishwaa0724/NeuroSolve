import React from 'react';
import { 
  GraduationCap, 
  BrainCircuit, 
  ShieldCheck, 
  Sparkles, 
  Cpu, 
  Volume2, 
  VolumeX, 
  BarChart3,
  BookOpen
} from 'lucide-react';
import { OllamaStatus } from '../types';

interface NavbarProps {
  activeTab: 'student' | 'teacher';
  setActiveTab: (tab: 'student' | 'teacher') => void;
  ollamaStatus: OllamaStatus;
  autoSpeak: boolean;
  setAutoSpeak: (val: boolean) => void;
  onOpenScratchpad: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  ollamaStatus,
  autoSpeak,
  setAutoSpeak,
  onOpenScratchpad
}) => {
  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & Tagline */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <BrainCircuit className="h-5 w-5 text-indigo-400 animate-pulse-subtle" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                StepWise
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Gemma Socratic AI
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Zero Direct Answers • 3-Tier Misconception AI • Teacher Commitment Device
            </p>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center space-x-1 sm:space-x-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('student')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'student'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Student Workspace</span>
          </button>

          <button
            onClick={() => setActiveTab('teacher')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'teacher'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Teacher Commitment Portal</span>
            <span className="sm:hidden">Teacher</span>
          </button>
        </div>

        {/* Right Tools & Gemma Status */}
        <div className="flex items-center space-x-2">
          
          {/* Scratchpad Button */}
          <button
            onClick={onOpenScratchpad}
            title="Open Interactive Scratchpad"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          >
            <BookOpen className="w-4 h-4 text-purple-400" />
          </button>

          {/* Auto-Voice Output Toggle */}
          <button
            onClick={() => setAutoSpeak(!autoSpeak)}
            title={autoSpeak ? "Auto Voice Output ON" : "Auto Voice Output OFF"}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
              autoSpeak 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{autoSpeak ? 'Voice TTS: ON' : 'Voice TTS: OFF'}</span>
          </button>

          {/* Gemma Status Badge */}
          <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${
            ollamaStatus.isConnected && !ollamaStatus.isSimulatedFallback
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
              : 'bg-indigo-950/40 border-indigo-500/30 text-indigo-300'
          }`}>
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>{ollamaStatus.modelName}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          </div>

        </div>

      </div>
    </header>
  );
};
