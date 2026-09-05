import { Note } from '../types';

const NOTES_STORAGE_KEY = 'learnpath_notes';

/**
 * Default initial notes seeded for immediate demonstration and pedagogical value.
 */
export const DEFAULT_INITIAL_NOTES: Note[] = [
  {
    id: 'note-sample-transfer-functions',
    videoId: 'vid-transfer-functions',
    videoTitle: 'Understanding Transfer Functions',
    roadmapId: 'roadmap-control-systems',
    roadmapTitle: 'Control Systems',
    nodeId: 'node-transfer-functions',
    nodeTitle: 'Transfer Functions',
    content: 'The transfer function G(s) represents the relationship between output Y(s) and input U(s) in the Laplace s-domain with zero initial conditions. Poles determine exponential decay and oscillation frequency.',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    isReflection: false,
  },
  {
    id: 'note-sample-laplace-transform',
    videoId: 'vid-laplace-transform',
    videoTitle: 'Introduction to Laplace Transform',
    roadmapId: 'roadmap-control-systems',
    roadmapTitle: 'Control Systems',
    nodeId: 'node-laplace-transform',
    nodeTitle: 'Laplace Transform',
    content: 'Laplace transforms convert linear differential equations into straightforward algebraic polynomial equations. Region of convergence (ROC) is critical to ensure stability.',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    isReflection: false,
  },
  {
    id: 'note-sample-reflection',
    videoId: 'vid-laplace-transform',
    videoTitle: 'Introduction to Laplace Transform',
    roadmapId: 'roadmap-control-systems',
    roadmapTitle: 'Control Systems',
    nodeId: 'node-laplace-transform',
    nodeTitle: 'Laplace Transform',
    content: 'Core insight: Working in the s-domain turns calculus integration into division by s, and differentiation into multiplication by s.',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    isReflection: true,
  },
];

/**
 * Loads notes from localStorage safely.
 * Gracefully migrates any legacy Record<string, string> format into Note[].
 */
export function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) {
      saveNotes(DEFAULT_INITIAL_NOTES);
      return DEFAULT_INITIAL_NOTES;
    }

    const parsed = JSON.parse(raw);

    // Case 1: Already the new Note[] array
    if (Array.isArray(parsed)) {
      // Validate array elements
      return parsed.filter((item): item is Note => {
        return (
          typeof item === 'object' &&
          item !== null &&
          typeof item.id === 'string' &&
          typeof item.content === 'string' &&
          typeof item.videoId === 'string'
        );
      });
    }

    // Case 2: Legacy Record<string, string> (e.g. { [videoId]: "content" })
    if (typeof parsed === 'object' && parsed !== null) {
      const migratedNotes: Note[] = [];
      for (const [videoId, content] of Object.entries(parsed)) {
        if (typeof content === 'string' && content.trim().length > 0) {
          migratedNotes.push({
            id: `note-${videoId}-${Date.now()}`,
            videoId,
            content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isReflection: false,
          });
        }
      }
      const combined = [...DEFAULT_INITIAL_NOTES, ...migratedNotes];
      saveNotes(combined);
      return combined;
    }

    return DEFAULT_INITIAL_NOTES;
  } catch (err) {
    console.warn('[LearnPath] Corrupted notes in localStorage, resetting to defaults.', err);
    saveNotes(DEFAULT_INITIAL_NOTES);
    return DEFAULT_INITIAL_NOTES;
  }
}

/**
 * Persists notes to localStorage safely.
 */
export function saveNotes(notes: Note[]): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (err) {
    console.error('[LearnPath] Failed to persist notes to localStorage:', err);
  }
}

export interface CreateNoteInput {
  videoId: string;
  videoTitle?: string;
  roadmapId?: string;
  roadmapTitle?: string;
  nodeId?: string;
  nodeTitle?: string;
  content: string;
  isReflection?: boolean;
}

/**
 * Creates and appends a new Note.
 */
export function createNote(input: CreateNoteInput): Note {
  const currentNotes = loadNotes();
  const now = new Date().toISOString();

  const newNote: Note = {
    id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    videoId: input.videoId,
    videoTitle: input.videoTitle,
    roadmapId: input.roadmapId,
    roadmapTitle: input.roadmapTitle,
    nodeId: input.nodeId,
    nodeTitle: input.nodeTitle,
    content: input.content.trim(),
    createdAt: now,
    updatedAt: now,
    isReflection: Boolean(input.isReflection),
  };

  const updated = [newNote, ...currentNotes];
  saveNotes(updated);
  return newNote;
}

/**
 * Updates an existing note by ID.
 */
export function updateNote(id: string, content: string): Note | null {
  const currentNotes = loadNotes();
  const index = currentNotes.findIndex((n) => n.id === id);
  if (index === -1) return null;

  const updatedNote: Note = {
    ...currentNotes[index],
    content: content.trim(),
    updatedAt: new Date().toISOString(),
  };

  const nextNotes = [...currentNotes];
  nextNotes[index] = updatedNote;
  saveNotes(nextNotes);
  return updatedNote;
}

/**
 * Deletes a note by ID. Returns true if deleted.
 * Deleting a note never affects video completion or roadmap progress.
 */
export function deleteNote(id: string): boolean {
  const currentNotes = loadNotes();
  const nextNotes = currentNotes.filter((n) => n.id !== id);
  if (nextNotes.length === currentNotes.length) return false;

  saveNotes(nextNotes);
  return true;
}

/**
 * Gets all notes associated with a given video ID.
 */
export function getNotesForVideo(videoId: string): Note[] {
  const all = loadNotes();
  return all.filter((n) => n.videoId === videoId);
}

/**
 * Gets all notes associated with a given node ID.
 */
export function getNotesForNode(nodeId: string): Note[] {
  const all = loadNotes();
  return all.filter((n) => n.nodeId === nodeId);
}

/**
 * Gets all notes associated with a given roadmap ID.
 */
export function getNotesForRoadmap(roadmapId: string): Note[] {
  const all = loadNotes();
  return all.filter((n) => n.roadmapId === roadmapId);
}

export interface NoteFilters {
  roadmapId?: string;
  nodeId?: string;
  videoId?: string;
  reflectionsOnly?: boolean;
}

/**
 * Client-side search and filtering across notes.
 * Matches case-insensitively against content, video title, roadmap title, and node title.
 */
export function searchNotes(query: string, filters?: NoteFilters): Note[] {
  const all = loadNotes();
  const q = query.trim().toLowerCase();

  return all.filter((note) => {
    // Apply filters first
    if (filters?.roadmapId && note.roadmapId !== filters.roadmapId) {
      return false;
    }
    if (filters?.nodeId && note.nodeId !== filters.nodeId) {
      return false;
    }
    if (filters?.videoId && note.videoId !== filters.videoId) {
      return false;
    }
    if (filters?.reflectionsOnly && !note.isReflection) {
      return false;
    }

    // Apply text search
    if (!q) return true;

    const matchesContent = note.content.toLowerCase().includes(q);
    const matchesVideoTitle = (note.videoTitle || '').toLowerCase().includes(q);
    const matchesRoadmapTitle = (note.roadmapTitle || '').toLowerCase().includes(q);
    const matchesNodeTitle = (note.nodeTitle || '').toLowerCase().includes(q);

    return matchesContent || matchesVideoTitle || matchesRoadmapTitle || matchesNodeTitle;
  });
}
