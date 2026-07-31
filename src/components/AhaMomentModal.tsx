import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Trophy, Award, ArrowRight, CheckCircle2 } from 'lucide-react';

interface AhaMomentModalProps {
  isOpen: boolean;
  onClose: () => void;
  problemTitle: string;
  totalSteps: number;
  timeSpentSec: number;
  hintsUsed: number;
}

export const AhaMomentModal: React.FC<AhaMomentModalProps> = ({
  isOpen,
  onClose,
  problemTitle,
  totalSteps,
  timeSpentSec,
  hintsUsed
}) => {
  useEffect(() => {
    if (isOpen) {
      // Trigger festive confetti explosion
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeSpentSec / 60);
  const seconds = timeSpentSec % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel border-2 border-indigo-500/50 rounded-3xl w-full max-w-md overflow-hidden text-center shadow-2xl p-6 relative">
        
        {/* Glowing Background Accent */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/30 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 via-pink-500 to-indigo-500 p-0.5 shadow-lg shadow-pink-500/30 mb-4 animate-bounce-light">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Trophy className="w-8 h-8 text-amber-400" />
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          Aha! Moment Unlocked! 🎉
        </h2>
        <p className="text-xs text-indigo-300 font-medium mt-1">
          Mastery Achieved via Socratic Reasoning
        </p>

        <div className="my-5 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-left space-y-3">
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{problemTitle}</span>
          </h4>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Steps Taken</span>
              <span className="text-base font-extrabold text-indigo-400">{totalSteps}</span>
            </div>

            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Time Taken</span>
              <span className="text-base font-extrabold text-pink-400">{minutes}m {seconds}s</span>
            </div>

            <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Hints Used</span>
              <span className="text-base font-extrabold text-amber-400">{hintsUsed}</span>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 mb-5 text-xs text-indigo-200">
          ✨ You built real understanding without taking shortcuts or copying answers. Your reasoning trail is verified!
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 font-bold text-white shadow-lg shadow-indigo-500/30 hover:opacity-95 transition flex items-center justify-center space-x-2"
        >
          <span>Continue Learning Journey</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
};
