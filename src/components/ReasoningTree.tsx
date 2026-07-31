import React from 'react';
import { GitCommit, GitBranch, CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react';
import { ChatMessage } from '../types';
import { MisconceptionBadge } from './MisconceptionBadge';

interface ReasoningTreeProps {
  messages: ChatMessage[];
  problemTitle: string;
}

export const ReasoningTree: React.FC<ReasoningTreeProps> = ({ messages, problemTitle }) => {
  const steps = messages.filter(m => m.sender === 'gemma_tutor' || m.misconceptionType);

  return (
    <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <GitBranch className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-base text-white">Reasoning Tree & Step Graph</h3>
        </div>
        <span className="text-xs text-slate-400 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">
          Visual Step Map
        </span>
      </div>

      <p className="text-xs text-slate-400">
        This flowchart maps your thought process for <strong>{problemTitle}</strong>, highlighting hints, corrections, and error branches.
      </p>

      {/* Vertical Timeline / Tree Nodes */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:via-purple-500 before:to-emerald-500">
        
        {steps.map((msg, index) => {
          const isError = msg.misconceptionType && msg.misconceptionType !== 'NONE';
          const isSuccess = msg.text.includes('Brilliant work') || msg.text.includes('Aha') || msg.text.includes('🎉');

          return (
            <div key={msg.id || index} className="relative group">
              
              {/* Node Icon on Timeline */}
              <div className={`absolute -left-[31px] top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition ${
                isSuccess
                  ? 'bg-emerald-950 border-emerald-400 text-emerald-300'
                  : isError
                  ? 'bg-pink-950 border-pink-400 text-pink-300'
                  : 'bg-indigo-950 border-indigo-400 text-indigo-300'
              }`}>
                {isSuccess ? <CheckCircle2 className="w-3.5 h-3.5" /> : isError ? <AlertTriangle className="w-3 h-3" /> : index + 1}
              </div>

              {/* Node Card */}
              <div className={`p-3.5 rounded-xl border transition ${
                isSuccess
                  ? 'bg-emerald-950/20 border-emerald-500/30'
                  : isError
                  ? 'bg-pink-950/20 border-pink-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}>
                
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-semibold text-slate-300">
                    {msg.stepNumber ? `Step ${msg.stepNumber}` : `Guidance #${index + 1}`}
                  </span>
                  <span className="text-[10px]">{msg.timestamp}</span>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {msg.text}
                </p>

                {/* Render misconception badge if diagnostic occurred */}
                {isError && msg.misconceptionType && (
                  <div className="mt-2">
                    <MisconceptionBadge
                      type={msg.misconceptionType}
                      explanation={msg.misconceptionExplanation}
                      nudge={msg.suggestedNudge}
                      compact={false}
                    />
                  </div>
                )}

              </div>

            </div>
          );
        })}

        {steps.length === 0 && (
          <div className="text-xs text-slate-500 italic py-4">
            Begin answering questions to generate your Socratic reasoning tree...
          </div>
        )}

      </div>

    </div>
  );
};
