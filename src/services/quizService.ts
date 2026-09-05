import { NodeQuiz, QuizQuestion, QuizResult } from '../types';

const QUIZ_RESULTS_STORAGE_KEY = 'learnpath_quiz_results';

/**
 * High-quality curated conceptual quizzes for curriculum nodes.
 * Questions are non-trivial and promote deep academic comprehension.
 */
export const CURATED_QUIZZES: Record<string, NodeQuiz> = {
  'node-math-foundations': {
    quizId: 'quiz-math-foundations',
    nodeId: 'node-math-foundations',
    title: 'Mathematical Foundations Quiz',
    description: 'Test your understanding of ordinary differential equations, linearity, and complex frequencies.',
    questions: [
      {
        id: 'q-mf-1',
        question: 'Which property uniquely distinguishes a Linear Time-Invariant (LTI) dynamic system?',
        options: [
          'It always possesses imaginary poles on the j-omega axis',
          'It satisfies both homogeneity (scaling) and additivity (superposition) under time shifts',
          'Its output amplitude is strictly bounded between -1 and +1',
          'It cannot be modeled using differential equations',
        ],
        correctAnswer: 1,
        explanation: 'Linearity requires superposition (additivity and homogeneity), while time-invariance guarantees that shifting the input in time simply shifts the output by the exact same amount.',
      },
      {
        id: 'q-mf-2',
        question: "According to Euler's formula, how is e^(j*theta) represented in the complex plane?",
        options: [
          'sinh(theta) + cosh(theta)',
          'cos(theta) - j*sin(theta)',
          'cos(theta) + j*sin(theta)',
          'ln(cos(theta)) + j*tan(theta)',
        ],
        correctAnswer: 2,
        explanation: "Euler's identity states e^(j*theta) = cos(theta) + j*sin(theta), mapping dynamic real oscillations onto rotating unit vectors in the complex plane.",
      },
      {
        id: 'q-mf-3',
        question: 'In dynamic physical modeling, what order differential equation governs a standard spring-mass-damper system?',
        options: [
          'First-order ODE',
          'Second-order ODE',
          'Third-order ODE',
          'Non-differentiable algebraic system',
        ],
        correctAnswer: 1,
        explanation: 'Newton’s second law F = m*a yields m*(d²x/dt²) + c*(dx/dt) + k*x = F(t), which is a classic second-order ordinary differential equation.',
      },
    ],
  },

  'node-laplace-transform': {
    quizId: 'quiz-laplace-transform',
    nodeId: 'node-laplace-transform',
    title: 'Laplace Transform Quiz',
    description: 'Assess s-domain transformations, operational calculus, and region of convergence.',
    questions: [
      {
        id: 'q-lt-1',
        question: 'What is the primary operational advantage of applying the Laplace transform to LTI differential equations?',
        options: [
          'It avoids needing initial boundary conditions entirely',
          'It converts differential equations into algebraic equations in the complex s-domain',
          'It guarantees the system will always be stable',
          'It computes matrix determinants without eigenvalues',
        ],
        correctAnswer: 1,
        explanation: 'Differentiation in the time domain corresponds to multiplication by complex frequency s in the Laplace domain, transforming dynamic differential equations into solvable algebraic polynomials.',
      },
      {
        id: 'q-lt-2',
        question: 'What is the unilateral Laplace transform of the standard unit step function u(t)?',
        options: ['1', '1 / s', '1 / s²', 's / (s + 1)'],
        correctAnswer: 1,
        explanation: 'Integrating e^(-st) from 0 to infinity yields [-e^(-st)/s] from 0 to infinity, which equals 1/s for Re(s) > 0.',
      },
      {
        id: 'q-lt-3',
        question: 'What does the Region of Convergence (ROC) represent in the complex s-plane?',
        options: [
          'The set of all initial values where the system velocity is zero',
          'The region of complex values s = sigma + j*omega for which the Laplace integral converges',
          'The contour where poles and zeros cancel exactly',
          'The physical boundary of the mechanical actuator',
        ],
        correctAnswer: 1,
        explanation: 'The ROC defines the domain of complex frequencies s where the integral integral_0^inf f(t)e^(-st) dt produces a finite, convergent result.',
      },
    ],
  },

  'node-transfer-functions': {
    quizId: 'quiz-transfer-functions',
    nodeId: 'node-transfer-functions',
    title: 'Transfer Functions & System Response Quiz',
    description: 'Examine rational s-domain functions, poles, zeros, and block diagram algebra.',
    questions: [
      {
        id: 'q-tf-1',
        question: 'By definition, what are the initial conditions assumed when deriving a system transfer function G(s) = Y(s) / U(s)?',
        options: [
          'Steady-state non-zero initial conditions',
          'Strictly zero initial conditions (y(0) = 0, y’(0) = 0)',
          'Initial conditions equal to the input magnitude',
          'Arbitrary randomized initial conditions',
        ],
        correctAnswer: 1,
        explanation: 'A transfer function isolates the intrinsic input-output dynamics of an LTI system and by definition assumes zero initial energy/conditions at t = 0-.',
      },
      {
        id: 'q-tf-2',
        question: 'If a transfer function has denominator polynomial D(s) = (s + 3)(s + 5), where are the system poles located?',
        options: ['s = +3 and s = +5', 's = -3 and s = -5', 's = +j3 and s = -j5', 's = 0 and s = 15'],
        correctAnswer: 1,
        explanation: 'Poles are the roots of the denominator polynomial D(s) = 0. Solving (s + 3)(s + 5) = 0 gives poles at s = -3 and s = -5.',
      },
      {
        id: 'q-tf-3',
        question: 'In a standard negative feedback loop with forward gain G(s) and feedback H(s), what is the closed-loop transfer function T(s)?',
        options: [
          'G(s) * H(s)',
          'G(s) / (1 - G(s)H(s))',
          'G(s) / (1 + G(s)H(s))',
          '(1 + G(s)) / H(s)',
        ],
        correctAnswer: 2,
        explanation: 'Applying block diagram algebra: Y = G(R - HY) => Y(1 + GH) = GR => Y/R = G / (1 + GH).',
      },
    ],
  },

  'node-stability': {
    quizId: 'quiz-stability',
    nodeId: 'node-stability',
    title: 'System Stability & Routh-Hurwitz Quiz',
    description: 'Verify your mastery over BIBO stability criteria and characteristic equations.',
    questions: [
      {
        id: 'q-st-1',
        question: 'Where must all closed-loop poles lie in the complex s-plane for continuous-time BIBO stability?',
        options: [
          'Strictly on the imaginary j-omega axis',
          'Strictly in the Open Left-Half Plane (Re(s) < 0)',
          'Strictly in the Right-Half Plane (Re(s) > 0)',
          'Anywhere inside the unit circle',
        ],
        correctAnswer: 1,
        explanation: 'Real parts of poles dictate exponential envelopes e^(sigma*t). For exponential decay and bounded output, sigma = Re(s) must be strictly negative (Left-Half Plane).',
      },
      {
        id: 'q-st-2',
        question: 'In the Routh-Hurwitz criterion, what does a sign change in the first column of the Routh array indicate?',
        options: [
          'The number of poles located at the origin',
          'The exact number of poles located in the unstable Right-Half Plane',
          'The steady-state error coefficient',
          'The total number of transmission zeros',
        ],
        correctAnswer: 1,
        explanation: 'Routh’s theorem establishes that the number of sign changes in the first column of the Routh array equals the exact number of roots with positive real parts (unstable poles).',
      },
    ],
  },

  'node-pid-control': {
    quizId: 'quiz-pid-control',
    nodeId: 'node-pid-control',
    title: 'PID Controller Architecture Quiz',
    description: 'Analyze Proportional, Integral, and Derivative gains and loop tuning.',
    questions: [
      {
        id: 'q-pid-1',
        question: 'What is the primary functional contribution of the Integral (I) term in a PID controller?',
        options: [
          'Predicts future error trends to reduce overshoot',
          'Eliminates steady-state error by accumulating persistent offsets over time',
          'Maximizes closed-loop bandwidth at high frequencies',
          'Prevents actuator saturation',
        ],
        correctAnswer: 1,
        explanation: 'The integral term continually integrates error over time; even a minute persistent error eventually generates control action until steady-state error becomes zero.',
      },
      {
        id: 'q-pid-2',
        question: 'What is a common drawback of excessive Derivative (D) gain?',
        options: [
          'Sluggish rise time',
          'Amplification of high-frequency measurement noise',
          'Zero steady-state accuracy',
          'Infinite system delay',
        ],
        correctAnswer: 1,
        explanation: 'The derivative operator multiplies high frequencies by omega (j*omega), heavily amplifying high-frequency sensor noise and causing actuator chatter.',
      },
    ],
  },

  'node-python-basics': {
    quizId: 'quiz-python-basics',
    nodeId: 'node-python-basics',
    title: 'Python Programming Foundations Quiz',
    description: 'Verify your understanding of Python types, immutability, and functions.',
    questions: [
      {
        id: 'q-py-1',
        question: 'Which of the following built-in Python data types is immutable?',
        options: ['list', 'dict', 'set', 'tuple'],
        correctAnswer: 3,
        explanation: 'Tuples in Python are immutable; once instantiated, their elements and length cannot be modified in place.',
      },
      {
        id: 'q-py-2',
        question: 'What does the expression [x**2 for x in range(5) if x % 2 != 0] evaluate to?',
        options: ['[0, 1, 4, 9, 16]', '[1, 9]', '[1, 4, 9]', '[9]'],
        correctAnswer: 1,
        explanation: 'range(5) is 0, 1, 2, 3, 4. The odd numbers are 1 and 3. Squaring them yields 1**2 = 1 and 3**2 = 9, so [1, 9].',
      },
    ],
  },

  'node-vectors-matrices': {
    quizId: 'quiz-vectors-matrices',
    nodeId: 'node-vectors-matrices',
    title: 'Linear Algebra Fundamentals Quiz',
    description: 'Evaluate fundamental subspaces, column spaces, and matrix rank.',
    questions: [
      {
        id: 'q-la-1',
        question: 'What is the Nullspace N(A) of an m x n matrix A?',
        options: [
          'The set of all vectors b such that Ax = b is solvable',
          'The vector space of all solutions x in R^n satisfying Ax = 0',
          'The set of all eigenvalues of A',
          'The row reduced echelon form of A',
        ],
        correctAnswer: 1,
        explanation: 'The nullspace (kernel) contains all vectors x that map to the zero vector under matrix multiplication: {x in R^n : Ax = 0}.',
      },
      {
        id: 'q-la-2',
        question: 'According to the Rank-Nullity theorem, for an m x n matrix A, Rank(A) + Nullity(A) equals:',
        options: ['m (number of rows)', 'n (number of columns)', 'm * n', '0'],
        correctAnswer: 1,
        explanation: 'The fundamental dimension theorem of linear algebra states that Rank(A) + dim(N(A)) = n (the total dimension of the domain).',
      },
    ],
  },
};

/**
 * Creates a dynamic 3-question conceptual quiz for any custom or user-created node
 * ensuring every node has an interactive active recall check.
 */
export function generateFallbackQuiz(nodeId: string, nodeTitle: string): NodeQuiz {
  return {
    quizId: `quiz-${nodeId}`,
    nodeId,
    title: `${nodeTitle} Comprehension Quiz`,
    description: `Active recall checkpoint to cement your conceptual understanding of ${nodeTitle}.`,
    questions: [
      {
        id: `q-${nodeId}-1`,
        question: `What is the core conceptual foundation behind ${nodeTitle}?`,
        options: [
          `Understanding its theoretical definition and underlying principles`,
          `Memorizing formula syntax without understanding mechanical meaning`,
          `Applying random trial-and-error without mathematical structure`,
          `Skipping prerequisites and jumping directly into advanced synthesis`,
        ],
        correctAnswer: 0,
        explanation: `Rigorous comprehension of ${nodeTitle} starts with defining first principles and internalizing how key variables interact dynamically.`,
      },
      {
        id: `q-${nodeId}-2`,
        question: `How does mastering ${nodeTitle} empower downstream topics on your learning roadmap?`,
        options: [
          `It is completely isolated from other technical concepts`,
          `It serves as an essential prerequisite building block for higher-order reasoning`,
          `It eliminates the need for further experimental verification`,
          `It replaces general mathematics entirely`,
        ],
        correctAnswer: 1,
        explanation: `Structured learning paths arrange topics hierarchically; mastering ${nodeTitle} provides the essential mental models required for complex downstream topics.`,
      },
      {
        id: `q-${nodeId}-3`,
        question: `Which study practice best fosters long-term retention of ${nodeTitle}?`,
        options: [
          `Passive video watching without pause or notes`,
          `Active recall, personal note articulation, and periodic self-quizzing`,
          `Relying purely on superficial keyword memorization`,
          `Avoiding solving real-world problem sets`,
        ],
        correctAnswer: 1,
        explanation: `Cognitive science confirms that active recall (testing yourself and explaining concepts in your own notes) vastly outperforms passive review.`,
      },
    ],
  };
}

/**
 * Loads all saved quiz results from localStorage.
 */
export function loadQuizResults(): QuizResult[] {
  try {
    const raw = localStorage.getItem(QUIZ_RESULTS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is QuizResult => {
        return (
          typeof item === 'object' &&
          item !== null &&
          typeof item.quizId === 'string' &&
          typeof item.nodeId === 'string' &&
          typeof item.score === 'number' &&
          typeof item.totalQuestions === 'number'
        );
      });
    }
    return [];
  } catch (err) {
    console.warn('[LearnPath] Corrupted quiz results in localStorage, resetting.', err);
    return [];
  }
}

/**
 * Persists quiz results array to localStorage.
 */
export function saveQuizResults(results: QuizResult[]): void {
  try {
    localStorage.setItem(QUIZ_RESULTS_STORAGE_KEY, JSON.stringify(results));
  } catch (err) {
    console.error('[LearnPath] Failed to persist quiz results to localStorage:', err);
  }
}

/**
 * Records a completed quiz result and stores it in localStorage.
 */
export function recordQuizResult(result: Omit<QuizResult, 'completedAt' | 'percentage'>): QuizResult {
  const all = loadQuizResults();
  const percentage = Math.round((result.score / Math.max(1, result.totalQuestions)) * 100);

  const fullResult: QuizResult = {
    ...result,
    percentage,
    completedAt: new Date().toISOString(),
  };

  // Replace any previous result for this same quiz/node or append to history
  const filtered = all.filter((r) => r.quizId !== result.quizId && r.nodeId !== result.nodeId);
  const updated = [fullResult, ...filtered];
  saveQuizResults(updated);
  return fullResult;
}

/**
 * Retrieves the quiz for a given node ID (curated or dynamic fallback).
 */
export function getQuizForNode(nodeId: string, nodeTitle?: string): NodeQuiz {
  if (CURATED_QUIZZES[nodeId]) {
    return CURATED_QUIZZES[nodeId];
  }
  return generateFallbackQuiz(nodeId, nodeTitle || 'Topic');
}

/**
 * Returns the most recent quiz result for a node, if taken.
 */
export function getLatestQuizResult(nodeId: string): QuizResult | undefined {
  const all = loadQuizResults();
  return all.find((r) => r.nodeId === nodeId);
}

/**
 * Returns the total count of completed quizzes.
 */
export function getTotalQuizzesCompletedCount(): number {
  return loadQuizResults().length;
}
