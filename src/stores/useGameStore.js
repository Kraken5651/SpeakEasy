import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getToday, isToday, isYesterday } from '../utils/dates';
import { getLevelFromXP, getNextLevel } from '../utils/levels';
import { checkBadgeUnlocks, getBadgeInfo } from '../utils/badges';

const useGameStore = create(
  persist(
    (set, get) => ({
      // Core stats
      xp: 0,
      streak: 0,
      lastActiveDate: null,
      badges: [],
      
      // Counters for badge checks
      completedTwisters: 0,
      wordsLearned: 0,
      wordsUsedCorrectly: 0,
      sessionsCompleted: 0,
      lastAuditedSession: 0,
      foreignPhrasesAttempted: 0,
      completedAfterFailing: 0,
      challengesCompleted: 0,

      // Weak spot memory across sessions
      weakSpotProfile: { sounds: {}, words: {}, lastUpdated: null },

      // Skill progress (0-100)
      skills: {
        pronunciation: 0,
        vocabulary: 0,
        pace: 0,
        confidence: 0,
      },

      // History
      history: {
        twisters: [],
        words: [],
        challenges: [],
        sessions: [],
      },

      // Toast queue (for UI notifications — not persisted in the override)
      toasts: [],

      // ---- Actions ----

      // Update streak based on date logic
      checkAndUpdateStreak: () => {
        const { lastActiveDate, streak } = get();
        const today = getToday();

        if (isToday(lastActiveDate)) {
          // Already active today
          return;
        }

        if (isYesterday(lastActiveDate)) {
          // Continue streak
          set({ streak: streak + 1, lastActiveDate: today });
        } else if (lastActiveDate === null) {
          // First time
          set({ streak: 1, lastActiveDate: today });
        } else {
          // Streak broken
          const toasts = [...get().toasts];
          toasts.push({
            id: Date.now(),
            type: 'streak',
            title: `Streak Reset! 💔`,
            message: `You missed a day. LINGO is deeply, physically disappointed.`,
            duration: 6000,
          });
          set({ streak: 1, lastActiveDate: today, toasts });
        }
      },

      // Award XP and check for level ups and badges
      awardXP: (amount, reason) => {
        const state = get();
        const oldLevel = getLevelFromXP(state.xp);
        const newXP = state.xp + amount;
        const newLevel = getLevelFromXP(newXP);
        
        const toasts = [...state.toasts];

        // XP toast
        toasts.push({
          id: Date.now(),
          type: 'xp',
          title: `+${amount} XP`,
          message: reason,
          duration: 3000,
        });

        // Level up toast
        if (newLevel.name !== oldLevel.name) {
          toasts.push({
            id: Date.now() + 1,
            type: 'level',
            title: `Level Up! 🎉`,
            message: `You're now a ${newLevel.name}!`,
            duration: 5000,
          });
        }

        set({ xp: newXP, toasts });

        // Check badges after XP update
        setTimeout(() => get().checkBadges(), 100);
      },

      // Check and unlock badges
      checkBadges: () => {
        const state = get();
        const stats = {
          completedTwisters: state.completedTwisters,
          wordsLearned: state.wordsLearned,
          wordsUsedCorrectly: state.wordsUsedCorrectly,
          sessionsCompleted: state.sessionsCompleted,
          foreignPhrasesAttempted: state.foreignPhrasesAttempted,
          completedAfterFailing: state.completedAfterFailing,
          streak: state.streak,
        };

        const newBadges = checkBadgeUnlocks(stats, state.badges);
        
        if (newBadges.length > 0) {
          const toasts = [...state.toasts];
          
          newBadges.forEach((badgeId, i) => {
            const badge = getBadgeInfo(badgeId);
            if (badge) {
              toasts.push({
                id: Date.now() + 10 + i,
                type: 'badge',
                title: `Badge Unlocked! ${badge.icon}`,
                message: badge.name,
                duration: 5000,
              });
            }
          });

          set({
            badges: [...state.badges, ...newBadges],
            toasts,
          });
        }
      },

      // Record a completed twister
      completeTwister: (twisterData) => {
        const state = get();
        set({
          completedTwisters: state.completedTwisters + 1,
          history: {
            ...state.history,
            twisters: [...state.history.twisters, {
              ...twisterData,
              date: getToday(),
            }].slice(-50),
          },
        });
      },

      // Record a learned word
      learnWord: (wordData) => {
        const state = get();
        set({
          wordsLearned: state.wordsLearned + 1,
          history: {
            ...state.history,
            words: [...state.history.words, {
              ...wordData,
              date: getToday(),
            }].slice(-100),
          },
        });
      },

      // Record word used correctly
      useWordCorrectly: () => {
        set((s) => ({ wordsUsedCorrectly: s.wordsUsedCorrectly + 1 }));
      },

      // Record a completed challenge
      completeChallenge: (challengeData) => {
        const state = get();
        set({
          challengesCompleted: state.challengesCompleted + 1,
          history: {
            ...state.history,
            challenges: [...state.history.challenges, {
              ...challengeData,
              date: getToday(),
            }].slice(-50),
          },
        });
      },

      // Record foreign phrase attempt
      attemptForeignPhrase: () => {
        set((s) => ({ foreignPhrasesAttempted: s.foreignPhrasesAttempted + 1 }));
      },

      // Record completing after failing
      recordCompletedAfterFailing: () => {
        set((s) => ({ completedAfterFailing: s.completedAfterFailing + 1 }));
      },

      // Complete a session
      completeSession: (sessionData) => {
        const state = get();
        set({
          sessionsCompleted: state.sessionsCompleted + 1,
          history: {
            ...state.history,
            sessions: [...state.history.sessions, {
              ...sessionData,
              date: getToday(),
            }].slice(-30),
          },
        });
      },

      // Complete progress audit
      completeAudit: () => {
        const state = get();
        set({ lastAuditedSession: state.sessionsCompleted });
      },

      // Update skill scores
      updateSkill: (skill, value) => {
        set((s) => ({
          skills: {
            ...s.skills,
            [skill]: Math.min(100, Math.max(0, value)),
          },
        }));
      },

      // Update weak spot profile (from session analysis)
      updateWeakSpots: (newProfile) =>
        set({ weakSpotProfile: newProfile }),

      // Dismiss a toast
      dismissToast: (toastId) => {
        set((s) => ({
          toasts: s.toasts.filter((t) => t.id !== toastId),
        }));
      },

      // Clear all toasts
      clearToasts: () => set({ toasts: [] }),

      // Full reset
      resetGame: () =>
        set({
          xp: 0,
          streak: 0,
          lastActiveDate: null,
          badges: [],
          completedTwisters: 0,
          wordsLearned: 0,
          wordsUsedCorrectly: 0,
          sessionsCompleted: 0,
          lastAuditedSession: 0,
          foreignPhrasesAttempted: 0,
          completedAfterFailing: 0,
          challengesCompleted: 0,
          weakSpotProfile: { sounds: {}, words: {}, lastUpdated: null },
          skills: { pronunciation: 0, vocabulary: 0, pace: 0, confidence: 0 },
          history: { twisters: [], words: [], challenges: [], sessions: [] },
          toasts: [],
        }),
    }),
    {
      name: 'speakeasy-game',
      partialize: (state) => {
        // Don't persist toasts
        const { toasts, ...rest } = state;
        return rest;
      },
    }
  )
);

export default useGameStore;
