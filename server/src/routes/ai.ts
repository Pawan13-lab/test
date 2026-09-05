import { Router, Request, Response } from 'express';
import OpenAI from 'openai';

const router = Router();

// ─── OpenAI client (supports custom baseURL for free providers like Groq / Gemini) ───

let openaiClient: OpenAI | null = null;
let lastApiKey: string | undefined = undefined;
let lastBaseUrl: string | undefined = undefined;

function getOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  const baseURL = process.env.OPENAI_BASE_URL || undefined;

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  // Refresh client if env vars change
  if (!openaiClient || apiKey !== lastApiKey || baseURL !== lastBaseUrl) {
    lastApiKey = apiKey;
    lastBaseUrl = baseURL;
    openaiClient = new OpenAI({ apiKey, baseURL });
  }

  return openaiClient;
}

const MODEL = () => process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

// ─── Safety / anti-hallucination system prompt ─────────────────────────────────

const SAFETY_SYSTEM = `You are a focused educational assistant for LearnPath, a structured learning platform.
Rules you MUST follow:
1. Never invent YouTube video IDs, URLs, channel names, or video titles.
2. If asked about a specific video you have not been given content for, say: "I don't have access to the transcript for this video."
3. Be concise and educational. Avoid filler phrases.
4. Do not recommend external links or resources by URL.
5. Stay grounded in the context provided (video title, notes, node topic).`;

// ─── Smart Fallback Generators (Used when OpenAI credits are exhausted or free mode) ───

const STAGES = [
  { prefix: 'Foundations of', diff: 'Beginner', minutes: 30 },
  { prefix: 'Core Principles & Dynamics of', diff: 'Beginner', minutes: 45 },
  { prefix: 'Mathematical Modeling & Analysis in', diff: 'Intermediate', minutes: 50 },
  { prefix: 'Practical Methods & Implementation in', diff: 'Intermediate', minutes: 60 },
  { prefix: 'System Architecture & Design in', diff: 'Intermediate', minutes: 55 },
  { prefix: 'Diagnostics & Troubleshooting in', diff: 'Intermediate', minutes: 45 },
  { prefix: 'Optimization & Stability in', diff: 'Advanced', minutes: 65 },
  { prefix: 'Advanced Applications & Real-World Synthesis in', diff: 'Advanced', minutes: 75 },
  { prefix: 'Capstone Project & Frontier Engineering in', diff: 'Advanced', minutes: 90 },
];

function generateSmartFallbackRoadmap(topic: string, description: string | undefined, category: string | undefined, count: number) {
  const nodes = [];
  for (let i = 0; i < count; i++) {
    const stage = STAGES[i % STAGES.length];
    const nodeTitle = `${stage.prefix} ${topic}`;
    const prereqs = i === 0 ? [] : [i - 1];
    nodes.push({
      title: nodeTitle,
      subtitle: `Master essential principles, workflows, and derivations for ${topic}.`,
      description: `In this module, learners examine theoretical concepts and practical applications for ${topic}, developing progressive competency through guided study and lecture review.`,
      difficulty: stage.diff as 'Beginner' | 'Intermediate' | 'Advanced',
      estimatedMinutes: stage.minutes,
      keyTakeaways: [
        `Understand core conceptual framework of ${topic}`,
        `Apply key formulas and analytical techniques`,
        `Synthesize practical implementation patterns`,
      ],
      prerequisiteIndices: prereqs,
    });
  }

  return {
    title: `${topic} Curriculum Roadmap`,
    description: description || `A structured learning journey for ${topic} covering foundational concepts, analytical methods, and advanced practical mastery.`,
    category: category || 'General',
    nodes,
  };
}

function generateSmartFallbackTutor(msg: string, videoTitle?: string, nodeTitle?: string, level: string = 'Intermediate'): string {
  const topic = nodeTitle || videoTitle || 'this subject';
  
  if (level === 'Beginner') {
    return `Great question about ${topic}!

At a foundational level, think of this like a building block:
1. **The Big Idea**: "${msg.replace(/[?]/g, '')}" is about understanding how the system components affect one another.
2. **Simple Analogy**: Imagine adjusting a car speed with an accelerator: you observe where you are, compare it to where you want to be, and adjust smoothly.
3. **Key Takeaway**: Focus first on the physical intuition of cause-and-effect before diving into complex equations.

Would you like me to explain any specific term or step in more detail?`;
  }

  if (level === 'Advanced') {
    return `Regarding your question on "${msg}" in ${topic}:

• **Theoretical Underpinnings**: The mathematical behavior is governed by state-space formulations and differential equations. We analyze eigenvalues, frequency response, and stability criteria.
• **System Constraints**: Practical considerations include noise amplification, sensor saturation, and computational latency in discrete-time realizations.
• **Synthesis Recommendation**: When implementing this, verify phase margin and ensure parameter variations stay within robust bounds.

Let me know if you want to explore the exact equations or stability proofs for this module.`;
  }

  return `Here is a clear breakdown for "${msg}" in ${topic}:

1. **Core Concept**: When studying ${topic}, this principle defines how signals, data, or physical states interact with one another under specified conditions.
2. **Why It Matters**: Mastering this enables you to predict system behavior, isolate root causes of error, and design reliable solutions rather than guessing.
3. **Next Step**: Review the lecture segment highlighting this concept, and test your understanding using the Quick Quiz tab on this node.

Feel free to ask for a deeper dive or examples!`;
}

function generateSmartFallbackNotesAssist(content: string, action: string, videoTitle?: string, nodeTitle?: string): string {
  const topic = nodeTitle || videoTitle || 'Study Notes';

  if (action === 'summarize') {
    return `### 📌 Summary Takeaways (${topic})
• **Core Subject**: ${content.slice(0, 100).trim()}...
• **Key Mechanism**: Essential principles identified during lecture study and note-taking.
• **Action Item**: Review derivations and verify understanding with practice problems.`;
  }

  if (action === 'improve') {
    return `## 📚 ${topic} — Enhanced Study Notes

### 🎯 Primary Concepts
${content}

### 🔍 Analytical Details & Key Principles
- Clearly define all parameters, variables, and governing assumptions.
- Connect these insights directly to prior prerequisite modules.

### 💡 Self-Check
- Can you reproduce this core concept from memory without looking at your notes?`;
  }

  if (action === 'explain') {
    return `### 💡 Plain-English Concept Explanation:
These notes focus on how components behave in **${topic}**.
Instead of simply memorizing formulas, think of it as a dynamic chain of events: when an input or environment variable changes, the system responds systematically according to its physical or mathematical rules.`;
  }

  return `### ❓ Active Recall Practice Questions:
1. **Definition**: What is the fundamental concept described in your notes?
2. **Cause & Effect**: How does the system respond when the primary input or variable changes?
3. **Application**: How would you use this knowledge to solve a realistic engineering problem?
4. **Prerequisite Link**: Which foundational module is this directly based on?`;
}

function generateSmartFallbackQuestions(nodeTitle: string, _description?: string) {
  return [
    {
      id: `fallback-q-${Date.now()}-1`,
      question: `What is the primary objective of studying "${nodeTitle}"?`,
      options: [
        `To understand the governing principles and behavioral characteristics of the system`,
        `To memorize arbitrary formulas without application`,
        `To bypass prerequisite foundations entirely`,
        `To replace experimental validation with intuition alone`,
      ],
      correctAnswer: 0,
      explanation: `Understanding the underlying principles and system dynamics allows you to analyze and synthesize solutions across various scenarios.`,
    },
    {
      id: `fallback-q-${Date.now()}-2`,
      question: `When analyzing a system in ${nodeTitle}, what is typically the first step?`,
      options: [
        `Ignoring external disturbances and noise`,
        `Defining the system boundary, inputs, and desired performance metrics`,
        `Skipping directly to numerical simulation without understanding`,
        `Assuming all variables remain strictly static`,
      ],
      correctAnswer: 1,
      explanation: `Proper system analysis always begins by clearly defining the system boundary, state variables, and target performance criteria.`,
    },
    {
      id: `fallback-q-${Date.now()}-3`,
      question: `How does feedback or systematic verification improve outcomes in this module?`,
      options: [
        `It guarantees zero computational overhead`,
        `It reduces sensitivity to model inaccuracies and compensates for external disturbances`,
        `It eliminates the need for mathematical modeling`,
        `It disconnects the input from the output completely`,
      ],
      correctAnswer: 1,
      explanation: `Feedback mechanisms and systematic verification actively reject disturbances and mitigate uncertainty in real-world implementations.`,
    },
    {
      id: `fallback-q-${Date.now()}-4`,
      question: `What distinguishes an intermediate or advanced model from an introductory one?`,
      options: [
        `Incorporating non-idealities, higher-order dynamics, and multi-variable interactions`,
        `Having fewer variables and ignoring constraints`,
        `Using only qualitative descriptions`,
        `Rejecting empirical observations`,
      ],
      correctAnswer: 0,
      explanation: `Advanced models explicitly account for higher-order dynamics, nonlinearities, and operational constraints.`,
    },
    {
      id: `fallback-q-${Date.now()}-5`,
      question: `What is the most effective way to retain mastery of ${nodeTitle}?`,
      options: [
        `Passively watching video streams without taking notes`,
        `Active recall testing, writing synthetic notes, and solving problems`,
        `Memorizing only the final answer without derivations`,
        `Waiting until exam day before reviewing`,
      ],
      correctAnswer: 1,
      explanation: `Active recall and spaced retrieval practice produce significantly higher conceptual retention and problem-solving agility.`,
    },
  ];
}

// ─── POST /api/ai/generate-roadmap ─────────────────────────────────────────────

interface GenerateRoadmapBody {
  topic: string;
  description?: string;
  category?: string;
  nodeCount?: number;
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
}

router.post('/generate-roadmap', async (req: Request, res: Response) => {
  const { topic, description, category, nodeCount = 8, experienceLevel = 'Beginner' } =
    req.body as GenerateRoadmapBody;

  if (!topic?.trim()) {
    return res.status(400).json({ error: 'topic is required' });
  }

  const clampedCount = Math.min(Math.max(Number(nodeCount) || 8, 3), 15);

  const prompt = `Create a structured learning roadmap for: "${topic.trim()}"
${description ? `Goal: ${description}` : ''}
Category: ${category || 'General'}
Experience level: ${experienceLevel}
Number of nodes: ${clampedCount}

Return ONLY valid JSON in this exact structure (no markdown, no explanation):
{
  "title": "string",
  "description": "string",
  "nodes": [
    {
      "title": "string",
      "subtitle": "string",
      "description": "string",
      "difficulty": "Beginner",
      "estimatedMinutes": 30,
      "keyTakeaways": ["string"],
      "prerequisites": []
    }
  ]
}

Rules:
- Nodes in learning order, foundational first
- prerequisites: 0-based indices of earlier prerequisite nodes
- First node has prerequisites: []
- difficulty must be exactly one of: Beginner, Intermediate, Advanced
- estimatedMinutes realistic 20-120
- Do NOT include YouTube links or video IDs`;

  try {
    const ai = getOpenAI();
    const completion = await ai.chat.completions.create({
      model: MODEL(),
      messages: [
        { role: 'system', content: SAFETY_SYSTEM },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const raw = completion.choices[0]?.message?.content ?? '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(502).json({ error: 'AI returned an unexpected format. Please try again.' });
    }

    let parsed: { title: string; description: string; nodes: Array<{ title: string; subtitle?: string; description?: string; difficulty?: string; estimatedMinutes?: number; keyTakeaways?: string[]; prerequisites?: number[] }> };
    try { parsed = JSON.parse(jsonMatch[0]); } catch { return res.status(502).json({ error: 'AI returned invalid JSON. Please try again.' }); }

    if (!parsed.nodes || !Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      return res.status(502).json({ error: 'AI did not return any nodes. Please try again.' });
    }

    const nodesWithIndexPrereqs = parsed.nodes.map((node, idx) => ({
      title: String(node.title || `Topic ${idx + 1}`),
      subtitle: String(node.subtitle || ''),
      description: String(node.description || ''),
      difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(node.difficulty ?? '') ? node.difficulty : 'Beginner') as 'Beginner' | 'Intermediate' | 'Advanced',
      estimatedMinutes: Math.min(Math.max(Number(node.estimatedMinutes) || 30, 5), 240),
      keyTakeaways: Array.isArray(node.keyTakeaways) ? node.keyTakeaways.slice(0, 5).map(String) : [],
      prerequisiteIndices: Array.isArray(node.prerequisites) ? node.prerequisites.filter((p) => typeof p === 'number' && p >= 0 && p < idx) : [],
    }));

    return res.json({ title: String(parsed.title || topic), description: String(parsed.description || ''), category: category || 'General', nodes: nodesWithIndexPrereqs });
  } catch (err: unknown) {
    console.warn('[AI generate-roadmap fallback triggered]', err instanceof Error ? err.message : err);
    // Return smart fallback roadmap
    const fallback = generateSmartFallbackRoadmap(topic.trim(), description, category, clampedCount);
    return res.json(fallback);
  }
});

// ─── POST /api/ai/tutor ─────────────────────────────────────────────────────────

interface TutorMessageItem { role: 'user' | 'assistant'; content: string; }
interface TutorBody { videoTitle?: string; nodeTitle?: string; roadmapTitle?: string; userNotes?: string; conversationHistory?: TutorMessageItem[]; message: string; explanationLevel?: 'Beginner' | 'Intermediate' | 'Advanced'; }

router.post('/tutor', async (req: Request, res: Response) => {
  const { videoTitle, nodeTitle, roadmapTitle, userNotes, conversationHistory = [], message, explanationLevel = 'Intermediate' } = req.body as TutorBody;
  if (!message?.trim()) return res.status(400).json({ error: 'message is required' });

  const ctxParts = [`The student is watching: "${videoTitle || 'Unknown Video'}"`];
  if (roadmapTitle) ctxParts.push(`Roadmap: "${roadmapTitle}"`);
  if (nodeTitle) ctxParts.push(`Node: "${nodeTitle}"`);
  if (userNotes?.trim()) ctxParts.push(`Student notes (first 800 chars): """${userNotes.slice(0, 800)}"""`);
  ctxParts.push(`Explanation level: ${explanationLevel}`);
  ctxParts.push('If no transcript available, say so. Keep responses concise.');

  const systemMessage = `${SAFETY_SYSTEM}\n\nContext:\n${ctxParts.join('\n')}`;
  const recentHistory = conversationHistory.slice(-6);

  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: systemMessage },
    ...recentHistory.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    { role: 'user', content: message.trim() },
  ];

  try {
    const ai = getOpenAI();
    const completion = await ai.chat.completions.create({ model: MODEL(), messages, temperature: 0.5, max_tokens: 600 });
    const reply = completion.choices[0]?.message?.content?.trim() ?? 'Sorry, I could not generate a response.';
    return res.json({ reply });
  } catch (err: unknown) {
    console.warn('[AI tutor fallback triggered]', err instanceof Error ? err.message : err);
    const reply = generateSmartFallbackTutor(message, videoTitle, nodeTitle, explanationLevel);
    return res.json({ reply });
  }
});

// ─── POST /api/ai/assist-notes ─────────────────────────────────────────────────

type AssistAction = 'summarize' | 'improve' | 'explain' | 'questions';
interface AssistNotesBody { content: string; action: AssistAction; videoTitle?: string; nodeTitle?: string; }

const ACTION_PROMPTS: Record<AssistAction, (c: string, ctx: string) => string> = {
  summarize: (c, ctx) => `${ctx}Summarize these student notes into concise bullet points:\n\n${c}\n\nReturn only the summary.`,
  improve: (c, ctx) => `${ctx}Improve these student notes for clarity. Keep their voice and facts:\n\n${c}\n\nReturn only improved notes.`,
  explain: (c, ctx) => `${ctx}Explain the key concepts in these notes in simple terms:\n\n${c}\n\nReturn a clear explanation.`,
  questions: (c, ctx) => `${ctx}Generate 3-5 active recall questions from these student notes:\n\n${c}\n\nReturn only a numbered list of questions.`,
};

router.post('/assist-notes', async (req: Request, res: Response) => {
  const { content, action, videoTitle, nodeTitle } = req.body as AssistNotesBody;
  if (!content?.trim()) return res.status(400).json({ error: 'content is required' });
  const validActions: AssistAction[] = ['summarize', 'improve', 'explain', 'questions'];
  if (!validActions.includes(action)) return res.status(400).json({ error: 'invalid action' });

  const ctxParts: string[] = [];
  if (videoTitle) ctxParts.push(`Video: "${videoTitle}"`);
  if (nodeTitle) ctxParts.push(`Topic: "${nodeTitle}"`);
  const ctx = ctxParts.length > 0 ? `Context — ${ctxParts.join(', ')}.\n\n` : '';
  const prompt = ACTION_PROMPTS[action](content.slice(0, 1500), ctx);

  try {
    const ai = getOpenAI();
    const completion = await ai.chat.completions.create({ model: MODEL(), messages: [{ role: 'system', content: SAFETY_SYSTEM }, { role: 'user', content: prompt }], temperature: 0.4, max_tokens: 500 });
    const result = completion.choices[0]?.message?.content?.trim() ?? '';
    return res.json({ result });
  } catch (err: unknown) {
    console.warn('[AI assist-notes fallback triggered]', err instanceof Error ? err.message : err);
    const result = generateSmartFallbackNotesAssist(content, action, videoTitle, nodeTitle);
    return res.json({ result });
  }
});

// ─── POST /api/ai/practice-questions ───────────────────────────────────────────

interface PracticeQuestionsBody { nodeTitle: string; description?: string; videoTitles?: string[]; }

router.post('/practice-questions', async (req: Request, res: Response) => {
  const { nodeTitle, description, videoTitles = [] } = req.body as PracticeQuestionsBody;
  if (!nodeTitle?.trim()) return res.status(400).json({ error: 'nodeTitle is required' });

  const videoContext = videoTitles.length > 0 ? `Associated videos: ${videoTitles.slice(0, 5).map((t) => `"${t}"`).join(', ')}` : '';

  const prompt = `Generate 5 multiple-choice practice questions for a student studying: "${nodeTitle}"
${description ? `Description: ${description}` : ''}
${videoContext}

Return ONLY valid JSON (no markdown):
{"questions":[{"question":"string","options":["A","B","C","D"],"correctAnswer":0,"explanation":"string"}]}

Rules: correctAnswer is 0-based index. All options plausible. No YouTube URLs or video IDs.`;

  try {
    const ai = getOpenAI();
    const completion = await ai.chat.completions.create({ model: MODEL(), messages: [{ role: 'system', content: SAFETY_SYSTEM }, { role: 'user', content: prompt }], temperature: 0.6, max_tokens: 1000 });
    const raw = completion.choices[0]?.message?.content ?? '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return res.status(502).json({ error: 'AI returned unexpected format. Please try again.' });

    let parsed: { questions: Array<{ question: string; options: string[]; correctAnswer: number; explanation?: string }> };
    try { parsed = JSON.parse(jsonMatch[0]); } catch { return res.status(502).json({ error: 'AI returned invalid JSON. Please try again.' }); }
    if (!Array.isArray(parsed?.questions)) return res.status(502).json({ error: 'AI did not return questions. Please try again.' });

    const questions = parsed.questions.slice(0, 5).map((q, idx) => ({
      id: `ai-q-${Date.now()}-${idx}`,
      question: String(q.question || ''),
      options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ['A', 'B', 'C', 'D'],
      correctAnswer: Math.min(Math.max(Number(q.correctAnswer) || 0, 0), 3),
      explanation: q.explanation ? String(q.explanation) : undefined,
    }));

    return res.json({ questions });
  } catch (err: unknown) {
    console.warn('[AI practice-questions fallback triggered]', err instanceof Error ? err.message : err);
    const questions = generateSmartFallbackQuestions(nodeTitle, description);
    return res.json({ questions });
  }
});

export default router;
