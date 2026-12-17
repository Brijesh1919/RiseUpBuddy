import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BookOpen, Brain, Compass, HelpCircle, RotateCcw, Sparkles } from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import {
  getTodayFeaturedDiscovery,
  getTodayQuizSet,
  getTodayVocabularyPack,
} from '../../constants/learningData';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';
import { getMissionDisplayXp } from '../../utils/xpCalculator';

const MISSIONS = [
  {
    screen: 'WordOfDay',
    title: 'Word of the Day',
    description: 'Master 5 English words with audio pronunciation & a quick quiz.',
    baseXp: 60,
    getMissionKeys: () => [`vocab-${getTodayVocabularyPack().id}`],
    bg: COLORS.softBlue,
    accent: COLORS.blueAccent,
    icon: BookOpen,
  },
  {
    screen: 'DailyDiscoveries',
    title: 'Daily Discoveries',
    description: '2-minute lessons in Science, Finance, Psychology, Tech & Nature.',
    baseXp: 45,
    getMissionKeys: () => [`discovery-${getTodayFeaturedDiscovery().id}`],
    bg: COLORS.softPurple,
    accent: COLORS.purpleAccent,
    icon: Compass,
  },
  {
    screen: 'BrainQuiz',
    title: 'Brain Quiz',
    description: 'Multiple choice, True/False, Fill-in-the-blank & Matching.',
    baseXp: 55,
    getMissionKeys: () => [`quiz-${getTodayQuizSet().id}`],
    bg: COLORS.softYellow,
    accent: COLORS.yellowAccent,
    icon: HelpCircle,
  },
  {
    screen: 'MemoryChallenge',
    title: 'Memory Challenge',
    description: 'Play Memory Card Pairs & Number Sequence recall games.',
    baseXp: 50,
    getMissionKeys: () => ['memory-cards'],
    bg: COLORS.softPeach,
    accent: COLORS.peachAccent,
    icon: Brain,
  },
  {
    screen: 'RevisionArena',
    title: 'Revision Arena',
    description: 'Spaced-repetition flashcards that adapt to your memory.',
    baseXp: 35,
    getMissionKeys: () => ['revision-arena'],
    bg: COLORS.softGreen,
    accent: COLORS.darkGreen,
    icon: RotateCcw,
  },
];

export default function LearningHubScreen({ navigation }) {
  const progress = useAppStore((s) => s.progress);
  const savedWordIds = progress.savedWordIds;
  const savedLessonIds = progress.savedLessonIds;

  return (
    <ScreenWrapper scrollable>
      <View style={styles.header}>
        <Text style={styles.title}>Knowledge Missions</Text>
        <Text style={styles.subtitle}>Pick an interactive mission to grow today</Text>
      </View>

      <View style={styles.buddyRow}>
        <Buddy
          expression="teaching"
          animation="idle"
          size="sm"
          message={`You have ${savedWordIds.length} saved words & ${savedLessonIds.length} saved lessons!`}
        />
      </View>

      <View style={styles.list}>
        {MISSIONS.map((m) => {
          const Icon = m.icon;
          const xpInfo = getMissionDisplayXp({
            missionKeys: m.getMissionKeys(),
            baseXp: m.baseXp,
            progress,
          });
          return (
            <PastelCard
              key={m.screen}
              backgroundColor={m.bg}
              borderColor="transparent"
              onPress={() => navigation.navigate(m.screen)}
            >
              <View style={styles.cardTop}>
                <View style={styles.iconCircle}>
                  <Icon size={24} color={m.accent} />
                </View>
                <View style={styles.xpBadge}>
                  <Sparkles size={12} color={m.accent} />
                  <Text style={[styles.xpText, { color: m.accent }]}>{xpInfo.label}</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{m.title}</Text>
              <Text style={styles.cardDesc}>{m.description}</Text>
            </PastelCard>
          );
        })}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  buddyRow: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
    alignItems: 'center',
  },
  list: {
    gap: SPACING.md,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  xpText: {
    ...TYPOGRAPHY.small,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  cardDesc: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
});
