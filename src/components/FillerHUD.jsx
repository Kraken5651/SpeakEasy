import { useEffect, useState } from 'react';

/**
 * Floating HUD overlay that shows real-time filler word counts
 * during microphone recording. Appears above the chat input.
 */
export default function FillerHUD({ isVisible, fillerCounts, totalFillers }) {
  const [show, setShow] = useState(false);
  const [prevCounts, setPrevCounts] = useState({});
  const [bumpKey, setBumpKey] = useState(null);

  // Animate in/out
  useEffect(() => {
    if (isVisible && totalFillers > 0) {
      setShow(true);
    } else if (!isVisible) {
      // Delay hide for fade-out
      const timer = setTimeout(() => setShow(false), 400);
      return () => clearTimeout(timer);
    }
  }, [isVisible, totalFillers]);

  // Detect count changes for bump animation
  useEffect(() => {
    for (const [key, count] of Object.entries(fillerCounts)) {
      if ((prevCounts[key] || 0) < count) {
        setBumpKey(key);
        setTimeout(() => setBumpKey(null), 300);
        break;
      }
    }
    setPrevCounts({ ...fillerCounts });
  }, [fillerCounts]);

  if (!show || totalFillers === 0) return null;

  // Sort by count descending, show top 4
  const sorted = Object.entries(fillerCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  return (
    <div
      className={`filler-hud ${isVisible ? 'filler-hud-visible' : 'filler-hud-hidden'}`}
    >
      <div className="filler-hud-label">
        <span className="filler-hud-dot" />
        Fillers
      </div>
      <div className="filler-hud-chips">
        {sorted.map(([word, count]) => (
          <div
            key={word}
            className={`filler-chip ${bumpKey === word ? 'filler-chip-bump' : ''}`}
          >
            <span className="filler-chip-word">{word}</span>
            <span className="filler-chip-count">{count}</span>
          </div>
        ))}
      </div>
      {totalFillers > 0 && (
        <div className="filler-hud-total">
          {totalFillers} total
        </div>
      )}
    </div>
  );
}
