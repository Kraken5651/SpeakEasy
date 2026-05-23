// Level definitions and XP thresholds
export const LEVELS = [
  { name: 'Novice', minXP: 0, icon: '🌱' },
  { name: 'Mumbler', minXP: 100, icon: '🗣️' },
  { name: 'Orator', minXP: 500, icon: '🎙️' },
  { name: 'Silver Tongue', minXP: 1500, icon: '🪙' },
  { name: 'Wordsmith', minXP: 3000, icon: '✒️' },
  { name: 'Grand Linguist', minXP: 6000, icon: '👑' },
];

export function getLevelFromXP(xp) {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.minXP) {
      current = level;
    } else {
      break;
    }
  }
  return current;
}

export function getNextLevel(xp) {
  for (const level of LEVELS) {
    if (xp < level.minXP) {
      return level;
    }
  }
  return null; // Max level reached
}

export function getLevelProgress(xp) {
  const current = getLevelFromXP(xp);
  const next = getNextLevel(xp);
  if (!next) return { current, next: null, progress: 100, currentXP: xp, neededXP: current.minXP };
  
  const xpInLevel = xp - current.minXP;
  const xpForLevel = next.minXP - current.minXP;
  const progress = Math.round((xpInLevel / xpForLevel) * 100);
  
  return {
    current,
    next,
    progress,
    currentXP: xp,
    neededXP: next.minXP,
  };
}

// XP rewards for different activities
export const XP_REWARDS = {
  TONGUE_TWISTER: 10,
  DAILY_CHALLENGE: 25,
  WORD_USED_CORRECTLY: 15,
  PRONUNCIATION_NAILED: 20,
  HARD_ATTEMPT: 5,
  SESSION_COMPLETE: 10,
  LANGUAGE_PRACTICE: 15,
};
