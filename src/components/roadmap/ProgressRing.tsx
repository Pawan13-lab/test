import React from 'react';

interface ProgressRingProps {
  progress: number; // 0 - 100
  size?: number; // diameter in px (default 88)
  strokeWidth?: number;
  color?: string; // Tailwind stroke color or hex
  trackColor?: string;
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 88,
  strokeWidth = 6,
  color = '#22c55e', // brand emerald
  trackColor = '#e2e8f0', // slate-200
  className = ''
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`absolute inset-0 pointer-events-none transform -rotate-90 ${className}`}
      aria-hidden="true"
    >
      {/* Background track circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="transparent"
        stroke={trackColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Active progress circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="transparent"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        style={{
          transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      />
    </svg>
  );
};
