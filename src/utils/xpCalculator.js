import { APP_CONFIG } from '../constants/configuration';

/**
 * Calculates player level and progress within current level from total XP.
 */
export function getLevelInfo(totalXp = 0) {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let threshold = APP_CONFIG.xpPerLevelBase;
  let remaining = safeXp;

  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(APP_CONFIG.xpPerLevelBase * Math.pow(APP_CONFIG.xpLevelMultiplier, level - 1));
  }

  return {
    level,
    totalXp: safeXp,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
    progress: threshold > 0 ? Math.min(1, remaining / threshold) : 0,
  };
}

/**
 * Returns today's local date string YYYY-MM-DD.
 */
export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a time-of-day greeting for the Home screen.
 */
export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Computes the exact XP a user will earn right now for a mission,
 * matching awardActivityCompletion (full XP first time today, +15 XP up to 5x, +5 XP after).
 */
export function getMissionDisplayXp({
  missionKeys = [],
  baseXp,
  practiceBonusXp = 15,
  miniPracticeXp = 5,
  progress,
}) {
  const todayKey = getLocalDateKey();
  const completedKeys = progress?.completedMissionKeys || [];
  const keys = Array.isArray(missionKeys) ? missionKeys : [missionKeys];
  const doneToday = keys.some((k) => completedKeys.includes(`${k}:${todayKey}`));

  if (!doneToday) {
    return {
      xp: baseXp,
      isPractice: false,
      label: `+${baseXp} XP`,
      shortLabel: `+${baseXp} XP`,
    };
  }

  const practiceCount =
    progress?.practiceDateKey === todayKey ? progress?.dailyPracticeCount || 0 : 0;
  const xp = practiceCount < 5 ? practiceBonusXp : miniPracticeXp;
  return {
    xp,
    isPractice: true,
    label: `+${xp} XP • Practice`,
    shortLabel: `+${xp} XP`,
  };
}
