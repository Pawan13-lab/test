import { Video, Roadmap, LearningPath, DailyGoal } from '../types';

export const mockVideos: Video[] = [
  {
    id: 'vid-transfer-functions',
    title: 'Understanding Transfer Functions',
    channel: 'Brian Douglas',
    duration: '18:42',
    durationSeconds: 1122,
    topic: 'Control Systems',
    description: 'Learn how to transform complex dynamic differential equations into the frequency domain (s-domain) using transfer functions. We explore poles, zeros, and physical interpretation in mechanical and electrical systems.',
    thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Define rational transfer functions G(s) = Y(s)/U(s)',
      'Locate and interpret system poles and zeros',
      'Translate time-domain differential equations into algebraic s-domain expressions'
    ],
    roadmapId: 'roadmap-control-systems',
    nodeId: 'node-transfer-functions'
  },
  {
    id: 'vid-laplace-transform',
    title: 'Introduction to Laplace Transform',
    channel: '3Blue1Brown',
    duration: '24:18',
    durationSeconds: 1458,
    topic: 'Mathematics',
    description: 'A visual geometric intuition behind the bilateral and unilateral Laplace transform. Discover how complex frequencies break differential equations down into straightforward algebra.',
    thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Understand the continuous kernel e^(-st) geometrically',
      'Compute the region of convergence (ROC)',
      'Apply transform pairs to standard unit step, ramp, and sinusoidal inputs'
    ],
    roadmapId: 'roadmap-control-systems',
    nodeId: 'node-laplace-transform'
  },
  {
    id: 'vid-pid-control',
    title: 'PID Control Explained',
    channel: 'Brian Douglas',
    duration: '16:30',
    durationSeconds: 990,
    topic: 'Control Systems',
    description: 'An intuitive breakdown of Proportional, Integral, and Derivative control loops. Learn how each term influences transient response, steady-state error, and closed-loop overshoot.',
    thumbnail: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Understand error computation e(t) = r(t) - y(t)',
      'Analyze the effect of Kp, Ki, and Kd gains',
      'Learn anti-windup strategies for actuator saturation'
    ],
    roadmapId: 'roadmap-control-systems',
    nodeId: 'node-pid-control'
  },
  {
    id: 'vid-linear-algebra',
    title: 'Linear Algebra Fundamentals',
    channel: 'MIT OpenCourseWare',
    duration: '31:15',
    durationSeconds: 1875,
    topic: 'Mathematics',
    description: 'Gilbert Strang introduces the four fundamental matrix subspaces, column spaces, nullspaces, and the core intuition behind vector transformations in Euclidean space.',
    thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Visualize matrix multiplication as linear combinations of columns',
      'Determine basis and dimension for nullspace and row space',
      'Understand orthogonal projections and least squares'
    ],
    roadmapId: 'roadmap-linear-algebra',
    nodeId: 'node-vectors-matrices'
  },
  {
    id: 'vid-python-beginners',
    title: 'Python for Beginners',
    channel: 'Corey Schafer',
    duration: '28:10',
    durationSeconds: 1690,
    topic: 'Programming',
    description: 'Build rigorous software programming fundamentals with modern Python: data structures, variables, control flow, functions, and proper module organization.',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Master core data structures: lists, dicts, tuples, and sets',
      'Write clean, modular functions with typed parameters',
      'Handle exceptions and file I/O safely'
    ],
    roadmapId: 'roadmap-python',
    nodeId: 'node-python-basics'
  },
  {
    id: 'vid-maxwells-equations',
    title: "Introduction to Maxwell's Equations",
    channel: 'Physics Explained',
    duration: '21:05',
    durationSeconds: 1265,
    topic: 'Physics',
    description: 'Deconstruct Gauss’s Law, Gauss’s Law for Magnetism, Faraday’s Law of Induction, and Ampère’s Circuital Law in both integral and differential formulations.',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Interpret divergence and curl physically in field theory',
      'Understand displacement current and wave propagation',
      'Relate electric field flux to enclosed charge distribution'
    ],
    roadmapId: 'roadmap-physics',
    nodeId: 'node-maxwell'
  },
  {
    id: 'vid-bode-plots',
    title: 'Bode Plots & Frequency Response',
    channel: 'Control Systems Academy',
    duration: '19:40',
    durationSeconds: 1180,
    topic: 'Control Systems',
    description: 'Learn asymptotic magnitude and phase plotting techniques on semilogarithmic axes, phase margin, gain margin, and stability analysis in the frequency domain.',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Construct asymptotic magnitude Bode plots (dB vs log omega)',
      'Calculate Gain Margin (GM) and Phase Margin (PM)',
      'Identify minimum phase vs non-minimum phase zeros'
    ],
    roadmapId: 'roadmap-control-systems',
    nodeId: 'node-root-locus'
  },
  {
    id: 'vid-state-space',
    title: 'State Space Representations',
    channel: 'Brian Douglas',
    duration: '22:15',
    durationSeconds: 1335,
    topic: 'Control Systems',
    description: 'Move beyond Single-Input Single-Output (SISO) transfer functions into modern Multi-Input Multi-Output (MIMO) state-space matrices (A, B, C, D).',
    thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Formulate first-order vector differential state equations',
      'Compute controllability and observability Gramians',
      'Design full-state feedback pole placement controllers'
    ],
    roadmapId: 'roadmap-control-systems',
    nodeId: 'node-transfer-functions'
  },
  {
    id: 'vid-neural-networks',
    title: 'Neural Networks from Scratch',
    channel: 'StatQuest',
    duration: '26:50',
    durationSeconds: 1610,
    topic: 'Machine Learning',
    description: 'Step-by-step breakdown of feedforward perceptrons, activation functions (ReLU, Sigmoid, GELU), loss gradients, and the chain rule of backpropagation.',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Derive gradient descent updates for hidden layer weights',
      'Compare loss landscapes across regression and cross-entropy classification',
      'Understand batch normalization and weight initialization'
    ],
    roadmapId: 'roadmap-ml',
    nodeId: 'node-neural-net'
  },
  {
    id: 'vid-digital-logic',
    title: 'Digital Electronics: Boolean Logic & Gates',
    channel: 'Neso Academy',
    duration: '15:10',
    durationSeconds: 910,
    topic: 'Electronics',
    description: 'An educational foundation covering truth tables, Karnaugh maps (K-maps), de Morgan’s theorems, and building combinational logic circuits using NAND/NOR universals.',
    thumbnail: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    learningObjectives: [
      'Simplify multi-variable Boolean expressions with K-Maps',
      'Design minimal sum-of-products (SOP) combinational networks',
      'Analyze propagation delay and race conditions'
    ],
    roadmapId: 'roadmap-electronics',
    nodeId: 'node-logic-gates'
  }
];

export const mockRoadmaps: Roadmap[] = [
  {
    id: 'roadmap-control-systems',
    title: 'Control Systems',
    category: 'Engineering & Physics',
    description: 'From fundamental ODE calculus to advanced feedback control loop stability and design.',
    nodes: [
      {
        id: 'node-math-foundations',
        title: 'Mathematical Foundations',
        subtitle: 'Differential equations, complex numbers, and dynamic modeling',
        status: 'completed',
        progress: 100,
        estimatedMinutes: 90,
        videoId: 'vid-laplace-transform',
        keyTakeaways: [
          'Ordinary differential equations for mechanical & RLC systems',
          'Euler’s formula and complex plane representation',
          'Linear time-invariant (LTI) system properties'
        ],
        prerequisites: []
      },
      {
        id: 'node-laplace-transform',
        title: 'Laplace Transform',
        subtitle: 'S-domain transformation, poles, zeros, and inverse transforms',
        status: 'in_progress',
        progress: 65,
        estimatedMinutes: 60,
        videoId: 'vid-laplace-transform',
        keyTakeaways: [
          'Forward and inverse unilateral Laplace transform',
          'Transform properties (linearity, differentiation, integration)',
          'Solving initial value differential problems in algebraic form'
        ],
        prerequisites: ['node-math-foundations']
      },
      {
        id: 'node-transfer-functions',
        title: 'Transfer Functions',
        subtitle: 'Block diagrams, system response, and frequency characterization',
        status: 'available',
        progress: 0,
        estimatedMinutes: 75,
        videoId: 'vid-transfer-functions',
        keyTakeaways: [
          'Deriving G(s) = Output(s) / Input(s)',
          'Block diagram reduction techniques & Mason’s Gain formula',
          'First-order and second-order standard step responses'
        ],
        prerequisites: ['node-laplace-transform']
      },
      {
        id: 'node-stability',
        title: 'Stability',
        subtitle: 'Routh-Hurwitz criterion, BIBO stability, and pole locations',
        status: 'locked',
        progress: 0,
        estimatedMinutes: 45,
        videoId: 'vid-transfer-functions',
        keyTakeaways: [
          'Bounded-Input Bounded-Output (BIBO) stability definitions',
          'Left-half s-plane vs Right-half s-plane poles',
          'Constructing the Routh array and identifying sign changes'
        ],
        prerequisites: ['node-transfer-functions']
      },
      {
        id: 'node-root-locus',
        title: 'Root Locus',
        subtitle: 'Tracking closed-loop pole migration with varying feedback gain K',
        status: 'locked',
        progress: 0,
        estimatedMinutes: 60,
        videoId: 'vid-bode-plots',
        keyTakeaways: [
          'Angle and magnitude criteria for characteristic equation 1 + K*G(s) = 0',
          'Asymptotes, breakaway points, and jw-axis crossings',
          'Selecting optimal controller gain K for target damping ratio zeta'
        ],
        prerequisites: ['node-stability']
      },
      {
        id: 'node-pid-control',
        title: 'PID Control',
        subtitle: 'Proportional, Integral, and Derivative tuning & anti-windup',
        status: 'locked',
        progress: 0,
        estimatedMinutes: 80,
        videoId: 'vid-pid-control',
        keyTakeaways: [
          'Transient speed vs steady-state error tradeoffs',
          'Ziegler-Nichols and Cohen-Coon tuning heuristics',
          'Practical derivative filtering and integrator windup prevention'
        ],
        prerequisites: ['node-root-locus']
      }
    ]
  },
  {
    id: 'roadmap-python',
    title: 'Python for Beginners',
    category: 'Programming',
    description: 'Foundational programming concepts, structures, and systems programming in Python.',
    nodes: [
      {
        id: 'node-py-syntax',
        title: 'Syntax & Primitive Types',
        subtitle: 'Variables, numbers, strings, and operators',
        status: 'completed',
        progress: 100,
        estimatedMinutes: 45,
        videoId: 'vid-python-beginners',
        keyTakeaways: ['Dynamic typing', 'String formatting', 'Arithmetic'],
        prerequisites: []
      },
      {
        id: 'node-py-control',
        title: 'Control Flow & Loops',
        subtitle: 'If-else branches, while loops, and for iteration',
        status: 'in_progress',
        progress: 40,
        estimatedMinutes: 50,
        videoId: 'vid-python-beginners',
        keyTakeaways: ['Conditionals', 'Iterable sequences', 'Comprehensions'],
        prerequisites: ['node-py-syntax']
      },
      {
        id: 'node-py-functions',
        title: 'Functions & Scope',
        subtitle: 'Parameters, return values, closures, and modules',
        status: 'available',
        progress: 0,
        estimatedMinutes: 60,
        videoId: 'vid-python-beginners',
        keyTakeaways: ['Default arguments', 'Local vs global scope', 'Docstrings'],
        prerequisites: ['node-py-control']
      }
    ]
  },
  {
    id: 'roadmap-linear-algebra',
    title: 'Linear Algebra Fundamentals',
    category: 'Mathematics',
    description: 'Vector spaces, matrix transformations, eigenvalues, and applications.',
    nodes: [
      {
        id: 'node-la-vectors',
        title: 'Vectors & Dot Products',
        subtitle: 'Geometric representation and linear combinations',
        status: 'completed',
        progress: 100,
        estimatedMinutes: 40,
        videoId: 'vid-linear-algebra',
        keyTakeaways: ['Span', 'Basis', 'Dot products'],
        prerequisites: []
      },
      {
        id: 'node-la-matrices',
        title: 'Matrix Transformations',
        subtitle: 'Linear mapping, rank, and inverse matrices',
        status: 'in_progress',
        progress: 20,
        estimatedMinutes: 70,
        videoId: 'vid-linear-algebra',
        keyTakeaways: ['Determinants', 'Invertibility', 'Systems of equations'],
        prerequisites: ['node-la-vectors']
      }
    ]
  }
];

export const mockLearningPaths: LearningPath[] = [
  {
    id: 'path-control-systems',
    title: 'Control Systems',
    category: 'Engineering',
    progress: 65,
    totalLessons: 6,
    completedLessons: 1,
    nextLessonTitle: 'Laplace Transform',
    nextLessonNodeId: 'node-laplace-transform',
    roadmapId: 'roadmap-control-systems',
    videoId: 'vid-laplace-transform'
  },
  {
    id: 'path-python',
    title: 'Python',
    category: 'Programming',
    progress: 32,
    totalLessons: 8,
    completedLessons: 2,
    nextLessonTitle: 'Functions & Scope',
    nextLessonNodeId: 'node-py-functions',
    roadmapId: 'roadmap-python',
    videoId: 'vid-python-beginners'
  },
  {
    id: 'path-linear-algebra',
    title: 'Linear Algebra',
    category: 'Mathematics',
    progress: 10,
    totalLessons: 10,
    completedLessons: 1,
    nextLessonTitle: 'Vector Spaces & Subspaces',
    nextLessonNodeId: 'node-la-matrices',
    roadmapId: 'roadmap-linear-algebra',
    videoId: 'vid-linear-algebra'
  }
];

export const mockDailyGoal: DailyGoal = {
  targetMinutes: 25,
  completedMinutes: 18,
  lessonsRemaining: 1,
  conceptsToReview: 2,
  streakDays: 5
};

export const mockTopics = [
  {
    id: 'topic-math',
    name: 'Mathematics',
    icon: 'Calculator',
    color: 'from-amber-500/10 to-amber-500/5 text-amber-600 border-amber-200',
    description: 'Calculus, Linear Algebra, Differential Equations',
    modulesCount: 24
  },
  {
    id: 'topic-physics',
    name: 'Physics',
    icon: 'Atom',
    color: 'from-sky-500/10 to-sky-500/5 text-sky-600 border-sky-200',
    description: 'Classical Mechanics, Electromagnetism, Quantum Theory',
    modulesCount: 18
  },
  {
    id: 'topic-programming',
    name: 'Programming',
    icon: 'Code2',
    color: 'from-emerald-500/10 to-emerald-500/5 text-emerald-600 border-emerald-200',
    description: 'Python, Algorithms, Systems Architecture',
    modulesCount: 32
  },
  {
    id: 'topic-electronics',
    name: 'Electronics',
    icon: 'Cpu',
    color: 'from-orange-500/10 to-orange-500/5 text-orange-600 border-orange-200',
    description: 'Digital Circuits, Microcontrollers, Signal Processing',
    modulesCount: 16
  },
  {
    id: 'topic-control',
    name: 'Control Systems',
    icon: 'GitFork',
    color: 'from-indigo-500/10 to-indigo-500/5 text-indigo-600 border-indigo-200',
    description: 'Feedback Loops, Transfer Functions, PID Tuning',
    modulesCount: 14
  },
  {
    id: 'topic-ml',
    name: 'Machine Learning',
    icon: 'Brain',
    color: 'from-purple-500/10 to-purple-500/5 text-purple-600 border-purple-200',
    description: 'Neural Networks, Gradient Descent, Statistical Learning',
    modulesCount: 20
  }
];
