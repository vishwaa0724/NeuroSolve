import React from 'react';
import { Brain, Cog, Calculator, HelpCircle } from 'lucide-react';
import { MisconceptionType } from '../types';

interface MisconceptionBadgeProps {
  type: MisconceptionType;
  explanation?: string;
  nudge?: string;
  compact?: boolean;
}

export const MisconceptionBadge: React.FC<MisconceptionBadgeProps> = ({
  type,
  explanation,
  nudge,
  compact = false
}) => {
  if (type === 'NONE') return null;

  const config = {
    CONCEPTUAL: {
      title: '🧠 Conceptual Gap Diagnosed',
      color: 'border-pink-500/40 bg-pink-950/30 text-pink-300',
      icon: Brain,
      badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
      desc: 'Misunderstanding of core principle or definitions.'
    },
    PROCEDURAL: {
      title: '⚙️ Procedural Slip Diagnosed',
      color: 'border-amber-500/40 bg-amber-950/30 text-amber-300',
      icon: Cog,
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      desc: 'Incorrect order of operations or inverted equation transformation.'
    },
    ARITHMETIC: {
      title: '🔢 Arithmetic Error Diagnosed',
      color: 'border-blue-500/40 bg-blue-950/30 text-blue-300',
      icon: Calculator,
      badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
      desc: 'Calculation mistake while concept & procedure were correct.'
    }
  }[type];

  if (!config) return null;

  const IconComponent = config.icon;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${config.badgeBg}`}>
        <IconComponent className="w-3 h-3" />
        <span>{type} ERROR</span>
      </span>
    );
  }

  return (
    <div className={`p-3.5 rounded-xl border ${config.color} my-2 animate-pulse-subtle`}>
      <div className="flex items-start gap-2.5">
        <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-700/50 mt-0.5">
          <IconComponent className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider">{config.title}</h4>
            <span className="text-[10px] text-slate-400">StepWise Diagnostic</span>
          </div>
          {explanation && (
            <p className="text-xs mt-1 text-slate-200 leading-relaxed">{explanation}</p>
          )}
          {nudge && (
            <div className="mt-2 text-xs bg-slate-900/80 p-2 rounded-lg border border-slate-800 text-slate-300 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span><strong>Guided Focus:</strong> {nudge}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
