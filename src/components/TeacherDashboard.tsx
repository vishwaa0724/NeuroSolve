import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Users, 
  Clock, 
  AlertTriangle, 
  Brain, 
  Cog, 
  Calculator, 
  Lock, 
  Search, 
  Eye, 
  FileCheck,
  BarChart2,
  Sparkles,
  ChevronRight,
  X
} from 'lucide-react';
import { Assignment, StudentProgress, MisconceptionType } from '../types';
import { SAMPLE_ASSIGNMENTS, SAMPLE_STUDENT_PROGRESS, CLASS_MISCONCEPTION_STATS } from '../data/sampleAssignments';
import { MisconceptionBadge } from './MisconceptionBadge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const TeacherDashboard: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>(SAMPLE_ASSIGNMENTS);
  const [students, setStudents] = useState<StudentProgress[]>(SAMPLE_STUDENT_PROGRESS);
  const [selectedStudent, setSelectedStudent] = useState<StudentProgress | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New assignment form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState<'Math' | 'Physics' | 'Chemistry' | 'Computer Science'>('Math');
  const [newDueDate, setNewDueDate] = useState('2026-08-10');
  const [newStrictLock, setNewStrictLock] = useState(true);

  const handleToggleStrictLock = (assignmentId: string) => {
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        return { ...a, commitmentModeStrict: !a.commitmentModeStrict };
      }
      return a;
    }));
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: Assignment = {
      id: `asg-${Date.now()}`,
      title: newTitle,
      subject: newSubject,
      dueDate: newDueDate,
      assignedBy: 'Dr. Evelyn Vance',
      totalStudents: 30,
      completedStudents: 0,
      commitmentModeStrict: newStrictLock,
      maxHintsAllowed: 3,
      problems: []
    };

    setAssignments([created, ...assignments]);
    setShowCreateModal(false);
    setNewTitle('');
  };

  const COLORS = ['#ec4899', '#f59e0b', '#3b82f6'];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="glass-panel border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Teacher Commitment Device Portal
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Eliminate easy AI copy-paste shortcuts. Assign Socratic problem sets that enforce genuine step-by-step reasoning and track misconception root causes in real time.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 font-bold text-sm text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Socratic Assignment</span>
          </button>
        </div>
      </div>

      {/* Misconception Radar & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Misconception Distribution Chart */}
        <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <BarChart2 className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-base text-white">Class Misconception Radar</h3>
            </div>
            <span className="text-xs text-indigo-300 font-semibold bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/30">
              Live Gemma Diagnostic Breakdown
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            
            {/* Recharts Bar Chart */}
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CLASS_MISCONCEPTION_STATS} layout="vertical">
                  <XAxis type="number" stroke="#64748b" fontSize={11} />
                  <YAxis type="category" dataKey="type" stroke="#64748b" fontSize={11} width={90} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Diagnostic Categories */}
            <div className="space-y-3">
              {CLASS_MISCONCEPTION_STATS.map((stat) => (
                <div key={stat.type} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span style={{ color: stat.color }}>{stat.label}</span>
                    <span className="text-slate-300">{stat.percentage}% ({stat.count} errors)</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    {stat.description}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Commitment Device Policy Card */}
        <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Lock className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base text-white">Anti-Shortcut Enforcement</h3>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
              <strong>🔒 Strict Socratic Mode Active</strong>
              <p className="mt-1">Students cannot copy-paste final answers or ask Gemma to generate full solutions.</p>
            </div>

            <ul className="space-y-2 text-slate-400">
              <li className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Step-by-step reasoning required before progress unlock</span>
              </li>
              <li className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Max 3 scaffolding hints per problem</span>
              </li>
              <li className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Full reasoning transcript audit trail logged</span>
              </li>
            </ul>
          </div>
        </div>

      </div>

      {/* Active Assignments Table */}
      <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-base text-white">Assigned Socratic Problem Sets</h3>
          <span className="text-xs text-slate-400">{assignments.length} Active Assignments</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-300">
            <thead className="text-[11px] uppercase bg-slate-900/80 text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="py-3 px-4">Assignment Title</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Completion</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Commitment Mode</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {assignments.map((asg) => (
                <tr key={asg.id} className="hover:bg-slate-900/40 transition">
                  <td className="py-3.5 px-4 font-semibold text-white">{asg.title}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {asg.subject}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full"
                          style={{ width: `${Math.round((asg.completedStudents / asg.totalStudents) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400 font-mono">
                        {asg.completedStudents}/{asg.totalStudents}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">{asg.dueDate}</td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleToggleStrictLock(asg.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 transition ${
                        asg.commitmentModeStrict
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>{asg.commitmentModeStrict ? 'STRICT LOCK' : 'STANDARD'}</span>
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                      View Analytics
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Progress & Reasoning Transcript Audit Grid */}
      <div className="glass-panel border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-base text-white">Live Student Reasoning Audit Trail</h3>
            <p className="text-xs text-slate-400">Click any student to inspect their step-by-step Socratic transcript.</p>
          </div>
          <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
            Real-time Verification
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {students.map((st) => (
            <div
              key={st.id}
              onClick={() => setSelectedStudent(st)}
              className="p-4 rounded-xl glass-card glass-card-hover border border-slate-800 cursor-pointer space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-white">{st.studentName}</h4>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  st.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}>
                  {st.status}
                </span>
              </div>

              <p className="text-xs text-slate-300 font-medium truncate">
                {st.problemTitle}
              </p>

              {/* Misconception Diagnostic Badges */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {st.conceptualErrors > 0 && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-pink-500/20 text-pink-300 border border-pink-500/40">
                    {st.conceptualErrors} Conceptual
                  </span>
                )}
                {st.proceduralErrors > 0 && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {st.proceduralErrors} Procedural
                  </span>
                )}
                {st.arithmeticErrors > 0 && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                    {st.arithmeticErrors} Arithmetic
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                <span>{st.totalStepsTaken} Steps • {st.hintsUsed} Hints</span>
                <span className="text-indigo-400 font-medium flex items-center gap-0.5">
                  Inspect Transcript <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Create Assignment */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-lg text-white">Create Socratic Assignment</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Assignment Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Calculus: Derivatives & Tangent Lines"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Subject</label>
                  <select
                    value={newSubject}
                    onChange={e => setNewSubject(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Math">Math</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Computer Science">Computer Science</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={e => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-xs block">Strict Commitment Lockdown Mode</span>
                  <span className="text-[11px] text-slate-400">Lock direct solution shortcuts for all students</span>
                </div>
                <input
                  type="checkbox"
                  checked={newStrictLock}
                  onChange={e => setNewStrictLock(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 font-bold text-white shadow-lg hover:opacity-95 transition"
              >
                Publish Assignment to Class Roster
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Student Transcript Audit */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-lg text-white">{selectedStudent.studentName}'s Reasoning Audit</h3>
                <p className="text-xs text-slate-400">{selectedStudent.problemTitle}</p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-slate-950 rounded-xl border border-slate-800">
              {selectedStudent.reasoningTranscript.map((msg, i) => (
                <div
                  key={msg.id || i}
                  className={`p-3 rounded-xl text-xs leading-relaxed ${
                    msg.sender === 'student' ? 'bg-indigo-950/40 border border-indigo-500/30 text-indigo-100 ml-8' : 'bg-slate-900 border border-slate-800 text-slate-200 mr-8'
                  }`}
                >
                  <div className="font-bold text-[10px] text-slate-400 mb-1">
                    {msg.sender === 'student' ? 'Student Input' : 'Gemma Socratic Guidance'}
                  </div>
                  <div>{msg.text}</div>
                  {msg.misconceptionType && msg.misconceptionType !== 'NONE' && (
                    <div className="mt-2">
                      <MisconceptionBadge
                        type={msg.misconceptionType}
                        explanation={msg.misconceptionExplanation}
                        nudge={msg.suggestedNudge}
                      />
                    </div>
                  )}
                </div>
              ))}

              {selectedStudent.reasoningTranscript.length === 0 && (
                <div className="text-center py-6 text-xs text-slate-500">
                  Student is currently working on step 1. Live stream will update as they submit responses.
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
              <span>Verified anti-shortcut session • Total time: {selectedStudent.timeSpentSec}s</span>
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-500 transition"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
