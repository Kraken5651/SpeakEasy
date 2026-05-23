// Filler word detection utility
// Scans speech transcripts for filler words and calculates usage rates

const FILLER_PATTERNS = [
  { key: 'um', regex: /\bum+\b/gi },
  { key: 'uh', regex: /\buh+\b/gi },
  { key: 'like', regex: /\blike\b/gi },
  { key: 'you know', regex: /\byou know\b/gi },
  { key: 'basically', regex: /\bbasically\b/gi },
  { key: 'literally', regex: /\bliterally\b/gi },
  { key: 'right', regex: /\bright\b/gi },
  { key: 'so', regex: /\bso\b/gi },
  { key: 'actually', regex: /\bactually\b/gi },
  { key: 'I mean', regex: /\bi mean\b/gi },
];

/**
 * Detect filler words in a transcript string.
 * @param {string} transcript - The speech transcript to analyze.
 * @returns {{ counts: Record<string, number>, total: number, rate: number }}
 */
export function detectFillers(transcript) {
  if (!transcript || typeof transcript !== 'string') {
    return { counts: {}, total: 0, rate: 0 };
  }

  const counts = {};
  let total = 0;

  for (const { key, regex } of FILLER_PATTERNS) {
    // Reset regex lastIndex for global patterns
    regex.lastIndex = 0;
    const matches = transcript.match(regex);
    const count = matches ? matches.length : 0;
    if (count > 0) {
      counts[key] = count;
      total += count;
    }
  }

  // Word count for rate calculation (approximate)
  const wordCount = transcript.trim().split(/\s+/).filter(Boolean).length;
  const rate = wordCount > 0 ? total / wordCount : 0;

  return { counts, total, rate };
}

/**
 * Merge new filler counts into an existing cumulative count object.
 * Used to accumulate counts across multiple mic segments in a session.
 * @param {Record<string, number>} existing
 * @param {Record<string, number>} incoming
 * @returns {Record<string, number>}
 */
export function mergeFillerCounts(existing, incoming) {
  const merged = { ...existing };
  for (const [key, count] of Object.entries(incoming)) {
    merged[key] = (merged[key] || 0) + count;
  }
  return merged;
}

/**
 * Format filler stats into a human-readable string for prompt injection.
 * @param {{ counts: Record<string, number>, total: number, rate: number }} stats
 * @returns {string}
 */
export function formatFillerSummary(stats) {
  if (!stats || stats.total === 0) return '';

  const sorted = Object.entries(stats.counts)
    .sort(([, a], [, b]) => b - a);

  const parts = sorted.map(([word, count]) => `'${word}' ${count} time${count > 1 ? 's' : ''}`);
  const ratePercent = (stats.rate * 100).toFixed(1);

  return `User filler word habits this session: ${parts.join(', ')}. Total fillers: ${stats.total}. Filler rate: ${ratePercent}% of all words spoken.`;
}

export default { detectFillers, mergeFillerCounts, formatFillerSummary };
