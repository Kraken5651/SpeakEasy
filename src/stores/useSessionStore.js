import { create } from 'zustand';

const useSessionStore = create((set, get) => ({
  isActive: false,
  startedAt: null,
  chatHistory: [],
  currentActivity: null, // 'twister' | 'vocab' | 'challenge' | 'language' | 'free'
  sessionXP: 0,
  completedActivities: [],
  isStreaming: false,

  // Filler word tracking
  fillerStats: { counts: {}, total: 0, rate: 0 },

  // Full message log for end-of-session analysis
  messageLog: [],

  // Pronunciation scores (Phase 4)
  pronunciationScores: [],

  // Start a new session
  startSession: (activity = 'free') =>
    set({
      isActive: true,
      startedAt: new Date().toISOString(),
      currentActivity: activity,
      chatHistory: [],
      sessionXP: 0,
      completedActivities: [],
      fillerStats: { counts: {}, total: 0, rate: 0 },
      messageLog: [],
      pronunciationScores: [],
    }),

  // End the session — returns stats for the report
  endSession: () => {
    const state = get();
    return {
      duration: state.startedAt
        ? Math.round((Date.now() - new Date(state.startedAt).getTime()) / 60000)
        : 0,
      xpEarned: state.sessionXP,
      activitiesCompleted: state.completedActivities.length,
      chatMessages: state.chatHistory.length,
      fillerStats: state.fillerStats,
      messageLog: state.messageLog,
      pronunciationScores: state.pronunciationScores,
    };
  },

  resetSession: () =>
    set({
      isActive: false,
      startedAt: null,
      chatHistory: [],
      currentActivity: null,
      sessionXP: 0,
      completedActivities: [],
      isStreaming: false,
      fillerStats: { counts: {}, total: 0, rate: 0 },
      messageLog: [],
      pronunciationScores: [],
    }),

  // Add a message to chat
  addMessage: (role, content) =>
    set((s) => ({
      chatHistory: [
        ...s.chatHistory,
        { role, content, timestamp: new Date().toISOString() },
      ],
    })),

  // Update the last LINGO message (for streaming)
  updateLastLingoMessage: (content) =>
    set((s) => {
      const history = [...s.chatHistory];
      const lastIdx = history.findLastIndex((m) => m.role === 'lingo');
      if (lastIdx !== -1) {
        history[lastIdx] = { ...history[lastIdx], content };
      }
      return { chatHistory: history };
    }),

  setStreaming: (val) => set({ isStreaming: val }),

  // Change activity mid-session
  setActivity: (activity) => set({ currentActivity: activity }),

  // Mark an activity complete
  completeActivity: (activityType) =>
    set((s) => ({
      completedActivities: [...s.completedActivities, activityType],
    })),

  // Track session XP
  addSessionXP: (amount) =>
    set((s) => ({ sessionXP: s.sessionXP + amount })),

  // Filler stats
  updateFillerStats: (stats) => set({ fillerStats: stats }),

  // Message log for feedback analysis
  addToMessageLog: (role, content) =>
    set((s) => ({
      messageLog: [...s.messageLog, { role, content, timestamp: new Date().toISOString() }],
    })),

  // Pronunciation scores
  addPronunciationScore: (scoreData) =>
    set((s) => ({
      pronunciationScores: [...s.pronunciationScores, scoreData],
    })),
}));

export default useSessionStore;
