// End-of-session feedback analyzer
// Sends the full session transcript to Gemini for structured analysis

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const ANALYSIS_PROMPT = `You are LINGO, a brutally honest speaking coach. Analyze this speaking session transcript.

Return ONLY valid JSON (no markdown, no code blocks, no extra text) with exactly these keys:
{
  "strongPoints": ["array of 2-3 specific things the user did well"],
  "weakPoints": ["array of 2-3 specific things the user needs to improve"],
  "specificSounds": ["array of phoneme sounds they struggled with, e.g. 'th', 'r', 'schwa'"],
  "recommendedExercises": ["array of 3 specific practice exercises for next time"],
  "overallGrade": "single letter A through F"
}

Be sarcastic but specific in your observations. Reference actual words or phrases from the transcript. If the transcript is very short, still provide meaningful feedback based on what you see.`;

/**
 * Analyze a session transcript using Gemini.
 * @param {Array<{role: string, content: string}>} messageLog
 * @param {string} fillerSummary - Optional filler word summary to include
 * @returns {Promise<{strongPoints: string[], weakPoints: string[], specificSounds: string[], recommendedExercises: string[], overallGrade: string}>}
 */
export async function analyzeSession(messageLog, fillerSummary = '') {
  if (!messageLog || messageLog.length < 2) {
    return getDefaultAnalysis();
  }

  try {
    // Build the transcript text
    const transcriptText = messageLog
      .map((m) => `${m.role === 'lingo' ? 'LINGO' : 'USER'}: ${m.content}`)
      .join('\n\n');

    let analysisContent = `SESSION TRANSCRIPT:\n${transcriptText}`;
    
    if (fillerSummary) {
      analysisContent += `\n\nFILLER WORD DATA:\n${fillerSummary}`;
    }

    const messages = [{ role: 'user', content: analysisContent }];

    const response = await fetch(`${API_URL}/api/chat-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, systemPrompt: ANALYSIS_PROMPT }),
    });

    if (!response.ok) {
      throw new Error(`Analysis API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.text || '';

    // Parse the JSON response — handle cases where Gemini wraps it in code blocks
    const cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    // Validate and normalize the response
    return {
      strongPoints: Array.isArray(parsed.strongPoints) ? parsed.strongPoints : [],
      weakPoints: Array.isArray(parsed.weakPoints) ? parsed.weakPoints : [],
      specificSounds: Array.isArray(parsed.specificSounds) ? parsed.specificSounds : [],
      recommendedExercises: Array.isArray(parsed.recommendedExercises) ? parsed.recommendedExercises : [],
      overallGrade: typeof parsed.overallGrade === 'string' ? parsed.overallGrade.charAt(0).toUpperCase() : 'C',
    };
  } catch (error) {
    console.warn('Session analysis failed:', error);
    return getDefaultAnalysis();
  }
}

function getDefaultAnalysis() {
  return {
    strongPoints: ['Showed up and practiced — that counts for something'],
    weakPoints: ['Session was too short to get a proper read on your skills'],
    specificSounds: [],
    recommendedExercises: ['Try a longer practice session', 'Attempt a tongue twister', 'Use today\'s vocabulary word in 3 different sentences'],
    overallGrade: 'C',
  };
}

export default { analyzeSession };
