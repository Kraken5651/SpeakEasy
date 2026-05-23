// Badge definitions and unlock condition checkers
export const BADGES = {
  silver_tongue: {
    id: 'silver_tongue',
    name: 'Silver Tongue',
    icon: '🏆',
    description: '5 tongue twisters completed',
    check: (stats) => stats.completedTwisters >= 5,
  },
  vocab_vampire: {
    id: 'vocab_vampire',
    name: 'Vocab Vampire',
    icon: '📚',
    description: '20 words learned',
    check: (stats) => stats.wordsLearned >= 20,
  },
  the_unbothered: {
    id: 'the_unbothered',
    name: 'The Unbothered',
    icon: '😎',
    description: 'Completed a challenge after failing twice',
    check: (stats) => stats.completedAfterFailing >= 1,
  },
  polyglot_baby: {
    id: 'polyglot_baby',
    name: 'Polyglot Baby Steps',
    icon: '🌍',
    description: 'First foreign phrase pronounced correctly',
    check: (stats) => stats.foreignPhrasesAttempted >= 1,
  },
  consistency_ruler: {
    id: 'consistency_ruler',
    name: 'Consistency King',
    icon: '👑',
    description: '7-day streak',
    check: (stats) => stats.streak >= 7,
  },
  first_blood: {
    id: 'first_blood',
    name: 'First Blood',
    icon: '🩸',
    description: 'Completed your first session',
    check: (stats) => stats.sessionsCompleted >= 1,
  },
  word_warrior: {
    id: 'word_warrior',
    name: 'Word Warrior',
    icon: '⚔️',
    description: '10 words used correctly in sentences',
    check: (stats) => stats.wordsUsedCorrectly >= 10,
  },
  streak_starter: {
    id: 'streak_starter',
    name: 'Streak Starter',
    icon: '🔥',
    description: '3-day streak',
    check: (stats) => stats.streak >= 3,
  },
  two_week_titan: {
    id: 'two_week_titan',
    name: 'Two-Week Titan',
    icon: '💪',
    description: '14-day streak',
    check: (stats) => stats.streak >= 14,
  },
  monthly_master: {
    id: 'monthly_master',
    name: 'Monthly Master',
    icon: '🌟',
    description: '30-day streak — Legendary!',
    check: (stats) => stats.streak >= 30,
  },
};

export function checkBadgeUnlocks(stats, currentBadges) {
  const newBadges = [];
  
  for (const [id, badge] of Object.entries(BADGES)) {
    if (!currentBadges.includes(id) && badge.check(stats)) {
      newBadges.push(id);
    }
  }
  
  return newBadges;
}

export function getBadgeInfo(badgeId) {
  return BADGES[badgeId] || null;
}

export function getAllBadges() {
  return Object.values(BADGES);
}
