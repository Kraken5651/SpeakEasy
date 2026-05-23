// Weak spot tracker utility
// Merges and ranks pronunciation/vocabulary weak spots across sessions

/**
 * Merge new analysis results into an existing weak spot profile.
 * @param {{ sounds: Record<string, number>, words: Record<string, number>, lastUpdated: string|null }} existing
 * @param {{ weakPoints: string[], specificSounds: string[] }} newAnalysis
 * @returns {{ sounds: Record<string, number>, words: Record<string, number>, lastUpdated: string }}
 */
export function mergeWeakSpots(existing, newAnalysis) {
  const profile = {
    sounds: { ...(existing?.sounds || {}) },
    words: { ...(existing?.words || {}) },
    lastUpdated: new Date().toISOString(),
  };

  // Merge specific sounds
  if (newAnalysis.specificSounds && Array.isArray(newAnalysis.specificSounds)) {
    for (const sound of newAnalysis.specificSounds) {
      const key = sound.toLowerCase().trim();
      if (key) {
        profile.sounds[key] = (profile.sounds[key] || 0) + 1;
      }
    }
  }

  // Extract words from weak points — look for quoted words or specific terms
  if (newAnalysis.weakPoints && Array.isArray(newAnalysis.weakPoints)) {
    for (const point of newAnalysis.weakPoints) {
      // Extract quoted words from weak point descriptions
      const quotedWords = point.match(/["']([^"']+)["']/g);
      if (quotedWords) {
        for (const quoted of quotedWords) {
          const word = quoted.replace(/["']/g, '').toLowerCase().trim();
          if (word && word.length > 2 && word.length < 30) {
            profile.words[word] = (profile.words[word] || 0) + 1;
          }
        }
      }
    }
  }

  return profile;
}

/**
 * Get the top N weak spots sorted by frequency.
 * @param {{ sounds: Record<string, number>, words: Record<string, number> }} profile
 * @param {number} n - Number of top spots to return
 * @returns {Array<{ type: 'sound'|'word', name: string, frequency: number }>}
 */
export function getTopWeakSpots(profile, n = 3) {
  if (!profile) return [];

  const spots = [];

  // Combine sounds and words into a single sorted list
  for (const [name, frequency] of Object.entries(profile.sounds || {})) {
    spots.push({ type: 'sound', name, frequency });
  }
  for (const [name, frequency] of Object.entries(profile.words || {})) {
    spots.push({ type: 'word', name, frequency });
  }

  // Sort by frequency descending
  spots.sort((a, b) => b.frequency - a.frequency);

  return spots.slice(0, n);
}

/**
 * Check if the profile has any meaningful data.
 * @param {{ sounds: Record<string, number>, words: Record<string, number> }} profile
 * @returns {boolean}
 */
export function hasWeakSpotData(profile) {
  if (!profile) return false;
  return (
    Object.keys(profile.sounds || {}).length > 0 ||
    Object.keys(profile.words || {}).length > 0
  );
}

export default { mergeWeakSpots, getTopWeakSpots, hasWeakSpotData };
