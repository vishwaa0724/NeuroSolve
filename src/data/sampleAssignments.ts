import { Assignment, StudentProgress, MisconceptionStat } from '../types';
import { SAMPLE_PROBLEMS } from './sampleProblems';

export const SAMPLE_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-math-101',
    title: 'Midterm Prep: Quadratic & Polynomial Reasoning',
    subject: 'Math',
    dueDate: '2026-08-05',
    assignedBy: 'Dr. Evelyn Vance',
    totalStudents: 28,
    completedStudents: 21,
    commitmentModeStrict: true, // Anti-shortcut direct-answer lock active!
    maxHintsAllowed: 3,
    problems: [SAMPLE_PROBLEMS[0]]
  },
  {
    id: 'asg-phys-201',
    title: 'Kinematics & Motion under Gravity',
    subject: 'Physics',
    dueDate: '2026-08-07',
    assignedBy: 'Prof. Marcus Brody',
    totalStudents: 32,
    completedStudents: 14,
    commitmentModeStrict: true,
    maxHintsAllowed: 2,
    problems: [SAMPLE_PROBLEMS[1]]
  }
];

export const SAMPLE_STUDENT_PROGRESS: StudentProgress[] = [
  {
    id: 'sp-1',
    studentName: 'Alex Mercer',
    problemId: 'math-quad-1',
    problemTitle: 'Solving Quadratic Equations',
    subject: 'Math',
    status: 'Completed',
    conceptualErrors: 0,
    proceduralErrors: 1,
    arithmeticErrors: 1,
    hintsUsed: 2,
    totalStepsTaken: 5,
    timeSpentSec: 240,
    completedAt: '10 mins ago',
    reasoningTranscript: [
      {
        id: '1',
        sender: 'gemma_tutor',
        text: 'To begin, notice all coefficients (2, 8, -24) share a common factor. What is the simplified equation if we divide every term by 2?',
        timestamp: '10:15 AM',
        stepNumber: 1
      },
      {
        id: '2',
        sender: 'student',
        text: 'If I divide by 2, I get x^2 + 4x - 12 = 0',
        timestamp: '10:16 AM'
      },
      {
        id: '3',
        sender: 'gemma_tutor',
        text: 'Spot on! Now we want to factor x^2 + 4x - 12 = 0. What two numbers multiply to -12 and sum to +4?',
        timestamp: '10:16 AM',
        stepNumber: 2
      },
      {
        id: '4',
        sender: 'student',
        text: 'Maybe 6 and -2? So (x+6)(x-2) = 0',
        timestamp: '10:17 AM'
      },
      {
        id: '5',
        sender: 'gemma_tutor',
        text: 'Awesome job! Now setting each factor to zero, what are our two values for x?',
        timestamp: '10:18 AM',
        stepNumber: 3
      },
      {
        id: '6',
        sender: 'student',
        text: 'x = 6 and x = -2',
        timestamp: '10:19 AM'
      },
      {
        id: '7',
        sender: 'gemma_tutor',
        text: 'Check the signs carefully! If x + 6 = 0, what does x equal when you subtract 6 from both sides?',
        timestamp: '10:19 AM',
        misconceptionType: 'PROCEDURAL',
        misconceptionExplanation: 'Sign inversion when isolating variable from linear factor.',
        suggestedNudge: 'Solve x + 6 = 0 by subtracting 6 from both sides.',
        stepNumber: 3
      },
      {
        id: '8',
        sender: 'student',
        text: 'Ah! x = -6 and x = 2!',
        timestamp: '10:20 AM'
      },
      {
        id: '9',
        sender: 'gemma_tutor',
        text: '🎉 Brilliant work! You worked through the signs yourself. Aha moment achieved!',
        timestamp: '10:20 AM',
        misconceptionType: 'NONE'
      }
    ]
  },
  {
    id: 'sp-2',
    studentName: 'Sophia Lin',
    problemId: 'phys-kin-1',
    problemTitle: 'Constant Acceleration Kinematics',
    subject: 'Physics',
    status: 'In Progress',
    conceptualErrors: 2,
    proceduralErrors: 0,
    arithmeticErrors: 0,
    hintsUsed: 3,
    totalStepsTaken: 4,
    timeSpentSec: 380,
    reasoningTranscript: []
  },
  {
    id: 'sp-3',
    studentName: 'David K.',
    problemId: 'math-quad-1',
    problemTitle: 'Solving Quadratic Equations',
    subject: 'Math',
    status: 'Completed',
    conceptualErrors: 1,
    proceduralErrors: 2,
    arithmeticErrors: 3,
    hintsUsed: 1,
    totalStepsTaken: 7,
    timeSpentSec: 410,
    completedAt: '1 hour ago',
    reasoningTranscript: []
  }
];

export const CLASS_MISCONCEPTION_STATS: MisconceptionStat[] = [
  {
    type: 'CONCEPTUAL',
    count: 18,
    percentage: 42,
    color: '#ec4899',
    label: 'Conceptual Misunderstandings',
    description: 'Students confusing core principles (e.g., sign rules in factors, velocity vs acceleration).'
  },
  {
    type: 'PROCEDURAL',
    count: 14,
    percentage: 33,
    color: '#f59e0b',
    label: 'Procedural Flaws',
    description: 'Incorrect order of operations or inverted equation transformation steps.'
  },
  {
    type: 'ARITHMETIC',
    count: 11,
    percentage: 25,
    color: '#3b82f6',
    label: 'Arithmetic Errors',
    description: 'Basic calculation slips while concept and sequence were correctly understood.'
  }
];
