import { create } from 'zustand';
import { ACHIEVEMENTS_CATALOG, SAMPLE_LEADERBOARD } from '../constants/learningData';
import {
  clearAllAppStorage,
  getStoredItem,
  setStoredItem,
  STORAGE_KEYS,
} from '../services/storage/localStorage';
import { isSupabaseConfigured, supabase } from '../services/supabase/client';
import { calculateNextReview } from '../utils/spacedRepetition';
import { getLevelInfo, getLocalDateKey } from '../utils/xpCalculator';

const DEFAULT_PROFILE = {
  id: 'local-user',
  name: 'Alex',
  email: '',
  ageRange: '',
  interests: ['Vocabulary & Language', 'Science & Nature'],
  dailyTime: '10 mins',
  difficulty: 'Balanced',
  goals: '',
  hasCompletedOnboarding: false,
};

const DEFAULT_PROGRESS = {
  totalXp: 0,
  streak: 1,
  lastActiveDate: null,
  weeklyXp: [20, 35, 0, 45, 30, 0, 0], // Mon..Sun snapshot
  attributes: {
    knowledge: 15,
    strength: 10,
    focus: 12,
    discipline: 10,
    wellness: 12,
  },
  completedMissionKeys: [], // prevents duplicate XP rewards for same activity/day
  todayActivitiesCount: 0,
  todayDateKey: getLocalDateKey(),
  savedWordIds: [],
  savedLessonIds: [],
  unfinishedActivity: null, // { type, id, title, stepIndex }
  memoryStats: [],
  revisionCards: {}, // { [wordId]: { easeFactor, intervalDays, repetitions, nextReviewAt } }
  unlockedAchievementIds: [],
  xpTransactions: [],
};

const DEFAULT_SETTINGS = {
  notificationsEnabled: true,
  soundEnabled: true,
  reducedMotion: false,
  privateProfile: false,
};

const DEFAULT_SOCIAL = {
  friends: SAMPLE_LEADERBOARD.filter((u) => u.isFriend),
  sentRequests: [],
  weeklyChallengeJoined: true,
  weeklyChallengeProgress: 2,
};

export const useAppStore = create((set, get) => ({
  isHydrated: false,
  isAuthenticated: false,
  authUser: null,
  profile: DEFAULT_PROFILE,
  progress: DEFAULT_PROGRESS,
  settings: DEFAULT_SETTINGS,
  social: DEFAULT_SOCIAL,
  pendingReward: null, // { xpEarned, leveledUp, newLevel, unlockedAchievements, title, subtitle }

  hydrate: async () => {
    try {
      const [authUser, profile, progress, settings, social] = await Promise.all([
        getStoredItem(STORAGE_KEYS.AUTH_USER, null),
        getStoredItem(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
        getStoredItem(STORAGE_KEYS.LEARNING_PROGRESS, DEFAULT_PROGRESS),
        getStoredItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
        getStoredItem(STORAGE_KEYS.SOCIAL_DATA, DEFAULT_SOCIAL),
      ]);

      const todayKey = getLocalDateKey();
      let normalizedProgress = { ...DEFAULT_PROGRESS, ...progress };
      if (normalizedProgress.todayDateKey !== todayKey) {
        normalizedProgress.todayDateKey = todayKey;
        normalizedProgress.todayActivitiesCount = 0;
      }

      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          set({
            authUser: {
              id: data.session.user.id,
              email: data.session.user.email,
            },
            isAuthenticated: true,
          });
        }
      }

      set((state) => ({
        isHydrated: true,
        authUser: state.authUser || authUser,
        isAuthenticated: state.isAuthenticated || Boolean(authUser),
        profile: { ...DEFAULT_PROFILE, ...profile },
        progress: normalizedProgress,
        settings: { ...DEFAULT_SETTINGS, ...settings },
        social: { ...DEFAULT_SOCIAL, ...social },
      }));
    } catch (err) {
      console.warn('[useAppStore] Hydrate error:', err?.message);
      set({ isHydrated: true });
    }
  },

  signIn: async ({ email, name }) => {
    const userObj = {
      id: `user-${Date.now()}`,
      email: email || 'learner@onepercentbetter.app',
    };
    const nextProfile = {
      ...get().profile,
      id: userObj.id,
      email: userObj.email,
      name: name || get().profile.name || 'Learner',
    };
    await setStoredItem(STORAGE_KEYS.AUTH_USER, userObj);
    await setStoredItem(STORAGE_KEYS.PROFILE, nextProfile);
    set({ authUser: userObj, isAuthenticated: true, profile: nextProfile });
    return { ok: true };
  },

  signOut: async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    await setStoredItem(STORAGE_KEYS.AUTH_USER, null);
    set({ authUser: null, isAuthenticated: false });
  },

  deleteAccount: async () => {
    await clearAllAppStorage();
    set({
      authUser: null,
      isAuthenticated: false,
      profile: DEFAULT_PROFILE,
      progress: DEFAULT_PROGRESS,
      settings: DEFAULT_SETTINGS,
      social: DEFAULT_SOCIAL,
    });
  },

  updateProfile: async (updates) => {
    const nextProfile = { ...get().profile, ...updates };
    await setStoredItem(STORAGE_KEYS.PROFILE, nextProfile);
    set({ profile: nextProfile });
  },

  completeOnboarding: async (onboardingData) => {
    const nextProfile = {
      ...get().profile,
      ...onboardingData,
      hasCompletedOnboarding: true,
    };
    await setStoredItem(STORAGE_KEYS.PROFILE, nextProfile);
    set({ profile: nextProfile });
  },

  updateSettings: async (updates) => {
    const nextSettings = { ...get().settings, ...updates };
    await setStoredItem(STORAGE_KEYS.SETTINGS, nextSettings);
    set({ settings: nextSettings });
  },

  setUnfinishedActivity: async (activity) => {
    const nextProgress = { ...get().progress, unfinishedActivity: activity };
    await setStoredItem(STORAGE_KEYS.LEARNING_PROGRESS, nextProgress);
    set({ progress: nextProgress });
  },

  toggleSaveWord: async (wordId) => {
    const prev = get().progress;
    const exists = prev.savedWordIds.includes(wordId);
    const savedWordIds = exists
      ? prev.savedWordIds.filter((id) => id !== wordId)
      : [...prev.savedWordIds, wordId];
    const nextProgress = { ...prev, savedWordIds };
    await setStoredItem(STORAGE_KEYS.LEARNING_PROGRESS, nextProgress);
    set({ progress: nextProgress });
  },

  toggleSaveLesson: async (lessonId) => {
    const prev = get().progress;
    const exists = prev.savedLessonIds.includes(lessonId);
    const savedLessonIds = exists
      ? prev.savedLessonIds.filter((id) => id !== lessonId)
      : [...prev.savedLessonIds, lessonId];
    const nextProgress = { ...prev, savedLessonIds };
    await setStoredItem(STORAGE_KEYS.LEARNING_PROGRESS, nextProgress);
    set({ progress: nextProgress });
  },

  recordRevisionReview: async (wordId, quality) => {
    const prev = get().progress;
    const currentCard = prev.revisionCards[wordId] || {};
    const updatedCard = calculateNextReview(currentCard, quality);
    const nextProgress = {
      ...prev,
      revisionCards: {
        ...prev.revisionCards,
        [wordId]: updatedCard,
      },
    };
    await setStoredItem(STORAGE_KEYS.LEARNING_PROGRESS, nextProgress);
    set({ progress: nextProgress });
  },

  /**
   * Awards XP safely with duplicate-mission protection, streak updates,
   * attribute boosts, and automatic achievement unlocking.
   */
  awardActivityCompletion: async ({
    missionKey,
    xpAmount,
    attribute = 'knowledge',
    attributeBoost = 8,
    title = 'Mission Complete!',
    subtitle = 'Buddy is proud of your 1% growth today!',
    achievementHint = null,
  }) => {
    const prev = get().progress;
    const todayKey = getLocalDateKey();
    const dedupeKey = `${missionKey}:${todayKey}`;

    // Prevent duplicate full XP reward on the same day for the same mission
    const alreadyCompletedToday = prev.completedMissionKeys.includes(dedupeKey);
    const earnedXp = alreadyCompletedToday ? 0 : xpAmount;

    const oldLevel = getLevelInfo(prev.totalXp).level;
    let newTotalXp = prev.totalXp + earnedXp;

    // Streak calculation (gentle: never punishes with negative XP)
    let nextStreak = prev.streak;
    if (prev.lastActiveDate !== todayKey) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = getLocalDateKey(yesterday);
      nextStreak = prev.lastActiveDate === yesterdayKey ? prev.streak + 1 : 1;
    }

    // Update weekly XP chart (today is index 6 for visual recency or day-of-week)
    const dayIndex = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
    const nextWeeklyXp = [...prev.weeklyXp];
    nextWeeklyXp[dayIndex] = (nextWeeklyXp[dayIndex] || 0) + earnedXp;

    const nextAttributes = {
      ...prev.attributes,
      [attribute]: Math.min(100, (prev.attributes[attribute] || 10) + (alreadyCompletedToday ? 1 : attributeBoost)),
    };

    const nextCompletedKeys = alreadyCompletedToday
      ? prev.completedMissionKeys
      : [...prev.completedMissionKeys, dedupeKey];

    const nextTodayCount = alreadyCompletedToday
      ? prev.todayActivitiesCount
      : prev.todayActivitiesCount + 1;

    // Check achievement unlocks
    const unlockedNow = [];
    const checkUnlock = (achId) => {
      if (!prev.unlockedAchievementIds.includes(achId) && !unlockedNow.some((a) => a.id === achId)) {
        const found = ACHIEVEMENTS_CATALOG.find((a) => a.id === achId);
        if (found) {
          unlockedNow.push(found);
          newTotalXp += found.xpBonus;
        }
      }
    };

    if (!alreadyCompletedToday) checkUnlock('ach-first-step');
    if (achievementHint) checkUnlock(achievementHint);
    if (nextStreak >= 3) checkUnlock('ach-streak-3');

    const newLevelInfo = getLevelInfo(newTotalXp);
    if (newLevelInfo.level >= 3) checkUnlock('ach-level-3');

    const finalLevelInfo = getLevelInfo(newTotalXp);
    const leveledUp = finalLevelInfo.level > oldLevel;

    const nextProgress = {
      ...prev,
      totalXp: newTotalXp,
      streak: nextStreak,
      lastActiveDate: todayKey,
      weeklyXp: nextWeeklyXp,
      attributes: nextAttributes,
      completedMissionKeys: nextCompletedKeys,
      todayDateKey: todayKey,
      todayActivitiesCount: nextTodayCount,
      unfinishedActivity: null,
      unlockedAchievementIds: [
        ...prev.unlockedAchievementIds,
        ...unlockedNow.map((a) => a.id),
      ],
      xpTransactions: [
        {
          id: `tx-${Date.now()}`,
          missionKey,
          amount: earnedXp,
          createdAt: new Date().toISOString(),
        },
        ...prev.xpTransactions.slice(0, 29),
      ],
    };

    await setStoredItem(STORAGE_KEYS.LEARNING_PROGRESS, nextProgress);

    set({
      progress: nextProgress,
      pendingReward: {
        xpEarned: earnedXp,
        leveledUp,
        newLevel: finalLevelInfo.level,
        unlockedAchievements: unlockedNow,
        title: alreadyCompletedToday ? 'Great Practice!' : title,
        subtitle: alreadyCompletedToday
          ? 'You already earned today’s XP for this mission — extra practice still sharpens your mind!'
          : subtitle,
      },
    });
  },

  clearPendingReward: () => set({ pendingReward: null }),

  addFriend: async (person) => {
    const prev = get().social;
    if (prev.friends.some((f) => f.id === person.id)) return;
    const nextSocial = {
      ...prev,
      friends: [...prev.friends, { ...person, isFriend: true }],
      sentRequests: [...prev.sentRequests, person.id],
    };
    await setStoredItem(STORAGE_KEYS.SOCIAL_DATA, nextSocial);
    set({ social: nextSocial });
  },
}));

export default useAppStore;
