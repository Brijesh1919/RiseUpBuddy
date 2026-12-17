import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Buddy from '../../../components/buddy/Buddy';
import PrimaryButton from '../../../components/buttons/PrimaryButton';
import PastelCard from '../../../components/cards/PastelCard';
import ScreenWrapper from '../../../components/common/ScreenWrapper';
import ProgressBar from '../../../components/progress/ProgressBar';
import COLORS from '../../../constants/colors';
import { BRAIN_QUIZ_SETS } from '../../../constants/learningData';
import { SPACING } from '../../../constants/spacing';
import TYPOGRAPHY from '../../../constants/typography';
import { playSound } from '../../../services/sound/soundEffects';
import useAppStore from '../../../store/useAppStore';
import { generateEndlessQuizSet } from '../../../utils/proceduralGenerators';
import { getLevelInfo, getMissionDisplayXp } from '../../../utils/xpCalculator';

export default function BrainQuizScreen({ navigation }) {
  const progress = useAppStore((s) => s.progress);
  const totalXp = progress.totalXp;
  const awardActivityCompletion = useAppStore((s) => s.awardActivityCompletion);
  const playerLevel = getLevelInfo(totalXp).level;
  const endlessInfo = getMissionDisplayXp({
    missionKeys: 'quiz-endless-mix',
    baseXp: 45,
    progress,
  });

  const [selectedSet, setSelectedSet] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);

  // Matching state
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedLefts, setMatchedLefts] = useState([]);

  const activeQuestion = selectedSet ? selectedSet.questions[qIndex] : null;
  const shuffledRights = useMemo(() => {
    if (!activeQuestion || activeQuestion.type !== 'matching') return [];
    return [...activeQuestion.pairs].map((p) => p.right).sort();
  }, [activeQuestion]);

  if (!selectedSet) {
    return (
      <ScreenWrapper scrollable>
        <Text style={styles.title}>Brain Quiz</Text>
        <Text style={styles.subtitle}>Test your knowledge with interactive question types</Text>

        <View style={styles.buddyWrap}>
          <Buddy
            expression="thinking"
            animation="idle"
            size="sm"
            message="Choose a quiz set — I’ll cheer you on!"
          />
        </View>

        <View style={styles.setList}>
          <PastelCard
            backgroundColor={COLORS.softGreen}
            borderColor={COLORS.primaryGreen}
            onPress={() => {
              setSelectedSet(generateEndlessQuizSet(playerLevel));
              setQIndex(0);
              setSelectedOption(null);
              setCorrectCount(0);
              setSelectedLeft(null);
              setMatchedLefts([]);
            }}
          >
            <Text style={[styles.catLabel, { color: COLORS.darkGreen }]}>INFINITE PROCEDURAL</Text>
            <Text style={styles.setTitle}>Endless Brain Mix</Text>
            <Text style={styles.setMeta}>
              Fresh math, patterns & vocabulary every run • {endlessInfo.label}
            </Text>
          </PastelCard>

          {BRAIN_QUIZ_SETS.map((qSet) => {
            const setInfo = getMissionDisplayXp({
              missionKeys: `quiz-${qSet.id}`,
              baseXp: qSet.xpReward,
              progress,
            });
            return (
              <PastelCard
                key={qSet.id}
                backgroundColor={COLORS.softYellow}
                borderColor="#F5E1A4"
                onPress={() => {
                  setSelectedSet(qSet);
                  setQIndex(0);
                  setSelectedOption(null);
                  setCorrectCount(0);
                  setSelectedLeft(null);
                  setMatchedLefts([]);
                }}
              >
                <Text style={styles.catLabel}>{qSet.category.toUpperCase()}</Text>
                <Text style={styles.setTitle}>{qSet.title}</Text>
                <Text style={styles.setMeta}>
                  {qSet.questions.length} Questions • {setInfo.label}
                </Text>
              </PastelCard>
            );
          })}
        </View>
      </ScreenWrapper>
    );
  }

  const isMatching = activeQuestion.type === 'matching';
  const isAnswered = isMatching
    ? matchedLefts.length === activeQuestion.pairs.length
    : selectedOption !== null;
  const isCorrect = isMatching
    ? isAnswered
    : selectedOption === activeQuestion.correctAnswer;

  const handleOptionPress = (opt) => {
    if (selectedOption !== null) return;
    setSelectedOption(opt);
    if (opt === activeQuestion.correctAnswer) {
      playSound('correct');
      setCorrectCount((c) => c + 1);
    } else {
      playSound('wrong');
    }
  };

  const handleMatchRight = (rightText) => {
    if (!selectedLeft) return;
    const pair = activeQuestion.pairs.find((p) => p.left === selectedLeft);
    if (pair && pair.right === rightText) {
      playSound('correct');
      const nextMatched = [...matchedLefts, selectedLeft];
      setMatchedLefts(nextMatched);
      setSelectedLeft(null);
      if (nextMatched.length === activeQuestion.pairs.length) {
        setCorrectCount((c) => c + 1);
      }
    } else {
      playSound('wrong');
      setSelectedLeft(null);
    }
  };

  const handleNext = async () => {
    if (qIndex < selectedSet.questions.length - 1) {
      setQIndex(qIndex + 1);
      setSelectedOption(null);
      setSelectedLeft(null);
      setMatchedLefts([]);
    } else {
      await awardActivityCompletion({
        missionKey: selectedSet.isProcedural ? 'quiz-endless-mix' : `quiz-${selectedSet.id}`,
        xpAmount: selectedSet.xpReward,
        practiceBonusXp: selectedSet.practiceBonusXp || 15,
        attribute: 'knowledge',
        attributeBoost: 10,
        title: 'Brain Quiz Complete!',
        subtitle: `You got ${correctCount} out of ${selectedSet.questions.length} right!`,
      });
      setSelectedSet(null);
      navigation.goBack();
    }
  };

  return (
    <ScreenWrapper scrollable>
      <Text style={styles.progressText}>
        Question {qIndex + 1} of {selectedSet.questions.length} • {selectedSet.title}
      </Text>
      <ProgressBar progress={(qIndex + 1) / selectedSet.questions.length} style={styles.bar} />

      <View style={styles.buddyWrap}>
        <Buddy
          scene="quiz"
          expression={!isAnswered ? 'thinking' : isCorrect ? 'excited' : 'encouraging'}
          animation={!isAnswered ? 'idle' : isCorrect ? 'celebrate' : 'encourage'}
          size="md"
          message={
            !isAnswered
              ? isMatching
                ? 'Tap a word on the left, then its match on the right!'
                : 'Take your time and pick the best answer!'
              : activeQuestion.explanation
          }
        />
      </View>

      <Text style={styles.prompt}>{activeQuestion.prompt}</Text>

      {isMatching ? (
        <View style={styles.matchGrid}>
          <View style={styles.matchCol}>
            {activeQuestion.pairs.map((p) => {
              const matched = matchedLefts.includes(p.left);
              const active = selectedLeft === p.left;
              return (
                <PastelCard
                  key={p.left}
                  backgroundColor={
                    matched ? COLORS.softGreen : active ? COLORS.softBlue : COLORS.secondaryBackground
                  }
                  borderColor={
                    matched ? COLORS.primaryGreen : active ? COLORS.blueAccent : COLORS.border
                  }
                  onPress={() => {
                    if (!matched) setSelectedLeft(p.left);
                  }}
                >
                  <Text style={styles.optText}>{p.left}</Text>
                </PastelCard>
              );
            })}
          </View>
          <View style={styles.matchCol}>
            {shuffledRights.map((r) => {
              const matchedPair = activeQuestion.pairs.find(
                (p) => p.right === r && matchedLefts.includes(p.left)
              );
              return (
                <PastelCard
                  key={r}
                  backgroundColor={matchedPair ? COLORS.softGreen : COLORS.secondaryBackground}
                  borderColor={matchedPair ? COLORS.primaryGreen : COLORS.border}
                  onPress={() => {
                    if (!matchedPair) handleMatchRight(r);
                  }}
                >
                  <Text style={styles.optText}>{r}</Text>
                </PastelCard>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.optionsList}>
          {activeQuestion.options.map((opt) => {
            const chosen = selectedOption === opt;
            const correct = opt === activeQuestion.correctAnswer;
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
                key={opt}
                backgroundColor={bg}
                borderColor={border}
                onPress={() => handleOptionPress(opt)}
              >
                <Text style={styles.optText}>{opt}</Text>
              </PastelCard>
            );
          })}
        </View>
      )}

      {isAnswered && (
        <PrimaryButton
          title={
            qIndex === selectedSet.questions.length - 1
              ? `Finish & Claim +${selectedSet.xpReward} XP`
              : 'Next Question'
          }
          onPress={handleNext}
          style={styles.nextBtn}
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
  setList: {
    gap: SPACING.md,
  },
  catLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.yellowAccent,
    letterSpacing: 0.7,
  },
  setTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginTop: 4,
  },
  setMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  progressText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: SPACING.md,
  },
  bar: {
    marginTop: SPACING.sm,
  },
  prompt: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginBottom: SPACING.lg,
  },
  optionsList: {
    gap: SPACING.md,
  },
  optText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
  },
  matchGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  matchCol: {
    flex: 1,
    gap: SPACING.sm,
  },
  nextBtn: {
    marginTop: SPACING.xl,
  },
});
