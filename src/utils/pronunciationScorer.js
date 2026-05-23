// Pronunciation scoring utility
// Compares expected text vs what the user actually said using word-level diff

/**
 * Score pronunciation accuracy by comparing expected vs heard text.
 * Uses word-level comparison (no external dependency needed for basic matching).
 * @param {string} expected - The target text (tongue twister, vocab word usage, etc.)
 * @param {string} heard - What the speech recognition transcribed
 * @returns {{ score: number, missedWords: string[], accuracy: number, matchedCount: number, totalExpected: number }}
 */
export function scorePronunciation(expected, heard) {
  if (!expected || !heard) {
    return { score: 0, missedWords: [], accuracy: 0, matchedCount: 0, totalExpected: 0 };
  }

  // Normalize both strings
  const normalize = (str) =>
    str
      .toLowerCase()
      .replace(/[^\w\s]/g, '') // remove punctuation
      .replace(/\s+/g, ' ')
      .trim();

  const expectedNorm = normalize(expected);
  const heardNorm = normalize(heard);

  const expectedWords = expectedNorm.split(' ').filter(Boolean);
  const heardWords = heardNorm.split(' ').filter(Boolean);

  if (expectedWords.length === 0) {
    return { score: 0, missedWords: [], accuracy: 0, matchedCount: 0, totalExpected: 0 };
  }

  // Use Longest Common Subsequence for flexible matching
  // This handles word reordering and partial matches better than strict position matching
  const lcsLength = longestCommonSubsequence(expectedWords, heardWords);

  const matchedCount = lcsLength;
  const totalExpected = expectedWords.length;
  const accuracy = matchedCount / totalExpected;
  const score = Math.round(accuracy * 100);

  // Find which expected words were missed
  const heardSet = new Set(heardWords);
  const missedWords = expectedWords.filter((w) => !heardSet.has(w));

  // Remove duplicates from missed words
  const uniqueMissed = [...new Set(missedWords)];

  return {
    score: Math.min(100, score),
    missedWords: uniqueMissed,
    accuracy,
    matchedCount,
    totalExpected,
  };
}

/**
 * Longest Common Subsequence length (word-level).
 * @param {string[]} a
 * @param {string[]} b
 * @returns {number}
 */
function longestCommonSubsequence(a, b) {
  const m = a.length;
  const n = b.length;
  
  // Use 1D DP for space efficiency
  const prev = new Array(n + 1).fill(0);
  const curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    // Copy curr to prev
    for (let j = 0; j <= n; j++) {
      prev[j] = curr[j];
      curr[j] = 0;
    }
  }

  return prev[n];
}

/**
 * Build a pronunciation context string for injecting into the AI prompt.
 * @param {string} expected
 * @param {string} heard
 * @param {{ score: number, missedWords: string[] }} scoreResult
 * @returns {string}
 */
export function buildPronunciationContext(expected, heard, scoreResult) {
  if (!scoreResult || scoreResult.score === undefined) return '';

  let context = `PRONUNCIATION COMPARISON:\n`;
  context += `Expected text: "${expected}"\n`;
  context += `User actually said: "${heard}"\n`;
  context += `Accuracy score: ${scoreResult.score}/100\n`;

  if (scoreResult.missedWords.length > 0) {
    context += `Missed/mispronounced words: ${scoreResult.missedWords.join(', ')}\n`;
  }

  context += `Identify which specific phonemes or sounds they got wrong. Be specific about mouth positioning, tongue placement, and articulation tips for each missed sound.`;

  return context;
}

export default { scorePronunciation, buildPronunciationContext };
