export type NodeStatus = 'locked' | 'available' | 'in_progress' | 'completed';
export type NodeDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Video {
  id: string;
  title: string;
  channel: string;
  channelAvatar?: string;
  duration: string;
  durationSeconds: number;
  topic: string;
  description: string;
  thumbnail: string;
  learningObjectives: string[];
  roadmapId?: string;
  nodeId?: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  difficulty?: NodeDifficulty;
  status: NodeStatus;
  progress: number; // 0 - 100
  estimatedMinutes: number;
  videoId?: string;
  videos?: YouTubeVideoResult[];
  keyTakeaways?: string[];
  prerequisites: string[]; // IDs of parent/prerequisite nodes
  order?: number;
  position?: { x: number; y: number };
}

export interface Roadmap {
  id: string;
  title: string;
  category: string;
  description: string;
  nodes: RoadmapNode[];
  createdAt?: string;
  updatedAt?: string;
  isCustom?: boolean;
  // Phase 6
  source?: 'ai' | 'manual';
  aiGenerationPrompt?: string;
}

// ─── Phase 6 AI types ─────────────────────────────────────────────────────────

export type AIAssistAction = 'summarize' | 'improve' | 'explain' | 'questions';

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

/** Shape returned by POST /api/ai/generate-roadmap (before real IDs are assigned) */
export interface AIRoadmapNodePreview {
  title: string;
  subtitle: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  keyTakeaways: string[];
  prerequisiteIndices: number[]; // 0-based indices into the nodes array
}

export interface AIRoadmapPreview {
  title: string;
  description: string;
  category: string;
  nodes: AIRoadmapNodePreview[];
}

export interface LearningPath {
  id: string;
  title: string;
  category: string;
  progress: number; // 0 - 100
  totalLessons: number;
  completedLessons: number;
  nextLessonTitle: string;
  nextLessonNodeId: string;
  roadmapId: string;
  videoId: string;
}

export interface DailyGoal {
  targetMinutes: number;
  completedMinutes: number;
  lessonsRemaining: number;
  conceptsToReview: number;
  streakDays: number;
}

export interface UserNote {
  videoId: string;
  content: string;
  lastUpdated: string;
}

// ─── Phase 4 Learning Progress Types ──────────────────────────────────────────

export interface RecentlyLearnedItem {
  id: string;
  type: 'video' | 'node';
  title: string;
  roadmapId: string;
  roadmapTitle: string;
  nodeId?: string;
  nodeTitle?: string;
  completedAt: string;
}

export interface LearningProgress {
  completedVideos: string[];
  manualCompletedNodes: string[]; // node IDs marked complete directly
  inProgressNodes: string[]; // node IDs explicitly started or in progress
  recentlyLearned: RecentlyLearnedItem[];
  lastActiveRoadmapId?: string;
  lastActiveNodeId?: string;
  lastWatchedVideoId?: string;
}

// ─── YouTube API types (Phase 2) ──────────────────────────────────────────────

/**
 * Normalized video result returned from the LearnPath backend YouTube service.
 * This is the shape the frontend consumes for real YouTube search results.
 */
export interface YouTubeVideoResult {
  id: string;            // YouTube video ID (11-char)
  title: string;
  channel: string;
  channelId: string;
  thumbnail: string;
  description: string;
  publishedAt: string;
  duration: string;      // "18:42" or "1:02:22"
  durationSeconds: number;
  topic: string;
}

/** Discriminates between a mock video ID ("vid-...") and a real YouTube ID. */
export type VideoSource = 'mock' | 'youtube';

/** Returns 'youtube' for real YouTube IDs, 'mock' for Phase 1 mock IDs. */
export function detectVideoSource(videoId: string): VideoSource {
  // YouTube IDs are exactly 11 URL-safe characters
  return /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? 'youtube' : 'mock';
}

// ─── Phase 5 Notes & Active Learning Types ──────────────────────────────────

export interface Note {
  id: string;
  videoId: string;
  videoTitle?: string;
  roadmapId?: string;
  roadmapTitle?: string;
  nodeId?: string;
  nodeTitle?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isReflection?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // 0-based index
  explanation?: string;
}

export interface NodeQuiz {
  quizId: string;
  nodeId: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
}

export interface QuizResult {
  quizId: string;
  nodeId: string;
  nodeTitle?: string;
  roadmapId?: string;
  roadmapTitle?: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
  userAnswers?: Record<number, number>; // questionIdx -> selectedOption
}

