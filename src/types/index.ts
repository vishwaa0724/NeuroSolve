export type MisconceptionType = 'CONCEPTUAL' | 'PROCEDURAL' | 'ARITHMETIC' | 'NONE';

export type SubjectCategory = 'Math' | 'Physics' | 'Chemistry' | 'Computer Science';

export interface ChatMessage {
  id: string;
  sender: 'student' | 'gemma_tutor' | 'system';
  text: string;
  timestamp: string;
  misconceptionType?: MisconceptionType;
  misconceptionExplanation?: string;
  suggestedNudge?: string;
  hintLevel?: number; // 0 = no hint, 1 = subtle nudge, 2 = concept reminder, 3 = micro-step breakdown
  stepNumber?: number;
  imageAttachment?: string;
  isAudioPlaying?: boolean;
}

export interface Problem {
  id: string;
  title: string;
  subject: SubjectCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  problemStatement: string;
  latexFormula?: string;
  referenceSteps: string[];
  finalAnswerHidden: string; // Hidden answer used strictly by backend/AI for verification
  initialQuestion: string;
  targetConcept: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: SubjectCategory;
  dueDate: string;
  assignedBy: string;
  totalStudents: number;
  completedStudents: number;
  commitmentModeStrict: boolean; // Anti-shortcut lockdown mode
  maxHintsAllowed: number;
  problems: Problem[];
}

export interface StudentProgress {
  id: string;
  studentName: string;
  problemId: string;
  problemTitle: string;
  subject: SubjectCategory;
  status: 'In Progress' | 'Completed' | 'Stuck';
  conceptualErrors: number;
  proceduralErrors: number;
  arithmeticErrors: number;
  hintsUsed: number;
  totalStepsTaken: number;
  timeSpentSec: number;
  completedAt?: string;
  reasoningTranscript: ChatMessage[];
}

export interface MisconceptionStat {
  type: MisconceptionType;
  count: number;
  percentage: number;
  color: string;
  label: string;
  description: string;
}

export interface OllamaStatus {
  isConnected: boolean;
  modelName: string;
  latencyMs: number;
  isSimulatedFallback: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: string;
  problem?: Problem;
  messages: ChatMessage[];
  stepCount: number;
}
