// ttsHelper.js - Centralized TTS logic for voice selection and sanitization

/**
 * Sanitizes text before sending it to speech synthesis.
 * Removes emojis, IPA phonetic notation, markdown, excessive punctuation, etc.
 */
export function sanitizeForSpeech(text) {
  if (!text) return '';

  return text
    // Remove phonetic spellings enclosed in slashes or brackets
    .replace(/\/[^/\s]+\//g, '')
    .replace(/\[[^\]]+\]/g, '')
    // Remove parenthetical asides
    .replace(/\([^)]+\)/g, '')
    // Remove markdown formatting (bold, italic, headers, backticks, strikethrough)
    .replace(/\*+/g, '')
    .replace(/#+/g, '')
    .replace(/[`_~]/g, '')
    // Remove emojis and special Unicode symbols
    .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '')
    // Replace em-dash with a comma pause
    .replace(/—/g, ', ')
    // Replace ellipses with a comma pause
    .replace(/\.\.\./g, ', ')
    // Convert ALL CAPS words to Title Case before speaking
    .replace(/\b([A-Z]{2,})\b/g, (match) => {
      return match.charAt(0) + match.slice(1).toLowerCase();
    })
    // Clean up extra spaces and dangling punctuation
    .replace(/\s+/g, ' ')
    .replace(/\s+\./g, '.')
    .replace(/\s+,/g, ',')
    .replace(/\s+\?/g, '?')
    .replace(/\s+\!/g, '!')
    .trim();
}

/**
 * Helper to select the best available voice based on a priority list.
 */
export function getBestVoice(voices) {
  if (!voices || voices.length === 0) return null;

  // Priority 1 — Google natural voices
  let selected = voices.find(v => v.name.startsWith('Google'));
  if (selected) return selected;

  // Priority 2 — Microsoft natural voices
  selected = voices.find(v => v.name.includes('Online (Natural)'));
  if (selected) return selected;

  // Priority 3 — Apple voices (Samantha, Karen)
  selected = voices.find(v => v.name === 'Samantha' || v.name === 'Karen');
  if (selected) return selected;

  // Priority 4 — Any female voice as fallback
  selected = voices.find(v => {
    const nameLower = v.name.toLowerCase();
    const uriLower = v.voiceURI ? v.voiceURI.toLowerCase() : '';
    return nameLower.includes('female') || uriLower.includes('female');
  });
  if (selected) return selected;

  // Priority 5 — Default fallback (first english voice)
  return voices.find(v => v.lang.startsWith('en')) || voices[0];
}

/**
 * Speaks the provided text using the browser's SpeechSynthesis API.
 * Ensures the voices are loaded and applies preferred rate/pitch.
 */
export function speakText(text) {
  if (!window.speechSynthesis) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const cleanText = sanitizeForSpeech(text);
  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'en-US';
  utterance.rate = 0.92; // slightly slower = clearer = more coach-like
  utterance.pitch = 1.05; // slightly warmer than robotic default
  utterance.volume = 1.0;

  const voices = window.speechSynthesis.getVoices();
  
  if (voices.length > 0) {
    const bestVoice = getBestVoice(voices);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }
    window.speechSynthesis.speak(utterance);
  } else {
    // If voices aren't loaded yet, wait for the event and try again
    const onVoicesChanged = () => {
      const updatedVoices = window.speechSynthesis.getVoices();
      const bestVoice = getBestVoice(updatedVoices);
      if (bestVoice) {
        utterance.voice = bestVoice;
      }
      window.speechSynthesis.speak(utterance);
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
    };
    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
  }
}
