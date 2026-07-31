import { Problem } from '../types';

export const SAMPLE_PROBLEMS: Problem[] = [
  {
    id: 'math-quad-1',
    title: 'Solving Quadratic Equations',
    subject: 'Math',
    difficulty: 'Intermediate',
    problemStatement: 'Find the real solutions for the quadratic equation:',
    latexFormula: '2x^2 + 8x - 24 = 0',
    targetConcept: 'Quadratic Formula & Factoring',
    finalAnswerHidden: 'x = 2, x = -6',
    initialQuestion: 'To begin, notice all coefficients (2, 8, -24) share a common factor. What is the simplified equation if we divide every term by 2?',
    referenceSteps: [
      'Divide all terms by 2: x^2 + 4x - 12 = 0',
      'Find factors of -12 that sum to +4: (+6) and (-2)',
      'Write in factored form: (x + 6)(x - 2) = 0',
      'Set each factor to zero: x = -6 or x = 2'
    ]
  },
  {
    id: 'phys-kin-1',
    title: 'Constant Acceleration Kinematics',
    subject: 'Physics',
    difficulty: 'Intermediate',
    problemStatement: 'A electric vehicle starts from rest ($u = 0$) and accelerates at a constant rate of $a = 3 \\text{ m/s}^2$ for $t = 6 \\text{ seconds}$. Calculate the total displacement $s$.',
    latexFormula: 's = ut + \\frac{1}{2}at^2',
    targetConcept: 'Kinematic Equations & Displacement',
    finalAnswerHidden: 's = 54 meters',
    initialQuestion: 'Since the vehicle starts from rest, what is the initial velocity $u$? How does that simplify our displacement equation $s = ut + \\frac{1}{2}at^2$?',
    referenceSteps: [
      'Set initial velocity u = 0, simplifying formula to s = (1/2)at^2',
      'Substitute acceleration a = 3 m/s^2 and time t = 6 s',
      'Calculate (6)^2 = 36',
      'Multiply: s = (1/2) * 3 * 36 = 54 meters'
    ]
  },
  {
    id: 'chem-mol-1',
    title: 'Solution Molarity Calculation',
    subject: 'Chemistry',
    difficulty: 'Beginner',
    problemStatement: 'Calculate the molarity ($M$) of a solution prepared by dissolving $10\\text{ g}$ of $\\text{NaOH}$ (molar mass = $40\\text{ g/mol}$) in $250\\text{ mL}$ of water.',
    latexFormula: 'M = \\frac{\\text{Moles of Solute}}{\\text{Liters of Solution}}',
    targetConcept: 'Moles, Volume Conversion, and Molarity',
    finalAnswerHidden: 'M = 1.0 M',
    initialQuestion: 'Before we can calculate molarity, we need the volume in liters and the amount in moles. First, how many moles are in $10\\text{ g}$ of $\\text{NaOH}$?',
    referenceSteps: [
      'Calculate moles of NaOH = 10 g / 40 g/mol = 0.25 moles',
      'Convert volume 250 mL to Liters = 0.25 L',
      'Calculate Molarity = 0.25 moles / 0.25 L = 1.0 M'
    ]
  },
  {
    id: 'cs-rec-1',
    title: 'Recursive Fibonacci in Python',
    subject: 'Computer Science',
    difficulty: 'Advanced',
    problemStatement: 'Complete the base cases for a recursive Python function `fibonacci(n)` that returns the $n$-th Fibonacci number.',
    latexFormula: 'F(n) = F(n-1) + F(n-2)',
    targetConcept: 'Recursion & Base Case Identification',
    finalAnswerHidden: 'if n <= 0: return 0; if n == 1: return 1',
    initialQuestion: 'Every recursive function needs base cases to prevent infinite loops. What should `fibonacci(0)` and `fibonacci(1)` return?',
    referenceSteps: [
      'Identify base case 1: n = 0 returns 0',
      'Identify base case 2: n = 1 returns 1',
      'Recursive step: return fibonacci(n-1) + fibonacci(n-2)'
    ]
  }
];
