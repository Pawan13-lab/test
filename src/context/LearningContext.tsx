import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Roadmap,
  RoadmapNode,
  Video,
  DailyGoal,
  LearningPath,
  NodeDifficulty,
  YouTubeVideoResult,
  NodeStatus,
  LearningProgress,
  Note,
  QuizResult,
  NodeQuiz,
  QuizQuestion,
} from '../types';
import { mockRoadmaps, mockLearningPaths, mockDailyGoal, mockVideos } from '../data/mockData';
import {
  loadProgress,
  saveProgress,
  getNodeStatus as calcNodeStatus,
  calculateNodeProgress as calcNodeProgress,
  calculateRoadmapProgress as calcRoadmapProgress,
  getNextLearningItem as calcNextItem,
  markVideoComplete as updateMarkVideoComplete,
  markNodeComplete as updateMarkNodeComplete,
  startNode as updateStartNode,
  resetRoadmapProgress as updateResetRoadmapProgress,
} from '../services/progressService';
import {
  loadNotes,
  createNote as serviceCreateNote,
  updateNote as serviceUpdateNote,
  deleteNote as serviceDeleteNote,
  searchNotes as serviceSearchNotes,
  CreateNoteInput,
  NoteFilters,
} from '../services/notesService';
import {
  loadQuizResults,
  recordQuizResult as serviceRecordQuizResult,
  getQuizForNode as serviceGetQuizForNode,
  getLatestQuizResult as serviceGetLatestQuizResult,
} from '../services/quizService';
import { useAuth } from './AuthContext';
import { apiFetch } from '../services/apiClient';

interface AddNodeInput {
  title: string;
  subtitle?: string;
  description?: string;
  difficulty?: NodeDifficulty;
  estimatedMinutes: number;
  prerequisites?: string[];
}

interface LearningContextType {
  roadmaps: Roadmap[];
  learningPaths: LearningPath[];
  dailyGoal: DailyGoal;
  bookmarkedVideoIds: string[];
  notes: Record<string, string>;
  isCreateModalOpen: boolean;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  activeRoadmap: Roadmap;
  setActiveRoadmapId: (id: string) => void;
  getNodeById: (nodeId: string) => { node: RoadmapNode; roadmap: Roadmap } | null;
  getVideoById: (videoId: string) => Video | undefined;
  saveNote: (videoId: string, text: string) => void;
  toggleBookmarkVideo: (videoId: string) => boolean;

  // Roadmap & Node management
  createRoadmap: (title: string, description: string, category?: string) => Roadmap;
  updateRoadmap: (roadmapId: string, updates: Partial<Roadmap>) => void;
  deleteRoadmap: (roadmapId: string) => void;
  addNodeToRoadmap: (roadmapId: string, input: AddNodeInput) => RoadmapNode;
  updateNodeInRoadmap: (roadmapId: string, nodeId: string, updates: Partial<RoadmapNode>) => void;
  deleteNodeFromRoadmap: (roadmapId: string, nodeId: string) => void;
  reorderNodes: (roadmapId: string, nodeIds: string[]) => void;
  addVideoToNode: (roadmapId: string, nodeId: string, video: YouTubeVideoResult) => void;
  removeVideoFromNode: (roadmapId: string, nodeId: string, videoId: string) => void;

  // Phase 4 Learning Progress API
  progress: LearningProgress;
  markVideoComplete: (videoId: string, roadmap?: Roadmap | null, node?: RoadmapNode | null) => void;
  isVideoCompleted: (videoId: string) => boolean;
  markNodeComplete: (roadmapId: string, nodeId: string) => void;
  startNode: (nodeId: string) => void;
  resetRoadmapProgress: (roadmapId: string) => void;
  getNodeStatus: (node: RoadmapNode, roadmap: Roadmap) => NodeStatus;
  getNodeProgress: (node: RoadmapNode) => number;
  getRoadmapProgress: (roadmap: Roadmap) => { percent: number; completedCount: number; totalCount: number };
  getNextLearningItem: (roadmap: Roadmap) => { node: RoadmapNode | null; videoId?: string; isCompleted: boolean; statusText: string };
  getOverallStats: () => { totalRoadmaps: number; completedTopics: number; completedVideos: number };

  // Phase 5 Notes API
  notesList: Note[];
  createNote: (input: CreateNoteInput) => Note;
  updateNote: (id: string, content: string) => Note | null;
  deleteNote: (id: string) => boolean;
  getNotesForVideo: (videoId: string) => Note[];
  getNotesForNode: (nodeId: string) => Note[];
  searchNotes: (query: string, filters?: NoteFilters) => Note[];
  totalNotesCount: number;

  // Phase 5 Quizzes API
  quizResults: QuizResult[];
  recordQuizResult: (result: Omit<QuizResult, 'completedAt' | 'percentage'>) => QuizResult;
  getQuizForNode: (nodeId: string, nodeTitle?: string) => NodeQuiz;
  getLatestQuizResult: (nodeId: string) => QuizResult | undefined;
  totalQuizzesCount: number;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Roadmaps store
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>(() => {
    try {
      const cached = localStorage.getItem('learnpath_roadmaps');
      return cached ? JSON.parse(cached) : mockRoadmaps;
    } catch {
      return mockRoadmaps;
    }
  });

  // Learner Progress store (Strictly decoupled from roadmap structure)
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());

  const [learningPaths, setLearningPaths] = useState<LearningPath[]>(() => {
    try {
      const cached = localStorage.getItem('learnpath_paths');
      return cached ? JSON.parse(cached) : mockLearningPaths;
    } catch {
      return mockLearningPaths;
    }
  });

  const [dailyGoal, setDailyGoal] = useState<DailyGoal>(() => {
    try {
      const cached = localStorage.getItem('learnpath_goal');
      return cached ? JSON.parse(cached) : mockDailyGoal;
    } catch {
      return mockDailyGoal;
    }
  });

  const [bookmarkedVideoIds, setBookmarkedVideoIds] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('learnpath_bookmarks');
      return cached ? JSON.parse(cached) : ['vid-transfer-functions', 'vid-laplace-transform'];
    } catch {
      return ['vid-transfer-functions', 'vid-laplace-transform'];
    }
  });

  // Phase 5: Structured Notes stored independently in learnpath_notes
  const [notesList, setNotesList] = useState<Note[]>(() => loadNotes());

  // Phase 5: Quiz Results stored independently in learnpath_quiz_results
  const [quizResults, setQuizResults] = useState<QuizResult[]>(() => loadQuizResults());

  // Backward-compatible string map (latest note per video)
  const notes = React.useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const n of notesList) {
      if (!map[n.videoId]) {
        map[n.videoId] = n.content;
      }
    }
    return map;
  }, [notesList]);

  const { user } = useAuth();
  const [activeRoadmapId, setActiveRoadmapId] = useState<string>(() => {
    return progress.lastActiveRoadmapId || 'roadmap-control-systems';
  });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  // When user is authenticated, fetch cloud-persisted state
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    async function syncFromBackend() {
      try {
        // Fetch roadmaps
        const rmRes = await apiFetch<{ roadmaps: Roadmap[] }>('/roadmaps');
        if (isMounted && rmRes.roadmaps) {
          setRoadmaps(prev => {
            // Keep system default mock roadmaps if user hasn't cloned/created them, plus user custom roadmaps
            const userCustom = rmRes.roadmaps;
            const customIds = new Set(userCustom.map(r => r.id));
            const merged = [...userCustom, ...prev.filter(r => !r.isCustom && !customIds.has(r.id))];
            return merged.length > 0 ? merged : prev;
          });
        }
      } catch (e: any) {
        // Silently ignore DB-offline errors — they are expected in local dev without Docker
        if (e?.status !== 503) console.warn('Could not sync roadmaps from backend:', e);
      }

      try {
        // Fetch progress
        const progRes = await apiFetch<{ progress: any }>('/progress');
        if (isMounted && progRes.progress) {
          setProgress(prev => ({
            ...prev,
            completedVideos: Array.from(new Set([...prev.completedVideos, ...(progRes.progress.completedVideos || [])])),
            manualCompletedNodes: Array.from(new Set([...prev.manualCompletedNodes, ...(progRes.progress.manualCompletedNodes || [])])),
            inProgressNodes: Array.from(new Set([...prev.inProgressNodes, ...(progRes.progress.inProgressNodes || [])])),
          }));
        }
      } catch (e: any) {
        if (e?.status !== 503) console.warn('Could not sync progress from backend:', e);
      }

      try {
        // Fetch notes
        const notesRes = await apiFetch<{ notes: Note[] }>('/notes');
        if (isMounted && Array.isArray(notesRes.notes) && notesRes.notes.length > 0) {
          setNotesList(prev => {
            const existingIds = new Set(prev.map(n => n.id));
            const newNotes = notesRes.notes.filter(n => !existingIds.has(n.id));
            return [...notesRes.notes, ...prev.filter(n => !notesRes.notes.some(bn => bn.id === n.id))];
          });
        }
      } catch (e: any) {
        if (e?.status !== 503) console.warn('Could not sync notes from backend:', e);
      }

      try {
        // Fetch quiz results
        const quizRes = await apiFetch<{ results: QuizResult[] }>('/quiz-results');
        if (isMounted && Array.isArray(quizRes.results) && quizRes.results.length > 0) {
          setQuizResults(prev => {
            // QuizResult has no id — deduplicate using quizId+nodeId+completedAt composite key
            const makeKey = (r: QuizResult) => `${r.quizId}-${r.nodeId}-${r.completedAt}`;
            const remoteKeys = new Set(quizRes.results.map(makeKey));
            return [...quizRes.results, ...prev.filter(r => !remoteKeys.has(makeKey(r)))];
          });
        }
      } catch (e: any) {
        if (e?.status !== 503) console.warn('Could not sync quiz results from backend:', e);
      }
    }

    syncFromBackend();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('learnpath_roadmaps', JSON.stringify(roadmaps));
    } catch (e) {
      console.error(e);
    }
  }, [roadmaps]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem('learnpath_paths', JSON.stringify(learningPaths));
    } catch (e) {
      console.error(e);
    }
  }, [learningPaths]);

  useEffect(() => {
    try {
      localStorage.setItem('learnpath_bookmarks', JSON.stringify(bookmarkedVideoIds));
    } catch (e) {
      console.error(e);
    }
  }, [bookmarkedVideoIds]);

  useEffect(() => {
    try {
      localStorage.setItem('learnpath_notes', JSON.stringify(notes));
    } catch (e) {
      console.error(e);
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem('learnpath_goal', JSON.stringify(dailyGoal));
    } catch (e) {
      console.error(e);
    }
  }, [dailyGoal]);

  const openCreateModal = () => setIsCreateModalOpen(true);
  const closeCreateModal = () => setIsCreateModalOpen(false);

  const activeRoadmap = roadmaps.find(r => r.id === activeRoadmapId) || roadmaps[0] || {
    id: 'empty',
    title: 'No Roadmap',
    category: 'General',
    description: 'No active roadmap found.',
    nodes: []
  };

  // ─── Phase 4 Learning Progress API Implementations ──────────────────────────

  const getNodeStatus = useCallback(
    (node: RoadmapNode, roadmap: Roadmap): NodeStatus => {
      return calcNodeStatus(node, roadmap, progress);
    },
    [progress]
  );

  const getNodeProgress = useCallback(
    (node: RoadmapNode): number => {
      return calcNodeProgress(node, progress);
    },
    [progress]
  );

  const getRoadmapProgress = useCallback(
    (roadmap: Roadmap): { percent: number; completedCount: number; totalCount: number } => {
      return calcRoadmapProgress(roadmap, progress);
    },
    [progress]
  );

  const getNextLearningItem = useCallback(
    (roadmap: Roadmap) => {
      return calcNextItem(roadmap, progress);
    },
    [progress]
  );

  const isVideoCompleted = useCallback(
    (videoId: string): boolean => {
      return progress.completedVideos.includes(videoId);
    },
    [progress.completedVideos]
  );

  const markVideoComplete = (
    videoId: string,
    roadmap?: Roadmap | null,
    node?: RoadmapNode | null
  ) => {
    const targetRoadmap = roadmap || activeRoadmap;
    let targetNode = node;
    if (!targetNode && targetRoadmap) {
      targetNode = targetRoadmap.nodes.find(n => n.videoId === videoId || (n.videos || []).some(v => v.id === videoId)) || null;
    }

    setProgress(prev => {
      const updated = updateMarkVideoComplete(videoId, targetRoadmap, targetNode || null, prev);
      return updated;
    });

    // Update daily study goal
    setDailyGoal(prev => ({
      ...prev,
      completedMinutes: Math.min(prev.targetMinutes, prev.completedMinutes + 15),
      lessonsRemaining: Math.max(0, prev.lessonsRemaining - 1)
    }));

    // If authenticated, persist to backend
    if (user) {
      apiFetch('/progress/video/complete', {
        method: 'POST',
        body: JSON.stringify({
          videoId,
          roadmapId: targetRoadmap?.id,
          roadmapTitle: targetRoadmap?.title,
          nodeId: targetNode?.id,
          nodeTitle: targetNode?.title,
        }),
      }).catch(err => console.warn('Failed to persist video progress to backend:', err));
    }
  };

  const markNodeComplete = (roadmapId: string, nodeId: string) => {
    const rm = roadmaps.find(r => r.id === roadmapId);
    if (!rm) return;

    setProgress(prev => {
      const updated = updateMarkNodeComplete(roadmapId, nodeId, rm, prev);
      return updated;
    });

    // Update daily study goal
    setDailyGoal(prev => ({
      ...prev,
      completedMinutes: Math.min(prev.targetMinutes, prev.completedMinutes + 25),
      lessonsRemaining: Math.max(0, prev.lessonsRemaining - 1)
    }));

    // If authenticated, persist to backend
    if (user) {
      const targetNode = rm.nodes.find(n => n.id === nodeId);
      apiFetch('/progress/node/complete', {
        method: 'POST',
        body: JSON.stringify({
          roadmapId,
          roadmapTitle: rm.title,
          nodeId,
          nodeTitle: targetNode?.title,
        }),
      }).catch(err => console.warn('Failed to persist node completion to backend:', err));
    }
  };

  const startNode = (nodeId: string) => {
    setProgress(prev => updateStartNode(nodeId, prev));

    if (user) {
      apiFetch('/progress/node/start', {
        method: 'POST',
        body: JSON.stringify({
          roadmapId: activeRoadmap.id,
          nodeId,
        }),
      }).catch(err => console.warn('Failed to persist node start to backend:', err));
    }
  };

  const resetRoadmapProgress = (roadmapId: string) => {
    const rm = roadmaps.find(r => r.id === roadmapId);
    if (!rm) return;

    setProgress(prev => updateResetRoadmapProgress(rm, prev));

    if (user) {
      apiFetch('/progress/roadmap/reset', {
        method: 'POST',
        body: JSON.stringify({ roadmapId }),
      }).catch(err => console.warn('Failed to reset roadmap progress on backend:', err));
    }
  };

  const getOverallStats = useCallback(() => {
    // Total topics completed across all roadmaps
    let completedTopics = 0;
    roadmaps.forEach(rm => {
      rm.nodes.forEach(node => {
        if (progress.manualCompletedNodes.includes(node.id)) {
          completedTopics++;
        } else {
          const videoIds = (node.videos || []).map(v => v.id);
          if (node.videoId && !videoIds.includes(node.videoId)) videoIds.push(node.videoId);
          if (videoIds.length > 0 && videoIds.every(id => progress.completedVideos.includes(id))) {
            completedTopics++;
          }
        }
      });
    });

    return {
      totalRoadmaps: roadmaps.length,
      completedTopics,
      completedVideos: progress.completedVideos.length
    };
  }, [roadmaps, progress]);

  // ─── Roadmap & Node Management Methods ──────────────────────────────────────

  const createRoadmap = (title: string, description: string, category = 'General'): Roadmap => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'new-roadmap';
    const id = `roadmap-${slug}-${Date.now().toString(36)}`;

    const newRoadmap: Roadmap = {
      id,
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      isCustom: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nodes: []
    };

    setRoadmaps(prev => [newRoadmap, ...prev]);
    setActiveRoadmapId(id);
    setProgress(prev => ({ ...prev, lastActiveRoadmapId: id }));

    if (user) {
      apiFetch<{ roadmap: Roadmap }>('/roadmaps', {
        method: 'POST',
        body: JSON.stringify({
          title: newRoadmap.title,
          description: newRoadmap.description,
          category: newRoadmap.category,
          source: 'manual',
          nodes: [],
        }),
      }).then(res => {
        if (res.roadmap && res.roadmap.id) {
          setRoadmaps(prev => prev.map(r => r.id === id ? { ...r, id: res.roadmap.id } : r));
          setActiveRoadmapId(res.roadmap.id);
        }
      }).catch(err => console.warn('Failed to save roadmap to backend:', err));
    }

    return newRoadmap;
  };

  const updateRoadmap = (roadmapId: string, updates: Partial<Roadmap>) => {
    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        return {
          ...rm,
          ...updates,
          updatedAt: new Date().toISOString()
        };
      })
    );

    if (user) {
      apiFetch(`/roadmaps/${roadmapId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      }).catch(err => console.warn('Failed to update roadmap on backend:', err));
    }
  };

  const deleteRoadmap = (roadmapId: string) => {
    setRoadmaps(prev => {
      const remaining = prev.filter(rm => rm.id !== roadmapId);
      if (activeRoadmapId === roadmapId && remaining.length > 0) {
        setActiveRoadmapId(remaining[0].id);
      }
      return remaining;
    });

    // Clean up progress for deleted roadmap
    const rm = roadmaps.find(r => r.id === roadmapId);
    if (rm) {
      setProgress(prev => updateResetRoadmapProgress(rm, prev));
    }

    if (user) {
      apiFetch(`/roadmaps/${roadmapId}`, {
        method: 'DELETE',
      }).catch(err => console.warn('Failed to delete roadmap on backend:', err));
    }
  };

  const addNodeToRoadmap = (roadmapId: string, input: AddNodeInput): RoadmapNode => {
    const nodeId = `node-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const prereqs = input.prerequisites || [];

    const newNode: RoadmapNode = {
      id: nodeId,
      title: input.title.trim(),
      subtitle: input.subtitle?.trim() || input.description?.slice(0, 100).trim() || '',
      description: input.description?.trim() || '',
      difficulty: input.difficulty || 'Beginner',
      status: 'available', // initial placeholder; dynamically evaluated by progressService
      progress: 0,
      estimatedMinutes: Number(input.estimatedMinutes) || 30,
      videos: [],
      prerequisites: prereqs,
      keyTakeaways: [input.description?.trim() || input.title.trim()],
      order: 0
    };

    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        return {
          ...rm,
          nodes: [...rm.nodes, { ...newNode, order: rm.nodes.length }],
          updatedAt: new Date().toISOString()
        };
      })
    );

    return newNode;
  };

  const updateNodeInRoadmap = (roadmapId: string, nodeId: string, updates: Partial<RoadmapNode>) => {
    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        const updatedNodes = rm.nodes.map(n => {
          if (n.id !== nodeId) return n;
          return {
            ...n,
            ...updates,
            subtitle: updates.subtitle || updates.description?.slice(0, 100) || n.subtitle
          };
        });
        return {
          ...rm,
          nodes: updatedNodes,
          updatedAt: new Date().toISOString()
        };
      })
    );
  };

  const deleteNodeFromRoadmap = (roadmapId: string, nodeId: string) => {
    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        const filteredNodes = rm.nodes
          .filter(n => n.id !== nodeId)
          .map(n => ({
            ...n,
            prerequisites: (n.prerequisites || []).filter(p => p !== nodeId)
          }));
        return {
          ...rm,
          nodes: filteredNodes,
          updatedAt: new Date().toISOString()
        };
      })
    );
  };

  const reorderNodes = (roadmapId: string, nodeIds: string[]) => {
    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        const nodeMap = new Map(rm.nodes.map(n => [n.id, n]));
        const ordered: RoadmapNode[] = [];
        nodeIds.forEach((id, idx) => {
          const n = nodeMap.get(id);
          if (n) ordered.push({ ...n, order: idx });
        });
        rm.nodes.forEach(n => {
          if (!nodeIds.includes(n.id)) {
            ordered.push({ ...n, order: ordered.length });
          }
        });
        return {
          ...rm,
          nodes: ordered,
          updatedAt: new Date().toISOString()
        };
      })
    );
  };

  const addVideoToNode = (roadmapId: string, nodeId: string, video: YouTubeVideoResult) => {
    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        const updatedNodes = rm.nodes.map(n => {
          if (n.id !== nodeId) return n;
          const currentVideos = n.videos || [];
          if (currentVideos.some(v => v.id === video.id)) return n;
          return {
            ...n,
            videoId: n.videoId || video.id,
            videos: [...currentVideos, video]
          };
        });
        return {
          ...rm,
          nodes: updatedNodes,
          updatedAt: new Date().toISOString()
        };
      })
    );
  };

  const removeVideoFromNode = (roadmapId: string, nodeId: string, videoId: string) => {
    setRoadmaps(prev =>
      prev.map(rm => {
        if (rm.id !== roadmapId) return rm;
        const updatedNodes = rm.nodes.map(n => {
          if (n.id !== nodeId) return n;
          const currentVideos = (n.videos || []).filter(v => v.id !== videoId);
          return {
            ...n,
            videoId: n.videoId === videoId ? (currentVideos[0]?.id || undefined) : n.videoId,
            videos: currentVideos
          };
        });
        return {
          ...rm,
          nodes: updatedNodes,
          updatedAt: new Date().toISOString()
        };
      })
    );
  };

  // Phase 5 Notes handlers
  const createNote = useCallback((input: CreateNoteInput): Note => {
    const created = serviceCreateNote(input);
    setNotesList(loadNotes());

    if (user) {
      apiFetch<{ note: Note }>('/notes', {
        method: 'POST',
        body: JSON.stringify(input),
      }).catch(err => console.warn('Failed to persist note to backend:', err));
    }

    return created;
  }, [user]);

  const updateNote = useCallback((id: string, content: string): Note | null => {
    const updated = serviceUpdateNote(id, content);
    setNotesList(loadNotes());

    if (user) {
      apiFetch(`/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ content }),
      }).catch(err => console.warn('Failed to update note on backend:', err));
    }

    return updated;
  }, [user]);

  const deleteNote = useCallback((id: string): boolean => {
    const deleted = serviceDeleteNote(id);
    if (deleted) {
      setNotesList(loadNotes());
    }

    if (user) {
      apiFetch(`/notes/${id}`, {
        method: 'DELETE',
      }).catch(err => console.warn('Failed to delete note on backend:', err));
    }

    return deleted;
  }, [user]);

  const getNotesForVideo = useCallback((videoId: string): Note[] => {
    return notesList.filter((n) => n.videoId === videoId);
  }, [notesList]);

  const getNotesForNode = useCallback((nodeId: string): Note[] => {
    return notesList.filter((n) => n.nodeId === nodeId);
  }, [notesList]);

  const searchNotes = useCallback((query: string, filters?: NoteFilters): Note[] => {
    return serviceSearchNotes(query, filters);
  }, [notesList]);

  // Backward-compatible saveNote (creates or updates latest note for video)
  const saveNote = useCallback((videoId: string, text: string) => {
    const existing = notesList.find((n) => n.videoId === videoId);
    if (existing) {
      serviceUpdateNote(existing.id, text);
      if (user) {
        apiFetch(`/notes/${existing.id}`, {
          method: 'PUT',
          body: JSON.stringify({ content: text }),
        }).catch(err => console.warn('Failed to update note on backend:', err));
      }
    } else {
      serviceCreateNote({ videoId, content: text });
      if (user) {
        apiFetch('/notes', {
          method: 'POST',
          body: JSON.stringify({ videoId, content: text }),
        }).catch(err => console.warn('Failed to save note to backend:', err));
      }
    }
    setNotesList(loadNotes());
  }, [notesList, user]);

  // Phase 5 Quiz handlers
  const recordQuizResult = useCallback((result: Omit<QuizResult, 'completedAt' | 'percentage'>): QuizResult => {
    const saved = serviceRecordQuizResult(result);
    setQuizResults(loadQuizResults());

    if (user) {
      apiFetch('/quiz-results', {
        method: 'POST',
        body: JSON.stringify(saved),
      }).catch(err => console.warn('Failed to persist quiz result to backend:', err));
    }

    return saved;
  }, [user]);

  const getQuizForNode = useCallback((nodeId: string, nodeTitle?: string): NodeQuiz => {
    return serviceGetQuizForNode(nodeId, nodeTitle);
  }, []);

  const getLatestQuizResult = useCallback((nodeId: string): QuizResult | undefined => {
    return quizResults.find((r) => r.nodeId === nodeId);
  }, [quizResults]);

  const toggleBookmarkVideo = (videoId: string): boolean => {
    let added = false;
    setBookmarkedVideoIds(prev => {
      if (prev.includes(videoId)) {
        return prev.filter(id => id !== videoId);
      } else {
        added = true;
        return [...prev, videoId];
      }
    });
    return added;
  };

  const getNodeById = (nodeId: string) => {
    for (const roadmap of roadmaps) {
      const node = roadmap.nodes.find(n => n.id === nodeId);
      if (node) return { node, roadmap };
    }
    return null;
  };

  const getVideoById = (videoId: string) => {
    return mockVideos.find(v => v.id === videoId);
  };

  return (
    <LearningContext.Provider
      value={{
        roadmaps,
        learningPaths,
        dailyGoal,
        bookmarkedVideoIds,
        notes,
        isCreateModalOpen,
        openCreateModal,
        closeCreateModal,
        activeRoadmap,
        setActiveRoadmapId,
        getNodeById,
        getVideoById,
        saveNote,
        toggleBookmarkVideo,
        createRoadmap,
        updateRoadmap,
        deleteRoadmap,
        addNodeToRoadmap,
        updateNodeInRoadmap,
        deleteNodeFromRoadmap,
        reorderNodes,
        addVideoToNode,
        removeVideoFromNode,

        // Phase 4 Learning Progress API
        progress,
        markVideoComplete,
        isVideoCompleted,
        markNodeComplete,
        startNode,
        resetRoadmapProgress,
        getNodeStatus,
        getNodeProgress,
        getRoadmapProgress,
        getNextLearningItem,
        getOverallStats,

        // Phase 5 Notes API
        notesList,
        createNote,
        updateNote,
        deleteNote,
        getNotesForVideo,
        getNotesForNode,
        searchNotes,
        totalNotesCount: notesList.length,

        // Phase 5 Quizzes API
        quizResults,
        recordQuizResult,
        getQuizForNode,
        getLatestQuizResult,
        totalQuizzesCount: quizResults.length,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within a LearningProvider');
  }
  return context;
};
