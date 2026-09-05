import { AIAssistAction, AIRoadmapPreview, TutorMessage, QuizQuestion } from '../types';

const API_BASE = 'http://localhost:3001/api/ai';

async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed with status ${res.status}`);
  }

  return data as T;
}

// ─── Generate Roadmap ──────────────────────────────────────────────────────────

interface GenerateRoadmapParams {
  topic: string;
  description?: string;
  category?: string;
  nodeCount?: number;
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
}

export async function generateRoadmap(params: GenerateRoadmapParams): Promise<AIRoadmapPreview> {
  return postJSON<AIRoadmapPreview>('/generate-roadmap', params);
}

// ─── AI Tutor ──────────────────────────────────────────────────────────────────

interface SendTutorMessageParams {
  videoTitle?: string;
  nodeTitle?: string;
  roadmapTitle?: string;
  userNotes?: string;
  conversationHistory?: TutorMessage[];
  message: string;
  explanationLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
}

export async function sendTutorMessage(
  params: SendTutorMessageParams
): Promise<{ reply: string }> {
  return postJSON<{ reply: string }>('/tutor', params);
}

// ─── Notes Assist ──────────────────────────────────────────────────────────────

export async function assistNotes(
  content: string,
  action: AIAssistAction,
  videoTitle?: string,
  nodeTitle?: string
): Promise<{ result: string }> {
  return postJSON<{ result: string }>('/assist-notes', {
    content,
    action,
    videoTitle,
    nodeTitle,
  });
}

// ─── Practice Questions ────────────────────────────────────────────────────────

interface GeneratePracticeQuestionsParams {
  nodeTitle: string;
  description?: string;
  videoTitles?: string[];
}

export async function generatePracticeQuestions(
  params: GeneratePracticeQuestionsParams
): Promise<{ questions: QuizQuestion[] }> {
  return postJSON<{ questions: QuizQuestion[] }>('/practice-questions', params);
}
