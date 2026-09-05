import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLearning } from '../context/LearningContext';
import { RoadmapTree } from '../components/roadmap/RoadmapTree';

export const RoadmapsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { roadmaps, activeRoadmap, setActiveRoadmapId } = useLearning();

  const idParam = searchParams.get('id');

  useEffect(() => {
    if (idParam && roadmaps.some((r) => r.id === idParam)) {
      setActiveRoadmapId(idParam);
    }
  }, [idParam, roadmaps, setActiveRoadmapId]);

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
