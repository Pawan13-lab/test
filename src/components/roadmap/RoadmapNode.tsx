import React from 'react';
import { RoadmapNode as RoadmapNodeType, Roadmap } from '../../types';
import { PathNode } from './PathNode';
import { useLearning } from '../../context/LearningContext';

interface RoadmapNodeProps {
  node: RoadmapNodeType;
  roadmap: Roadmap;
  index: number;
  isLast: boolean;
  isFirstCurrent?: boolean;
  onClick: (node: RoadmapNodeType) => void;
}

export const RoadmapNode: React.FC<RoadmapNodeProps> = ({
  node,
  roadmap,
  index,
  isLast,
  isFirstCurrent,
  onClick
}) => {
  const { getNodeStatus } = useLearning();
  const status = getNodeStatus(node, roadmap);
  const isCompleted = status === 'completed';

  // Responsive winding path offset (sine wave)
  // ±65px max horizontal swing, perfect for both 360px mobile and desktop
  const currentX = Math.round(Math.sin(index * 1.2) * 65);
  const nextX = Math.round(Math.sin((index + 1) * 1.2) * 65);

  // SVG coordinate calculations for connecting path
  const svgWidth = 260;
  const svgHeight = 56;
  const startX = svgWidth / 2 + currentX;
  const endX = svgWidth / 2 + nextX;

  // Cubic bezier control points for smooth natural curve
  const pathD = `M ${startX} 0 C ${startX} ${svgHeight * 0.5}, ${endX} ${svgHeight * 0.5}, ${endX} ${svgHeight}`;

  return (
    <div className="relative flex flex-col items-center w-full">
      {/* The Node button */}
      <div
        className="transition-transform duration-300"
        style={{ transform: `translateX(${currentX}px)` }}
      >
        <PathNode
          node={node}
          roadmap={roadmap}
          index={index}
          isFirstCurrent={isFirstCurrent}
          onOpenModal={onClick}
        />
      </div>

      {/* SVG Connecting Path to Next Node */}
      {!isLast && (
        <div className="relative w-full flex justify-center -my-1 z-0 pointer-events-none" aria-hidden="true">
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="overflow-visible"
          >
            {/* Background 3D bevel track for completed paths */}
            {isCompleted && (
              <path
                d={pathD}
                fill="none"
                stroke="#15803d"
                strokeWidth={10}
                strokeLinecap="round"
              />
            )}

            {/* Main connecting stroke */}
            <path
              d={pathD}
              fill="none"
              stroke={isCompleted ? '#22c55e' : '#cbd5e1'}
              strokeWidth={isCompleted ? 8 : 6}
              strokeDasharray={isCompleted ? undefined : '8 6'}
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
