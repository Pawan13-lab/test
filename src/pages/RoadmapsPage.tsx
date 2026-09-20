import React, { useEffect } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import { useLearning } from '../context/LearningContext';
import { RoadmapTree } from '../components/roadmap/RoadmapTree';

export const RoadmapsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { roadmapId } = useParams<{ roadmapId?: string }>();
  const { roadmaps, activeRoadmap, setActiveRoadmapId } = useLearning();

  const targetId = roadmapId || searchParams.get('id');

  useEffect(() => {
    if (targetId && roadmaps.some((r) => r.id === targetId)) {
      setActiveRoadmapId(targetId);
    }
  }, [targetId, roadmaps, setActiveRoadmapId]);

  return (
    <div className="py-2">
      <RoadmapTree
        roadmap={activeRoadmap}
        allRoadmaps={roadmaps}
        onSelectRoadmap={(id) => setActiveRoadmapId(id)}
      />
    </div>
  );
};
