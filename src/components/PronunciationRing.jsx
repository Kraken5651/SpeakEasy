import { useEffect, useState } from 'react';

/**
 * Animated SVG score ring for pronunciation accuracy.
 * Fills from 0 to the target score with a smooth animation.
 * Color shifts: red (0-40) → amber (40-70) → green (70-100)
 */
export default function PronunciationRing({ score = 0, size = 120, label = 'Accuracy' }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate from 0 to score
    const duration = 1200;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score]);

  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;
  const center = size / 2;

  // Color based on score
  const getColor = (s) => {
    if (s >= 70) return '#22c55e'; // green
    if (s >= 40) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const getGrade = (s) => {
    if (s >= 90) return 'A';
    if (s >= 80) return 'B+';
    if (s >= 70) return 'B';
    if (s >= 60) return 'C+';
    if (s >= 50) return 'C';
    if (s >= 40) return 'D';
    return 'F';
  };

  const color = getColor(animatedScore);
  const dimColor = color + '22';

  return (
    <div className="pronunciation-ring-container">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="pronunciation-ring-svg"
      >
        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        {/* Glow effect */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={dimColor}
          strokeWidth={strokeWidth + 6}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          style={{ filter: `blur(4px)`, transition: 'stroke 0.3s ease' }}
        />
        {/* Score fill */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: 'stroke 0.3s ease' }}
        />
        {/* Score text */}
        <text
          x={center}
          y={center - 8}
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontSize={size * 0.22}
          fontWeight="800"
          fontFamily="Inter, sans-serif"
        >
          {animatedScore}%
        </text>
        {/* Grade */}
        <text
          x={center}
          y={center + 14}
          textAnchor="middle"
          dominantBaseline="central"
          fill="rgba(255,255,255,0.5)"
          fontSize={size * 0.12}
          fontWeight="600"
          fontFamily="Inter, sans-serif"
        >
          {getGrade(animatedScore)}
        </text>
      </svg>
      <div className="pronunciation-ring-label" style={{ color }}>{label}</div>
    </div>
  );
}
