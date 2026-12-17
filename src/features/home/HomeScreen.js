import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Bell,
  BookOpen,
  Brain,
  ChevronRight,
  Compass,
  Flame,
  HelpCircle,
  RotateCcw,
  Zap,
} from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import ProgressBar from '../../components/progress/ProgressBar';
import ProgressRing from '../../components/progress/ProgressRing';
import COLORS from '../../constants/colors';
import { APP_CONFIG } from '../../constants/configuration';
import {
  getTodayFeaturedDiscovery,
  getTodayQuizSet,
  getTodayVocabularyPack,
} from '../../constants/learningData';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';
import {
  getLevelInfo,
  getMissionDisplayXp,
  getTimeGreeting,
} from '../../utils/xpCalculator';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const RECOMMENDED_ACTIVITIES = [
  {
    key: 'WordOfDay',
    title: 'Word of the Day',
    subtitle: '5 vivid words + quick quiz',
    baseXp: 60,
    getMissionKeys: () => [`vocab-${getTodayVocabularyPack().id}`],
    bg: COLORS.softBlue,
    accent: COLORS.blueAccent,
    icon: BookOpen,
  },
  {
    key: 'DailyDiscoveries',
    title: 'Daily Discovery',
    subtitle: '2-min science & mindset reads',
    baseXp: 45,
    getMissionKeys: () => [`discovery-${getTodayFeaturedDiscovery().id}`],
    bg: COLORS.softPurple,
    accent: COLORS.purpleAccent,
    icon: Compass,
  },
  {
    key: 'BrainQuiz',
    title: 'Brain Quiz',
    subtitle: 'Interactive trivia & matching',
    baseXp: 55,
    getMissionKeys: () => [`quiz-${getTodayQuizSet().id}`],
    bg: COLORS.softYellow,
    accent: COLORS.yellowAccent,
    icon: HelpCircle,
  },
  {
    key: 'MemoryChallenge',
    title: 'Memory Challenge',
    subtitle: 'Card pairs & number sequences',
    baseXp: 50,
    getMissionKeys: () => ['memory-cards'],
    bg: COLORS.softPeach,
    accent: COLORS.peachAccent,
    icon: Brain,
  },
  {
    key: 'RevisionArena',
    title: 'Revision Arena',
    subtitle: 'Smart spaced-repetition review',
    baseXp: 35,
    getMissionKeys: () => ['revision-arena'],
    bg: COLORS.softGreen,
    accent: COLORS.darkGreen,
    icon: RotateCcw,
  },
];

export default function HomeScreen({ navigation }) {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const settings = useAppStore((s) => s.settings);

  const levelInfo = getLevelInfo(progress.totalXp);
  const dailyGoal = APP_CONFIG.dailyGoalActivities;
  const completedToday = progress.todayActivitiesCount || 0;
  const remainingToday = Math.max(0, dailyGoal - completedToday);
  const goalRatio = Math.min(1, completedToday / dailyGoal);

  const maxWeekly = Math.max(60, ...(progress.weeklyXp || [0]));
  const greeting = getTimeGreeting();

  const buddyMessage =
    completedToday >= dailyGoal
      ? 'You hit your daily goal! Keep shining or explore bonus missions!'
      : 'Ready to discover something interesting today?';

  const navigateToMission = (screenName) => {
    navigation.navigate(screenName);
  };

  return (
    <ScreenWrapper scrollable>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => navigation.navigate('ProfileTab')}
          style={styles.avatarRow}
        >
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {(profile.name || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.greetingText}>
              {greeting}, {profile.name || 'Friend'}!
            </Text>
            <Text style={styles.levelSub}>
              Level {levelInfo.level} • {levelInfo.totalXp} XP
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerBadges}>
          <View style={styles.streakPill}>
            <Flame size={16} color={COLORS.peachAccent} fill={COLORS.peachAccent} />
            <Text style={styles.streakText}>{progress.streak}</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('NotificationsModal')}
            style={styles.bellBtn}
            accessibilityLabel="Notifications"
          >
            <Bell size={20} color={COLORS.primaryText} />
          </Pressable>
        </View>
      </View>

      {/* Level XP Bar */}
      <View style={styles.xpBarWrap}>
        <View style={styles.xpBarLabels}>
          <Text style={styles.xpBarTitle}>Level {levelInfo.level} Progress</Text>
          <Text style={styles.xpBarCount}>
            {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
          </Text>
        </View>
        <ProgressBar progress={levelInfo.progress} height={8} />
      </View>

      {/* Buddy Welcome Section */}
      <View style={styles.buddySection}>
        <Buddy
          scene="home"
          expression="happy"
          animation="welcome"
          size="md"
          message={buddyMessage}
          reducedMotionOverride={settings.reducedMotion}
        />
      </View>

      {/* Today's Progress Ring Card */}
      <PastelCard backgroundColor={COLORS.softGreen} borderColor="#D5ECC8" style={styles.goalCard}>
        <View style={styles.goalRow}>
          <ProgressRing progress={goalRatio} size={84} strokeWidth={9}>
            <Text style={styles.ringPercent}>{Math.round(goalRatio * 100)}%</Text>
          </ProgressRing>
          <View style={styles.goalInfo}>
            <Text style={styles.goalTitle}>Today’s Progress</Text>
            <Text style={styles.goalSubtitle}>
              {completedToday} of {dailyGoal} daily missions completed
            </Text>
            <Text style={styles.goalRemaining}>
              {remainingToday === 0
                ? 'Daily goal achieved!'
                : `${remainingToday} more ${remainingToday === 1 ? 'activity' : 'activities'} to reach your goal`}
            </Text>
          </View>
        </View>
      </PastelCard>

      {/* Continue Learning (if unfinished) */}
      {progress.unfinishedActivity && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Continue Learning</Text>
          <PastelCard
            backgroundColor={COLORS.softYellow}
            borderColor="#F5E1A4"
            onPress={() => navigateToMission(progress.unfinishedActivity.screen)}
          >
            <View style={styles.continueRow}>
              <View style={styles.continueTextWrap}>
                <Text style={styles.continueLabel}>RESUME LESSON</Text>
                <Text style={styles.continueTitle}>{progress.unfinishedActivity.title}</Text>
              </View>
              <ChevronRight size={22} color={COLORS.yellowAccent} />
            </View>
          </PastelCard>
        </View>
      )}

      {/* Recommended Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recommended for You</Text>
        <View style={styles.activityList}>
          {RECOMMENDED_ACTIVITIES.map((item) => {
            const IconComponent = item.icon;
            const xpInfo = getMissionDisplayXp({
              missionKeys: item.getMissionKeys(),
              baseXp: item.baseXp,
              progress,
            });
            return (
              <PastelCard
                key={item.key}
                backgroundColor={item.bg}
                borderColor="transparent"
                onPress={() => navigateToMission(item.key)}
                style={styles.activityCard}
              >
                <View style={styles.activityRow}>
                  <View style={[styles.iconBox, { backgroundColor: COLORS.white }]}>
                    <IconComponent size={22} color={item.accent} />
                  </View>
                  <View style={styles.activityBody}>
                    <Text style={styles.activityTitle}>{item.title}</Text>
                    <Text style={styles.activitySub}>{item.subtitle}</Text>
                  </View>
                  <View style={styles.xpTag}>
                    <Zap size={12} color={COLORS.darkGreen} />
                    <Text style={styles.xpTagText}>{xpInfo.shortLabel}</Text>
                  </View>
                </View>
              </PastelCard>
            );
          })}
        </View>
      </View>

      {/* Weekly Progress Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Progress</Text>
        <PastelCard backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
          <View style={styles.chartRow}>
            {WEEK_DAYS.map((day, idx) => {
              const val = progress.weeklyXp?.[idx] || 0;
              const barHeight = Math.max(8, Math.round((val / maxWeekly) * 78));
              const isToday = idx === (new Date().getDay() + 6) % 7;
              return (
                <View key={idx} style={styles.barCol}>
                  <Text style={styles.barVal}>{val > 0 ? val : ''}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: barHeight,
                          backgroundColor: isToday ? COLORS.darkGreen : COLORS.primaryGreen,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barDay, isToday && styles.barDayToday]}>{day}</Text>
                </View>
              );
            })}
          </View>
        </PastelCard>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softGreen,
    borderWidth: 2,
    borderColor: COLORS.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    ...TYPOGRAPHY.h3,
    color: COLORS.darkGreen,
  },
  greetingText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  levelSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
  },
  headerBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softPeach,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  streakText: {
    ...TYPOGRAPHY.title,
    color: COLORS.peachAccent,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpBarWrap: {
    marginTop: SPACING.lg,
  },
  xpBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpBarTitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
  },
  xpBarCount: {
    ...TYPOGRAPHY.caption,
    color: COLORS.darkGreen,
    fontWeight: '700',
  },
  buddySection: {
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  goalCard: {
    marginTop: SPACING.sm,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  ringPercent: {
    ...TYPOGRAPHY.title,
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  goalSubtitle: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.darkGreen,
    marginTop: 2,
  },
  goalRemaining: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  section: {
    marginTop: SPACING.xxl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginBottom: SPACING.md,
  },
  continueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueTextWrap: {
    flex: 1,
  },
  continueLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.yellowAccent,
    letterSpacing: 0.8,
  },
  continueTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
    marginTop: 2,
  },
  activityList: {
    gap: SPACING.md,
  },
  activityCard: {
    paddingVertical: SPACING.md,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityBody: {
    flex: 1,
  },
  activityTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
  },
  activitySub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  xpTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    gap: 3,
  },
  xpTagText: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkGreen,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: SPACING.sm,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barVal: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    marginBottom: 4,
    height: 15,
  },
  barTrack: {
    width: 18,
    height: 80,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.border,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: RADIUS.full,
  },
  barDay: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 6,
  },
  barDayToday: {
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
});
