import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Buddy from '../../components/buddy/Buddy';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import {
  AGE_RANGES,
  DAILY_TIME_OPTIONS,
  DIFFICULTY_OPTIONS,
  INTEREST_OPTIONS,
} from '../../constants/configuration';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';

const STORY_SLIDES = [
  {
    title: 'Become 1% better every day.',
    subtitle: 'Small daily actions compound into extraordinary growth over time.',
    expression: 'happy',
    animation: 'welcome',
  },
  {
    title: 'Learn new things, develop skills and build better habits.',
    subtitle: 'Vocabulary, bite-sized science, brain games, and energizing daily challenges.',
    expression: 'teaching',
    animation: 'idle',
  },
  {
    title: 'Meet Buddy, your personal growth companion.',
    subtitle: 'Buddy cheers you on, celebrates your wins, and keeps learning fun.',
    expression: 'excited',
    animation: 'celebrate',
  },
];

export default function OnboardingScreen() {
  const profile = useAppStore((s) => s.profile);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0); // 0..2 story slides, 3 profile setup, 4 preferences
  const [name, setName] = useState(profile.name === 'Alex' ? '' : profile.name || '');
  const [ageRange, setAgeRange] = useState(profile.ageRange || '');
  const [interests, setInterests] = useState(profile.interests || []);
  const [dailyTime, setDailyTime] = useState(profile.dailyTime || '10 mins');
  const [difficulty, setDifficulty] = useState(profile.difficulty || 'Balanced');
  const [goals, setGoals] = useState(profile.goals || '');

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleFinish = async () => {
    await completeOnboarding({
      name: name.trim() || profile.name || 'Friend',
      ageRange,
      interests: interests.length > 0 ? interests : ['Vocabulary & Language', 'Science & Nature'],
      dailyTime,
      difficulty,
      goals: goals.trim(),
    });
  };

  if (step < 3) {
    const slide = STORY_SLIDES[step];
    return (
      <ScreenWrapper>
        <View style={styles.storyContainer}>
          <View style={styles.dotsRow}>
            {STORY_SLIDES.map((_, idx) => (
              <View
                key={idx}
                style={[styles.dot, idx === step && styles.dotActive]}
              />
            ))}
          </View>

          <View style={styles.storyCenter}>
            <Buddy expression={slide.expression} animation={slide.animation} size="xl" />
            <Text style={styles.storyTitle}>{slide.title}</Text>
            <Text style={styles.storySubtitle}>{slide.subtitle}</Text>
          </View>

          <View style={styles.footer}>
            <PrimaryButton
              title={step === 2 ? 'Personalize My Journey' : 'Next'}
              onPress={() => setStep(step + 1)}
            />
          </View>
        </View>
      </ScreenWrapper>
    );
  }

  if (step === 3) {
    return (
      <ScreenWrapper scrollable keyboardAware>
        <View style={styles.setupHeader}>
          <Buddy
            expression="happy"
            animation="idle"
            size="sm"
            message="What should I call you?"
          />
          <Text style={styles.stepLabel}>Step 1 of 2 • About You</Text>
        </View>

        <Text style={styles.fieldLabel}>Your Name</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g., Alex"
          placeholderTextColor={COLORS.mutedText}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <Text style={styles.fieldLabel}>Age Range (Optional)</Text>
        <View style={styles.chipWrap}>
          {AGE_RANGES.map((age) => {
            const active = ageRange === age;
            return (
              <Pressable
                key={age}
                onPress={() => setAgeRange(active ? '' : age)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{age}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.fieldLabel}>Personal Improvement Goal (Optional)</Text>
        <TextInput
          style={[styles.textInput, styles.multiline]}
          placeholder="e.g., Learn 5 new words daily and stay calm under pressure"
          placeholderTextColor={COLORS.mutedText}
          value={goals}
          onChangeText={setGoals}
          multiline
        />

        <View style={styles.actionsRow}>
          <PrimaryButton title="Continue" onPress={() => setStep(4)} />
          <PrimaryButton title="Skip Optional" variant="ghost" onPress={() => setStep(4)} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable>
      <View style={styles.setupHeader}>
        <Buddy
          expression="encouraging"
          animation="idle"
          size="sm"
          message="Pick what excites you most!"
        />
        <Text style={styles.stepLabel}>Step 2 of 2 • Your Preferences</Text>
      </View>

      <Text style={styles.fieldLabel}>Learning Interests</Text>
      <View style={styles.chipWrap}>
        {INTEREST_OPTIONS.map((item) => {
          const active = interests.includes(item);
          return (
            <Pressable
              key={item}
              onPress={() => toggleInterest(item)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.fieldLabel}>Daily Available Time</Text>
      <View style={styles.chipWrap}>
        {DAILY_TIME_OPTIONS.map((time) => {
          const active = dailyTime === time;
          return (
            <Pressable
              key={time}
              onPress={() => setDailyTime(time)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{time}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.fieldLabel}>Preferred Difficulty</Text>
      <View style={styles.chipWrap}>
        {DIFFICULTY_OPTIONS.map((diff) => {
          const active = difficulty === diff;
          return (
            <Pressable
              key={diff}
              onPress={() => setDifficulty(diff)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{diff}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actionsRow}>
        <PrimaryButton title="Start Growing with Buddy" onPress={handleFinish} />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  storyContainer: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xl,
    justifyContent: 'space-between',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    width: 28,
    backgroundColor: COLORS.primaryGreen,
  },
  storyCenter: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  storyTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
    textAlign: 'center',
    marginTop: SPACING.xxl,
  },
  storySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  footer: {
    marginBottom: SPACING.md,
  },
  setupHeader: {
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  stepLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.darkGreen,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  fieldLabel: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    ...TYPOGRAPHY.body,
    color: COLORS.primaryText,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primaryGreen,
  },
  chipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  chipTextActive: {
    color: COLORS.darkGreen,
  },
  actionsRow: {
    marginTop: SPACING.xxl,
    gap: SPACING.sm,
  },
});
