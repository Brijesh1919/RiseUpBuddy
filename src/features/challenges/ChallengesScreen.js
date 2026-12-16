import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Dumbbell, Heart, Play, ShieldCheck, Target } from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import ProgressBar from '../../components/progress/ProgressBar';
import COLORS from '../../constants/colors';
import { DAILY_CHALLENGES } from '../../constants/learningData';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';

const CATEGORY_ICONS = {
  Fitness: Dumbbell,
  Productivity: Target,
  Wellness: Heart,
  Discipline: ShieldCheck,
};

export default function ChallengesScreen() {
  const awardActivityCompletion = useAppStore((s) => s.awardActivityCompletion);
  const [activeChallenge, setActiveChallenge] = useState(null);

  // Workout state
  const [workoutStep, setWorkoutStep] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Focus state
  const [focusMinutes, setFocusMinutes] = useState(5);

  // Breathing state
  const [breathCycle, setBreathCycle] = useState(1);
  const [breathPhase, setBreathPhase] = useState('Inhale'); // Inhale -> Hold -> Exhale

  // Routine state
  const [checkedRoutineIds, setCheckedRoutineIds] = useState([]);

  useEffect(() => {
    if (!timerRunning || !activeChallenge) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (activeChallenge.type === 'workout') {
            if (workoutStep < activeChallenge.steps.length - 1) {
              const nextStep = workoutStep + 1;
              setWorkoutStep(nextStep);
              return activeChallenge.steps[nextStep].durationSec;
            }
            setTimerRunning(false);
            return 0;
          }
          if (activeChallenge.type === 'breathing') {
            if (breathPhase === 'Inhale') {
              setBreathPhase('Hold');
              return 4;
            }
            if (breathPhase === 'Hold') {
              setBreathPhase('Exhale');
              return 4;
            }
            if (breathCycle < activeChallenge.cycles) {
              setBreathCycle((c) => c + 1);
              setBreathPhase('Inhale');
              return 4;
            }
            setTimerRunning(false);
            return 0;
          }
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, activeChallenge, workoutStep, breathPhase, breathCycle]);

  const openChallenge = (chal) => {
    setActiveChallenge(chal);
    setTimerRunning(false);
    if (chal.type === 'workout') {
      setWorkoutStep(0);
      setSecondsLeft(chal.steps[0].durationSec);
    } else if (chal.type === 'focus') {
      setFocusMinutes(5);
      setSecondsLeft(5 * 60);
    } else if (chal.type === 'breathing') {
      setBreathCycle(1);
      setBreathPhase('Inhale');
      setSecondsLeft(4);
    } else if (chal.type === 'routine') {
      setCheckedRoutineIds([]);
    }
  };

  const completeChallenge = async () => {
    if (!activeChallenge) return;
    await awardActivityCompletion({
      missionKey: `challenge-${activeChallenge.id}`,
      xpAmount: activeChallenge.xpReward,
      attribute: activeChallenge.attribute,
      attributeBoost: 10,
      title: `${activeChallenge.category} Complete!`,
      subtitle: `You finished "${activeChallenge.title}"!`,
      achievementHint: activeChallenge.type === 'breathing' ? 'ach-zen-master' : null,
    });
    setActiveChallenge(null);
    setTimerRunning(false);
  };

  if (!activeChallenge) {
    return (
      <ScreenWrapper scrollable>
        <Text style={styles.title}>Daily Challenges</Text>
        <Text style={styles.subtitle}>Interactive habits for body, focus & calm</Text>

        <View style={styles.buddyWrap}>
          <Buddy
            expression="encouraging"
            animation="idle"
            size="sm"
            message="Every small challenge levels up your real-life attributes!"
          />
        </View>

        <View style={styles.list}>
          {DAILY_CHALLENGES.map((chal) => {
            const Icon = CATEGORY_ICONS[chal.category] || Target;
            return (
              <PastelCard
                key={chal.id}
                backgroundColor={chal.color}
                borderColor="transparent"
                onPress={() => openChallenge(chal)}
              >
                <View style={styles.cardRow}>
                  <View style={styles.iconBox}>
                    <Icon size={24} color={chal.accent} />
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={[styles.catLabel, { color: chal.accent }]}>
                      {chal.category.toUpperCase()} • +{chal.xpReward} XP
                    </Text>
                    <Text style={styles.cardTitle}>{chal.title}</Text>
                    <Text style={styles.cardSub}>{chal.subtitle}</Text>
                  </View>
                </View>
              </PastelCard>
            );
          })}
        </View>
      </ScreenWrapper>
    );
  }

  const formatClock = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const isWorkoutFinished =
    activeChallenge.type === 'workout' &&
    workoutStep === activeChallenge.steps.length - 1 &&
    secondsLeft === 0 &&
    !timerRunning;

  const isFocusFinished = activeChallenge.type === 'focus' && secondsLeft === 0 && !timerRunning;

  const isBreathingFinished =
    activeChallenge.type === 'breathing' &&
    breathCycle === activeChallenge.cycles &&
    breathPhase === 'Exhale' &&
    secondsLeft === 0 &&
    !timerRunning;

  const isRoutineFinished =
    activeChallenge.type === 'routine' &&
    checkedRoutineIds.length === activeChallenge.checklist.length;

  const canClaim =
    isWorkoutFinished || isFocusFinished || isBreathingFinished || isRoutineFinished;

  return (
    <ScreenWrapper scrollable>
      <Pressable onPress={() => { setTimerRunning(false); setActiveChallenge(null); }}>
        <Text style={styles.backLink}>← All Challenges</Text>
      </Pressable>

      <Text style={styles.activeTitle}>{activeChallenge.title}</Text>

      {activeChallenge.type === 'workout' && (
        <View style={styles.sessionBox}>
          <Text style={styles.stepCounter}>
            Exercise {workoutStep + 1} of {activeChallenge.steps.length}
          </Text>
          <ProgressBar
            progress={(workoutStep + 1) / activeChallenge.steps.length}
            color={activeChallenge.accent}
            trackColor={activeChallenge.color}
          />
          <Buddy
            scene="exercise"
            expression={timerRunning ? 'excited' : 'encouraging'}
            animation={
              timerRunning
                ? ['shoulder_rolls', 'squats', 'pushups', 'march'][workoutStep] || 'idle'
                : 'idle'
            }
            size="md"
            message={
              timerRunning
                ? `Let’s do ${activeChallenge.steps[workoutStep].name} together!`
                : 'Tap Start when you’re ready — I’ll do it with you!'
            }
          />
          <PastelCard backgroundColor={activeChallenge.color} borderColor="transparent" style={styles.timerCard}>
            <Text style={styles.exerciseName}>{activeChallenge.steps[workoutStep].name}</Text>
            <Text style={styles.clockText}>{formatClock(secondsLeft)}</Text>
            <Text style={styles.instruction}>
              {activeChallenge.steps[workoutStep].instruction}
            </Text>
          </PastelCard>
          {!canClaim && (
            <PrimaryButton
              title={timerRunning ? 'Pause Timer' : 'Start Exercise Timer'}
              onPress={() => setTimerRunning(!timerRunning)}
              icon={<Play size={18} color={COLORS.white} />}
            />
          )}
          {__DEV__ && !canClaim && (
            <PrimaryButton
              title={
                workoutStep < activeChallenge.steps.length - 1
                  ? '[DEV] Skip to Next Exercise →'
                  : '[DEV] Finish Workout →'
              }
              variant="ghost"
              onPress={() => {
                if (workoutStep < activeChallenge.steps.length - 1) {
                  const nextStep = workoutStep + 1;
                  setWorkoutStep(nextStep);
                  setSecondsLeft(activeChallenge.steps[nextStep].durationSec);
                } else {
                  setTimerRunning(false);
                  setSecondsLeft(0);
                }
              }}
            />
          )}
        </View>
      )}

      {activeChallenge.type === 'focus' && (
        <View style={styles.sessionBox}>
          <View style={styles.durationRow}>
            {activeChallenge.durations.map((mins) => (
              <Pressable
                key={mins}
                onPress={() => {
                  if (!timerRunning) {
                    setFocusMinutes(mins);
                    setSecondsLeft(mins * 60);
                  }
                }}
                style={[styles.durChip, focusMinutes === mins && styles.durChipActive]}
              >
                <Text style={[styles.durText, focusMinutes === mins && styles.durTextActive]}>
                  {mins} min
                </Text>
              </Pressable>
            ))}
          </View>
          <Buddy
            scene="focus"
            expression={timerRunning ? 'teaching' : 'encouraging'}
            animation={timerRunning ? 'idle' : 'welcome'}
            size="md"
            message={
              timerRunning
                ? 'Deep focus mode ON — I’m studying right alongside you!'
                : 'Pick a duration and press Start!'
            }
          />
          <PastelCard backgroundColor={activeChallenge.color} borderColor="transparent" style={styles.timerCard}>
            <Text style={styles.clockText}>{formatClock(secondsLeft)}</Text>
          </PastelCard>
          {!canClaim && (
            <PrimaryButton
              title={timerRunning ? 'Pause Focus Session' : 'Start Focus Session'}
              onPress={() => setTimerRunning(!timerRunning)}
            />
          )}
          {__DEV__ && !canClaim && (
            <PrimaryButton
              title="[DEV] Skip Focus Timer →"
              variant="ghost"
              onPress={() => {
                setTimerRunning(false);
                setSecondsLeft(0);
              }}
            />
          )}
        </View>
      )}

      {activeChallenge.type === 'breathing' && (
        <View style={styles.sessionBox}>
          <Text style={styles.stepCounter}>
            Cycle {breathCycle} of {activeChallenge.cycles}
          </Text>
          <Buddy
            scene="breathing"
            expression={timerRunning ? 'happy' : 'encouraging'}
            animation={timerRunning ? 'breathing' : 'idle'}
            size="md"
            message={
              !timerRunning
                ? 'Sit with me and tap Begin when ready!'
                : breathPhase === 'Hold'
                ? 'Hold gently...'
                : `${breathPhase} slowly...`
            }
          />
          <PastelCard backgroundColor={activeChallenge.color} borderColor="transparent" style={styles.timerCard}>
            <Text style={styles.breathPhase}>{breathPhase}</Text>
            <Text style={styles.clockText}>{secondsLeft}s</Text>
          </PastelCard>
          {!canClaim && (
            <PrimaryButton
              title={timerRunning ? 'Pause Breathing' : 'Begin Guided Breathing'}
              onPress={() => setTimerRunning(!timerRunning)}
            />
          )}
          {__DEV__ && !canClaim && (
            <PrimaryButton
              title="[DEV] Skip Breathing →"
              variant="ghost"
              onPress={() => {
                setTimerRunning(false);
                setBreathCycle(activeChallenge.cycles);
                setBreathPhase('Exhale');
                setSecondsLeft(0);
              }}
            />
          )}
        </View>
      )}

      {activeChallenge.type === 'routine' && (
        <View style={styles.sessionBox}>
          <Buddy
            expression="happy"
            animation="idle"
            size="sm"
            message="Tap each habit as you complete it in real life!"
          />
          <View style={styles.checklist}>
            {activeChallenge.checklist.map((item) => {
              const checked = checkedRoutineIds.includes(item.id);
              return (
                <PastelCard
                  key={item.id}
                  backgroundColor={checked ? COLORS.softGreen : COLORS.secondaryBackground}
                  borderColor={checked ? COLORS.primaryGreen : COLORS.border}
                  onPress={() =>
                    setCheckedRoutineIds((prev) =>
                      prev.includes(item.id)
                        ? prev.filter((id) => id !== item.id)
                        : [...prev, item.id]
                    )
                  }
                >
                  <View style={styles.checkRow}>
                    <CheckCircle2
                      size={22}
                      color={checked ? COLORS.darkGreen : COLORS.mutedText}
                    />
                    <Text style={[styles.checkLabel, checked && styles.checkLabelDone]}>
                      {item.label}
                    </Text>
                  </View>
                </PastelCard>
              );
            })}
          </View>
        </View>
      )}

      {canClaim && (
        <PrimaryButton
          title={`Complete & Claim +${activeChallenge.xpReward} XP`}
          onPress={completeChallenge}
          style={styles.claimBtn}
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
    marginTop: SPACING.md,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  buddyWrap: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  list: {
    gap: SPACING.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
  },
  catLabel: {
    ...TYPOGRAPHY.small,
    letterSpacing: 0.7,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginTop: 2,
  },
  cardSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  backLink: {
    ...TYPOGRAPHY.title,
    color: COLORS.darkGreen,
    marginTop: SPACING.md,
  },
  activeTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  sessionBox: {
    gap: SPACING.lg,
  },
  stepCounter: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
  },
  timerCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    gap: SPACING.md,
  },
  exerciseName: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryText,
    textAlign: 'center',
  },
  clockText: {
    fontSize: 44,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  instruction: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    textAlign: 'center',
  },
  durationRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durChip: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  durChipActive: {
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.purpleAccent,
  },
  durText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    fontWeight: '700',
  },
  durTextActive: {
    color: COLORS.purpleAccent,
  },
  breathPhase: {
    ...TYPOGRAPHY.h2,
    color: COLORS.yellowAccent,
  },
  checklist: {
    gap: SPACING.sm,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  checkLabel: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
    flex: 1,
  },
  checkLabelDone: {
    color: COLORS.darkGreen,
  },
  claimBtn: {
    marginTop: SPACING.xl,
  },
});
