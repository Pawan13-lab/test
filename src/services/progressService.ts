import { Roadmap, RoadmapNode, LearningProgress, NodeStatus, RecentlyLearnedItem } from '../types';

const PROGRESS_STORAGE_KEY = 'learnpath_progress';

export const defaultLearningProgress: LearningProgress = {
  completedVideos: ['vid-transfer-functions'],
  manualCompletedNodes: ['node-math-foundations'],
  inProgressNodes: ['node-laplace-transform'],
  recentlyLearned: [
    {
      id: 'node-math-foundations',
      type: 'node',
      title: 'Mathematical Foundations',
      roadmapId: 'roadmap-control-systems',
      roadmapTitle: 'Control Systems',
      nodeId: 'node-math-foundations',
      nodeTitle: 'Mathematical Foundations',
      completedAt: new Date(Date.now() - 86400000).toISOString()
    }
  ],
  lastActiveRoadmapId: 'roadmap-control-systems',
  lastActiveNodeId: 'node-laplace-transform',
  lastWatchedVideoId: 'vid-laplace-transform'
};

/**
 * Safely load progress from localStorage with corruption resilience.
 */
export function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultLearningProgress;
    const parsed = JSON.parse(raw);

    return {
      completedVideos: Array.isArray(parsed.completedVideos) ? parsed.completedVideos : [],
      manualCompletedNodes: Array.isArray(parsed.manualCompletedNodes) ? parsed.manualCompletedNodes : [],
      inProgressNodes: Array.isArray(parsed.inProgressNodes) ? parsed.inProgressNodes : [],
      recentlyLearned: Array.isArray(parsed.recentlyLearned) ? parsed.recentlyLearned : [],
      lastActiveRoadmapId: typeof parsed.lastActiveRoadmapId === 'string' ? parsed.lastActiveRoadmapId : undefined,
      lastActiveNodeId: typeof parsed.lastActiveNodeId === 'string' ? parsed.lastActiveNodeId : undefined,
      lastWatchedVideoId: typeof parsed.lastWatchedVideoId === 'string' ? parsed.lastWatchedVideoId : undefined,
    };
  } catch (err) {
    console.warn('[LearnPath] Corrupted progress in localStorage. Using clean state.', err);
    return defaultLearningProgress;
  }
}

/**
 * Safely persist progress to localStorage.
 */
export function saveProgress(progress: LearningProgress): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch (err) {
    console.error('[LearnPath] Failed to save progress to localStorage.', err);
  }
}

/**
 * Helper to get all video IDs attached to a node.
 */
export function getNodeVideoIds(node: RoadmapNode): string[] {
  const ids: string[] = [];
  if (node.videoId) ids.push(node.videoId);
  if (Array.isArray(node.videos)) {
    node.videos.forEach(v => {
      if (v.id && !ids.includes(v.id)) ids.push(v.id);
    });
  }
  return ids;
}

/**
 * Returns true if the node is completed.
 * - If node has attached videos: ALL videos must be completed.
 * - If node has no attached videos: it must be in manualCompletedNodes.
 */
export function isNodeCompleted(node: RoadmapNode, progress: LearningProgress): boolean {
  if (progress.manualCompletedNodes.includes(node.id)) {
    return true;
  }

  const videoIds = getNodeVideoIds(node);
  if (videoIds.length > 0) {
    return videoIds.every(id => progress.completedVideos.includes(id));
  }

  return false;
}

/**
 * Returns true if all prerequisites for a node are completed.
 */
export function isNodeAvailable(
  node: RoadmapNode,
  roadmap: Roadmap,
  progress: LearningProgress
): boolean {
  const prereqs = node.prerequisites || [];
  if (prereqs.length === 0) return true;

  return prereqs.every(prereqId => {
    const parentNode = roadmap.nodes.find(n => n.id === prereqId);
    if (!parentNode) return true; // if prerequisite was deleted, don't block
    return isNodeCompleted(parentNode, progress);
  });
}

/**
 * Resolves the dynamic status for a node:
 * LOCKED | AVAILABLE | IN_PROGRESS | COMPLETED
 */
export function getNodeStatus(
  node: RoadmapNode,
  roadmap: Roadmap,
  progress: LearningProgress
): NodeStatus {
  if (isNodeCompleted(node, progress)) {
    return 'completed';
  }

  if (!isNodeAvailable(node, roadmap, progress)) {
    return 'locked';
  }

  // Node is available. Has user started it?
  const videoIds = getNodeVideoIds(node);
  const hasPartiallyWatched = videoIds.some(id => progress.completedVideos.includes(id));

  if (hasPartiallyWatched || progress.inProgressNodes.includes(node.id)) {
    return 'in_progress';
  }

  return 'available';
}

/**
 * Calculates granular progress for a node (0 - 100).
 */
export function calculateNodeProgress(
  node: RoadmapNode,
  progress: LearningProgress
): number {
  if (isNodeCompleted(node, progress)) {
    return 100;
  }

  const videoIds = getNodeVideoIds(node);
  if (videoIds.length > 0) {
    const completedCount = videoIds.filter(id => progress.completedVideos.includes(id)).length;
    return Math.round((completedCount / videoIds.length) * 100);
  }

  if (progress.inProgressNodes.includes(node.id)) {
    return 25;
  }

  return 0;
}

/**
 * Calculates overall roadmap progress percentage (0 - 100) and completed node count.
 */
export function calculateRoadmapProgress(
  roadmap: Roadmap,
  progress: LearningProgress
): { percent: number; completedCount: number; totalCount: number } {
  const totalCount = roadmap.nodes.length;
  if (totalCount === 0) return { percent: 0, completedCount: 0, totalCount: 0 };

  const completedCount = roadmap.nodes.filter(n => isNodeCompleted(n, progress)).length;
  const percent = Math.min(100, Math.round((completedCount / totalCount) * 100));

  return { percent, completedCount, totalCount };
}

/**
 * Determines the next learning item for a roadmap:
 * Priority 1: An IN_PROGRESS node
 * Priority 2: The first AVAILABLE node
 * Priority 3: Roadmap is fully completed
 */
export function getNextLearningItem(
  roadmap: Roadmap,
  progress: LearningProgress
): {
  node: RoadmapNode | null;
  videoId?: string;
  isCompleted: boolean;
  statusText: string;
} {
  if (roadmap.nodes.length === 0) {
    return { node: null, isCompleted: false, statusText: 'No modules created yet' };
  }

  // 1. Look for in_progress node
  for (const node of roadmap.nodes) {
    const status = getNodeStatus(node, roadmap, progress);
    if (status === 'in_progress') {
      const videoIds = getNodeVideoIds(node);
      const nextUncompletedVideo = videoIds.find(id => !progress.completedVideos.includes(id)) || videoIds[0];
      return {
        node,
        videoId: nextUncompletedVideo,
        isCompleted: false,
        statusText: `Resume: ${node.title}`
      };
    }
  }

  // 2. Look for first available node
  for (const node of roadmap.nodes) {
    const status = getNodeStatus(node, roadmap, progress);
    if (status === 'available') {
      const videoIds = getNodeVideoIds(node);
      return {
        node,
        videoId: videoIds[0],
        isCompleted: false,
        statusText: `Next: ${node.title}`
      };
    }
  }

  // 3. Check if all completed
  const allCompleted = roadmap.nodes.every(n => isNodeCompleted(n, progress));
  if (allCompleted) {
    return {
      node: roadmap.nodes[roadmap.nodes.length - 1],
      isCompleted: true,
      statusText: 'Roadmap Mastered (100%)'
    };
  }

  // Fallback to first node
  return {
    node: roadmap.nodes[0],
    videoId: getNodeVideoIds(roadmap.nodes[0])[0],
    isCompleted: false,
    statusText: `Start: ${roadmap.nodes[0].title}`
  };
}

/**
 * Mark a video as complete in the progress store.
 * Updates associated roadmap and node.
 */
export function markVideoComplete(
  videoId: string,
  roadmap: Roadmap | null,
  node: RoadmapNode | null,
  currentProgress: LearningProgress
): LearningProgress {
  if (currentProgress.completedVideos.includes(videoId)) {
    return currentProgress; // already completed, avoid redundant changes
  }

  const newCompletedVideos = [...currentProgress.completedVideos, videoId];

  // Check if node is now completed
  const newManualCompleted = [...currentProgress.manualCompletedNodes];
  const newInProgress = currentProgress.inProgressNodes.filter(id => id !== node?.id);

  if (node) {
    const videoIds = getNodeVideoIds(node);
    const allVideosNowDone = videoIds.every(id => newCompletedVideos.includes(id));
    if (allVideosNowDone && !newManualCompleted.includes(node.id)) {
      newManualCompleted.push(node.id);
    } else if (!allVideosNowDone && !newInProgress.includes(node.id)) {
      newInProgress.push(node.id);
    }
  }

  // Record into recently learned
  const recentItem: RecentlyLearnedItem = {
    id: videoId,
    type: 'video',
    title: node?.title || 'Educational Lesson',
    roadmapId: roadmap?.id || '',
    roadmapTitle: roadmap?.title || 'Curated Study',
    nodeId: node?.id,
    nodeTitle: node?.title,
    completedAt: new Date().toISOString()
  };

  const updatedRecentlyLearned = [
    recentItem,
    ...currentProgress.recentlyLearned.filter(r => r.id !== videoId)
  ].slice(0, 20);

  const updated: LearningProgress = {
    ...currentProgress,
    completedVideos: newCompletedVideos,
    manualCompletedNodes: newManualCompleted,
    inProgressNodes: newInProgress,
    recentlyLearned: updatedRecentlyLearned,
    lastActiveRoadmapId: roadmap?.id || currentProgress.lastActiveRoadmapId,
    lastActiveNodeId: node?.id || currentProgress.lastActiveNodeId,
    lastWatchedVideoId: videoId
  };

  saveProgress(updated);
  return updated;
}

/**
 * Mark a node directly as complete (useful for nodes without videos or manual completion).
 */
export function markNodeComplete(
  roadmapId: string,
  nodeId: string,
  roadmap: Roadmap,
  currentProgress: LearningProgress
): LearningProgress {
  const node = roadmap.nodes.find(n => n.id === nodeId);
  if (!node) return currentProgress;

  const newManualCompleted = currentProgress.manualCompletedNodes.includes(nodeId)
    ? currentProgress.manualCompletedNodes
    : [...currentProgress.manualCompletedNodes, nodeId];

  // Also mark all attached videos of this node as completed
  const videoIds = getNodeVideoIds(node);
  const newCompletedVideos = [...currentProgress.completedVideos];
  videoIds.forEach(vId => {
    if (!newCompletedVideos.includes(vId)) {
      newCompletedVideos.push(vId);
    }
  });

  const newInProgress = currentProgress.inProgressNodes.filter(id => id !== nodeId);

  // Add to recently learned
  const recentItem: RecentlyLearnedItem = {
    id: nodeId,
    type: 'node',
    title: node.title,
    roadmapId: roadmap.id,
    roadmapTitle: roadmap.title,
    nodeId: node.id,
    nodeTitle: node.title,
    completedAt: new Date().toISOString()
  };

  const updatedRecentlyLearned = [
    recentItem,
    ...currentProgress.recentlyLearned.filter(r => r.id !== nodeId)
  ].slice(0, 20);

  const updated: LearningProgress = {
    ...currentProgress,
    completedVideos: newCompletedVideos,
    manualCompletedNodes: newManualCompleted,
    inProgressNodes: newInProgress,
    recentlyLearned: updatedRecentlyLearned,
    lastActiveRoadmapId: roadmapId,
    lastActiveNodeId: nodeId
  };

  saveProgress(updated);
  return updated;
}

/**
 * Set a node as in progress.
 */
export function startNode(
  nodeId: string,
  currentProgress: LearningProgress
): LearningProgress {
  if (
    currentProgress.inProgressNodes.includes(nodeId) ||
    currentProgress.manualCompletedNodes.includes(nodeId)
  ) {
    return currentProgress;
  }

  const updated: LearningProgress = {
    ...currentProgress,
    inProgressNodes: [...currentProgress.inProgressNodes, nodeId],
    lastActiveNodeId: nodeId
  };

  saveProgress(updated);
  return updated;
}

/**
 * Reset progress for a single roadmap without deleting the roadmap itself.
 */
export function resetRoadmapProgress(
  roadmap: Roadmap,
  currentProgress: LearningProgress
): LearningProgress {
  const nodeIds = new Set(roadmap.nodes.map(n => n.id));
  const videoIds = new Set(roadmap.nodes.flatMap(n => getNodeVideoIds(n)));

  const updated: LearningProgress = {
    ...currentProgress,
    completedVideos: currentProgress.completedVideos.filter(id => !videoIds.has(id)),
    manualCompletedNodes: currentProgress.manualCompletedNodes.filter(id => !nodeIds.has(id)),
    inProgressNodes: currentProgress.inProgressNodes.filter(id => !nodeIds.has(id)),
    recentlyLearned: currentProgress.recentlyLearned.filter(r => r.roadmapId !== roadmap.id),
    lastActiveNodeId: currentProgress.lastActiveNodeId && nodeIds.has(currentProgress.lastActiveNodeId)
      ? undefined
      : currentProgress.lastActiveNodeId,
    lastWatchedVideoId: currentProgress.lastWatchedVideoId && videoIds.has(currentProgress.lastWatchedVideoId)
      ? undefined
      : currentProgress.lastWatchedVideoId
  };

  saveProgress(updated);
  return updated;
}
