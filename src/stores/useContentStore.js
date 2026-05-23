import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getToday, getDailySeed, seededRandom } from '../utils/dates';
import { TONGUE_TWISTERS } from '../data/tongueTwisters';
import { VOCABULARY } from '../data/vocabulary';
import { CHALLENGES } from '../data/challenges';

const useContentStore = create(
  persist(
    (set, get) => ({
      todaysWord: null,
      todaysTwister: null,
      todaysChallenge: null,
      lastContentDate: null,
      selectedDifficulty: 'beginner', // beginner | intermediate | advanced | nightmare
      selectedChallengeType: 'mirror',

      // Load or generate today's content
      loadDailyContent: () => {
        const today = getToday();
        const { lastContentDate } = get();

        if (lastContentDate === today && get().todaysWord) {
          return; // Already loaded today's content
        }

        const seed = getDailySeed();
        const rng = seededRandom(seed);

        // Pick word of the day
        const wordIndex = Math.floor(rng() * VOCABULARY.length);
        const todaysWord = VOCABULARY[wordIndex];

        // Pick tongue twister (default beginner)
        const beginnerTwisters = TONGUE_TWISTERS.filter((t) => t.difficulty === 'beginner');
        const twisterIndex = Math.floor(rng() * beginnerTwisters.length);
        const todaysTwister = beginnerTwisters[twisterIndex];

        // Pick challenge
        const challengeIndex = Math.floor(rng() * CHALLENGES.length);
        const todaysChallenge = CHALLENGES[challengeIndex];

        set({
          todaysWord,
          todaysTwister,
          todaysChallenge,
          lastContentDate: today,
        });
      },

      // Change difficulty and pick appropriate twister
      setDifficulty: (difficulty) => {
        const twisters = TONGUE_TWISTERS.filter((t) => t.difficulty === difficulty);
        const seed = getDailySeed();
        const rng = seededRandom(seed + difficulty.length);
        const index = Math.floor(rng() * twisters.length);

        set({
          selectedDifficulty: difficulty,
          todaysTwister: twisters[index] || twisters[0],
        });
      },

      setSelectedChallengeType: (type) => {
        const challenge = CHALLENGES.find((c) => c.type === type) || CHALLENGES[0];
        set({
          selectedChallengeType: type,
          todaysChallenge: challenge,
        });
      },

      // Get all twisters for a difficulty
      getTwistersByDifficulty: (difficulty) => {
        return TONGUE_TWISTERS.filter((t) => t.difficulty === difficulty);
      },
    }),
    {
      name: 'speakeasy-content',
    }
  )
);

export default useContentStore;
