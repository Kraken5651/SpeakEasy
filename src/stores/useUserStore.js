import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUserStore = create(
  persist(
    (set, get) => ({
      // Profile
      isOnboarded: false,
      name: '',
      nativeLanguage: '',
      targetLanguage: null,
      goal: '', // 'public_speaking' | 'interview' | 'language' | 'general' | 'all'
      sarcasmLevel: 'roast', // 'mild' | 'roast' | 'gordon_ramsay'
      sessionDuration: 15, // minutes
      onboardedAt: null,

      // Actions
      completeOnboarding: (data) =>
        set({
          isOnboarded: true,
          onboardedAt: new Date().toISOString(),
          ...data,
        }),

      setSarcasmLevel: (level) => set({ sarcasmLevel: level }),
      setTargetLanguage: (lang) => set({ targetLanguage: lang }),
      setSessionDuration: (mins) => set({ sessionDuration: mins }),
      setName: (name) => set({ name }),
      
      updateProfile: (data) => set(data),

      resetProfile: () =>
        set({
          isOnboarded: false,
          name: '',
          nativeLanguage: '',
          targetLanguage: null,
          goal: '',
          sarcasmLevel: 'roast',
          sessionDuration: 15,
          onboardedAt: null,
        }),
    }),
    {
      name: 'speakeasy-user',
    }
  )
);

export default useUserStore;
