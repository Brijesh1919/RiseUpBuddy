import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bookmark, Clock, Lightbulb } from 'lucide-react-native';
import Buddy from '../../../components/buddy/Buddy';
import PrimaryButton from '../../../components/buttons/PrimaryButton';
import PastelCard from '../../../components/cards/PastelCard';
import ScreenWrapper from '../../../components/common/ScreenWrapper';
import COLORS from '../../../constants/colors';
import { DAILY_DISCOVERIES } from '../../../constants/learningData';
import { RADIUS, SPACING } from '../../../constants/spacing';
import TYPOGRAPHY from '../../../constants/typography';
import { playSound } from '../../../services/sound/soundEffects';
import useAppStore from '../../../store/useAppStore';
import { getMissionDisplayXp } from '../../../utils/xpCalculator';

export default function DailyDiscoveriesScreen({ navigation }) {
  const progress = useAppStore((s) => s.progress);
  const savedLessonIds = progress.savedLessonIds;
  const toggleSaveLesson = useAppStore((s) => s.toggleSaveLesson);
  const awardActivityCompletion = useAppStore((s) => s.awardActivityCompletion);

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const allowLeaveRef = useRef(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!selectedLesson || allowLeaveRef.current) return;
      e.preventDefault();
      setSelectedLesson(null);
    });
    return unsubscribe;
  }, [navigation, selectedLesson]);

  if (!selectedLesson) {
    return (
      <ScreenWrapper scrollable>
        <Text style={styles.headerTitle}>Daily Discoveries</Text>
        <Text style={styles.headerSub}>Bite-sized 2–3 minute lessons to spark curiosity</Text>

        <View style={styles.list}>
          {DAILY_DISCOVERIES.map((lesson) => {
            const isSaved = savedLessonIds.includes(lesson.id);
            return (
              <PastelCard
                key={lesson.id}
                backgroundColor={lesson.color}
                borderColor="transparent"
                onPress={() => {
                  setSelectedOption(null);
                  setSelectedLesson(lesson);
                }}
              >
                <View style={styles.metaRow}>
                  <View style={styles.catPill}>
                    <Text style={[styles.catText, { color: lesson.accent }]}>{lesson.category}</Text>
                  </View>
                  <View style={styles.timeRow}>
                    <Clock size={14} color={COLORS.secondaryText} />
                    <Text style={styles.timeText}>{lesson.readMinutes} min</Text>
                    {isSaved && <Bookmark size={14} color={lesson.accent} fill={lesson.accent} />}
                  </View>
                </View>
                <Text style={styles.lessonTitle}>{lesson.title}</Text>
                <Text style={styles.lessonIntro}>{lesson.intro}</Text>
              </PastelCard>
            );
          })}
        </View>
      </ScreenWrapper>
    );
  }

  const q = selectedLesson.question;
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === q.correctIndex;
  const isSaved = savedLessonIds.includes(selectedLesson.id);

  const lessonXpInfo = selectedLesson
    ? getMissionDisplayXp({
        missionKeys: `discovery-${selectedLesson.id}`,
        baseXp: selectedLesson.xpReward,
        progress,
      })
    : null;

  const handleComplete = async () => {
    await awardActivityCompletion({
      missionKey: `discovery-${selectedLesson.id}`,
      xpAmount: selectedLesson.xpReward,
      practiceBonusXp: 15,
      attribute: 'knowledge',
      attributeBoost: 8,
      title: 'Discovery Completed!',
      subtitle: `You explored "${selectedLesson.title}".`,
    });
    allowLeaveRef.current = true;
    setSelectedLesson(null);
    navigation.goBack();
  };

  return (
    <ScreenWrapper scrollable>
      <PastelCard backgroundColor={selectedLesson.color} borderColor="transparent" style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <Text style={[styles.catText, { color: selectedLesson.accent }]}>
            {selectedLesson.category.toUpperCase()} • {selectedLesson.readMinutes} MIN READ
          </Text>
          <Pressable onPress={() => toggleSaveLesson(selectedLesson.id)} accessibilityLabel="Save lesson">
            <Bookmark
              size={22}
              color={selectedLesson.accent}
              fill={isSaved ? selectedLesson.accent : 'transparent'}
            />
          </Pressable>
        </View>
        <Text style={styles.heroTitle}>{selectedLesson.title}</Text>
        <Text style={styles.heroIntro}>{selectedLesson.intro}</Text>
      </PastelCard>

      <Text style={styles.bodyText}>{selectedLesson.explanation}</Text>

      <PastelCard backgroundColor={COLORS.softYellow} borderColor="#F5E1A4" style={styles.factCard}>
        <View style={styles.factHeader}>
          <Lightbulb size={18} color={COLORS.yellowAccent} />
          <Text style={styles.factLabel}>Interesting Fact</Text>
        </View>
        <Text style={styles.factText}>{selectedLesson.interestingFact}</Text>
      </PastelCard>

      <Text style={styles.takeawaysTitle}>3 Key Takeaways</Text>
      <View style={styles.takeawaysList}>
        {selectedLesson.takeaways.map((t, i) => (
          <View key={i} style={styles.takeawayRow}>
            <View style={styles.numBadge}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <Text style={styles.takeawayText}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={styles.quizSection}>
        <Buddy
          scene="quiz"
          expression={!isAnswered ? 'thinking' : isCorrect ? 'excited' : 'encouraging'}
          animation={!isAnswered ? 'idle' : isCorrect ? 'celebrate' : 'encourage'}
          size="sm"
          message={!isAnswered ? 'Quick check before claiming XP!' : q.explanation}
        />

        <Text style={styles.qPrompt}>{q.prompt}</Text>
        <View style={styles.qOptions}>
          {q.options.map((opt, idx) => {
            const chosen = selectedOption === idx;
            const correct = idx === q.correctIndex;
            let bg = COLORS.secondaryBackground;
            let border = COLORS.border;
            if (isAnswered) {
              if (correct) {
                bg = COLORS.softGreen;
                border = COLORS.primaryGreen;
              } else if (chosen) {
                bg = COLORS.softRed;
                border = COLORS.error;
              }
            }
            return (
              <PastelCard
                key={idx}
                backgroundColor={bg}
                borderColor={border}
                onPress={() => {
                  if (!isAnswered) {
                    setSelectedOption(idx);
                    playSound(idx === q.correctIndex ? 'correct' : 'wrong');
                  }
                }}
              >
                <Text style={styles.optText}>{opt}</Text>
              </PastelCard>
            );
          })}
        </View>

        {isAnswered && (
          <PrimaryButton
            title={`Claim ${lessonXpInfo?.label || `+${selectedLesson.xpReward} XP`}`}
            onPress={handleComplete}
            style={styles.claimBtn}
          />
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
    marginTop: SPACING.md,
  },
  headerSub: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 4,
    marginBottom: SPACING.lg,
  },
  list: {
    gap: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  catPill: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  catText: {
    ...TYPOGRAPHY.small,
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
  },
  lessonTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  lessonIntro: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  heroCard: {
    marginBottom: SPACING.lg,
  },
  heroTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryText,
    marginTop: SPACING.xs,
  },
  heroIntro: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.secondaryText,
    marginTop: SPACING.sm,
  },
  bodyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primaryText,
    lineHeight: 24,
  },
  factCard: {
    marginTop: SPACING.lg,
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  factLabel: {
    ...TYPOGRAPHY.title,
    color: COLORS.yellowAccent,
  },
  factText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primaryText,
  },
  takeawaysTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  takeawaysList: {
    gap: SPACING.sm,
  },
  takeawayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  numBadge: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkGreen,
  },
  takeawayText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primaryText,
    flex: 1,
  },
  quizSection: {
    marginTop: SPACING.xxl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.md,
  },
  qPrompt: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  qOptions: {
    gap: SPACING.sm,
  },
  optText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
  },
  claimBtn: {
    marginTop: SPACING.sm,
  },
});
