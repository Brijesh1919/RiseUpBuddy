import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Bookmark, CheckCircle2, Volume2 } from 'lucide-react-native';
import Buddy from '../../../components/buddy/Buddy';
import PrimaryButton from '../../../components/buttons/PrimaryButton';
import PastelCard from '../../../components/cards/PastelCard';
import SwipeFlashcard from '../../../components/cards/SwipeFlashcard';
import ScreenWrapper from '../../../components/common/ScreenWrapper';
import ProgressBar from '../../../components/progress/ProgressBar';
import COLORS from '../../../constants/colors';
import { getTodayVocabularyPack, VOCABULARY_PACKS } from '../../../constants/learningData';
import { RADIUS, SPACING } from '../../../constants/spacing';
import TYPOGRAPHY from '../../../constants/typography';
import { playSound } from '../../../services/sound/soundEffects';
import useAppStore from '../../../store/useAppStore';

export default function WordOfDayScreen({ navigation }) {
  const savedWordIds = useAppStore((s) => s.progress.savedWordIds);
  const seenPackIds = useAppStore((s) => s.progress.seenPackIds);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const toggleSaveWord = useAppStore((s) => s.toggleSaveWord);
  const markPackSeen = useAppStore((s) => s.markPackSeen);
  const setUnfinishedActivity = useAppStore((s) => s.setUnfinishedActivity);
  const awardActivityCompletion = useAppStore((s) => s.awardActivityCompletion);

  const initialPackIndex = useMemo(() => {
    const unseenIdx = VOCABULARY_PACKS.findIndex((p) => !(seenPackIds || []).includes(p.id));
    if (unseenIdx !== -1) return unseenIdx;
    const todayPack = getTodayVocabularyPack();
    const todayIdx = VOCABULARY_PACKS.findIndex((p) => p.id === todayPack.id);
    return todayIdx !== -1 ? todayIdx : 0;
  }, [seenPackIds]);

  const [packIndex, setPackIndex] = useState(initialPackIndex);
  const pack = VOCABULARY_PACKS[packIndex] || VOCABULARY_PACKS[0];
  const words = pack.words;

  const [phase, setPhase] = useState('study'); // 'study' | 'quiz'
  const [wordIndex, setWordIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const quizQuestions = useMemo(() => {
    return words.slice(0, 3).map((target, idx) => {
      const distractors = words.filter((w) => w.id !== target.id).slice(0, 2);
      const options = [target.meaning, ...distractors.map((d) => d.meaning)].sort();
      return {
        word: target.word,
        correctMeaning: target.meaning,
        options,
        index: idx,
      };
    });
  }, [words]);

  useEffect(() => {
    // Pre-warm Android TextToSpeech engine so it is already bound when user taps Listen
    Speech.getAvailableVoicesAsync().catch(() => {});
    setUnfinishedActivity({
      screen: 'WordOfDay',
      title: `Word of the Day: ${pack.title}`,
    });
  }, [pack.title, setUnfinishedActivity]);

  const speakWord = async (text) => {
    if (!soundEnabled) {
      Alert.alert('Sound Muted', 'Enable Sound & Pronunciation in Settings to hear word audio.');
      return;
    }
    try {
      setIsSpeaking(true);

      const safetyTimer = setTimeout(() => {
        setIsSpeaking(false);
      }, 3000);

      Speech.speak(text, {
        language: 'en-US',
        rate: 0.9,
        pitch: 1.0,
        onDone: () => {
          clearTimeout(safetyTimer);
          setIsSpeaking(false);
        },
        onStopped: () => {
          clearTimeout(safetyTimer);
          setIsSpeaking(false);
        },
        onError: (err) => {
          clearTimeout(safetyTimer);
          setIsSpeaking(false);
          console.warn('[WordOfDay] Speech error:', err);
          Alert.alert(
            'Audio Unavailable',
            'Text-to-Speech could not play on this device. Check device media volume or Android TTS settings.'
          );
        },
      });
    } catch (err) {
      console.warn('[WordOfDay] Speak failed:', err?.message);
      setIsSpeaking(false);
    }
  };

  const currentWord = words[wordIndex];
  const isSaved = currentWord ? savedWordIds.includes(currentWord.id) : false;

  const handleNextWord = () => {
    if (wordIndex < words.length - 1) {
      setWordIndex(wordIndex + 1);
    } else {
      setPhase('quiz');
    }
  };

  const handleAnswerQuiz = (option) => {
    if (selectedOption !== null) return;
    setSelectedOption(option);
    if (option === quizQuestions[quizIndex].correctMeaning) {
      playSound('correct');
      setQuizCorrectCount((c) => c + 1);
    } else {
      playSound('wrong');
    }
  };

  const handleNextPack = () => {
    setPhase('study');
    setWordIndex(0);
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizCorrectCount(0);
    setPackIndex((prev) => (prev + 1) % VOCABULARY_PACKS.length);
  };

  const handleNextQuiz = async () => {
    if (quizIndex < quizQuestions.length - 1) {
      setSelectedOption(null);
      setQuizIndex(quizIndex + 1);
    } else {
      await markPackSeen(pack.id);
      await awardActivityCompletion({
        missionKey: `vocab-${pack.id}`,
        xpAmount: pack.xpReward,
        practiceBonusXp: 15,
        attribute: 'knowledge',
        attributeBoost: 10,
        title: '5 Words Mastered!',
        subtitle: `You scored ${quizCorrectCount}/${quizQuestions.length} on ${pack.title}!`,
        achievementHint: 'ach-word-collector',
      });
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate('LearningHub');
      }
    }
  };

  if (phase === 'quiz') {
    const q = quizQuestions[quizIndex];
    const isAnswered = selectedOption !== null;
    const isCorrect = selectedOption === q.correctMeaning;

    return (
      <ScreenWrapper scrollable>
        <Text style={styles.progressLabel}>
          Quick Check • Question {quizIndex + 1} of {quizQuestions.length}
        </Text>
        <ProgressBar progress={(quizIndex + 1) / quizQuestions.length} style={styles.bar} />

        <View style={styles.buddyCenter}>
          <Buddy
            scene="quiz"
            expression={!isAnswered ? 'thinking' : isCorrect ? 'excited' : 'encouraging'}
            animation={!isAnswered ? 'idle' : isCorrect ? 'celebrate' : 'encourage'}
            size="sm"
            message={
              !isAnswered
                ? `What does "${q.word}" mean?`
                : isCorrect
                ? 'Spot on! You remembered it!'
                : 'Almost! Keep this meaning in mind.'
            }
          />
        </View>

        <View style={styles.optionsList}>
          {q.options.map((opt) => {
            const chosen = selectedOption === opt;
            const correct = opt === q.correctMeaning;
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
                onPress={() => handleAnswerQuiz(opt)}
              >
                <Text style={styles.optionText}>{opt}</Text>
              </PastelCard>
            );
          })}
        </View>

        {isAnswered && (
          <PrimaryButton
            title={quizIndex === quizQuestions.length - 1 ? 'Finish & Claim XP' : 'Next Question'}
            onPress={handleNextQuiz}
            style={styles.nextBtn}
          />
        )}
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable>
      <View style={styles.topHeaderRow}>
        <Text style={styles.progressLabel}>
          Word {wordIndex + 1} of {words.length} • {pack.title}
        </Text>
        <Pressable onPress={handleNextPack} style={styles.switchPackBtn}>
          <Text style={styles.switchPackText}>Next Pack →</Text>
        </Pressable>
      </View>
      <ProgressBar progress={(wordIndex + 1) / words.length} style={styles.bar} />

      <View style={styles.buddyCenter}>
        <Buddy
          scene="learning"
          expression="teaching"
          animation="idle"
          size="sm"
          message={
            wordIndex === 0
              ? 'Tap the speaker to hear how it sounds!'
              : 'Great pace! Let’s learn the next word.'
          }
        />
      </View>

      <SwipeFlashcard
        onSwipeLeft={handleNextWord}
        onSwipeRight={wordIndex > 0 ? () => setWordIndex(wordIndex - 1) : null}
        leftHint={wordIndex === words.length - 1 ? 'Start Quiz →' : 'Next Word →'}
        rightHint="← Previous"
      >
        <PastelCard backgroundColor={COLORS.softBlue} borderColor="#CFE4FA" style={styles.wordCard}>
        <View style={styles.wordTopRow}>
          <View style={styles.posPill}>
            <Text style={styles.posText}>{currentWord.partOfSpeech}</Text>
          </View>
          <Pressable
            onPress={() => toggleSaveWord(currentWord.id)}
            style={styles.iconBtn}
            accessibilityLabel="Save word"
          >
            <Bookmark
              size={22}
              color={COLORS.blueAccent}
              fill={isSaved ? COLORS.blueAccent : 'transparent'}
            />
          </Pressable>
        </View>

        <Text style={styles.wordTitle}>{currentWord.word}</Text>
        <View style={styles.phoneticRow}>
          <Text style={styles.phonetic}>{currentWord.phonetic}</Text>
          <Pressable
            onPress={() => speakWord(currentWord.word)}
            style={styles.speakBtn}
            accessibilityLabel="Listen to pronunciation"
          >
            <Volume2 size={18} color={COLORS.white} />
            <Text style={styles.speakText}>{isSpeaking ? 'Speaking...' : 'Listen'}</Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionLabel}>MEANING</Text>
        <Text style={styles.meaning}>{currentWord.meaning}</Text>

        <Text style={styles.sectionLabel}>EXAMPLE</Text>
        <Text style={styles.example}>“{currentWord.example}”</Text>

        <View style={styles.chipsRow}>
          <View style={styles.synBox}>
            <Text style={styles.chipHeader}>Synonyms</Text>
            <Text style={styles.chipBody}>{currentWord.synonyms.join(', ')}</Text>
          </View>
          <View style={styles.synBox}>
            <Text style={styles.chipHeader}>Antonyms</Text>
            <Text style={styles.chipBody}>{currentWord.antonyms.join(', ')}</Text>
          </View>
          </View>
        </PastelCard>
      </SwipeFlashcard>

      <View style={styles.navRow}>
        {wordIndex > 0 && (
          <PrimaryButton
            title="Previous"
            variant="secondary"
            onPress={() => setWordIndex(wordIndex - 1)}
            style={styles.halfBtn}
          />
        )}
        <PrimaryButton
          title={wordIndex === words.length - 1 ? 'Start 3-Question Quiz' : 'Next Word'}
          onPress={handleNextWord}
          icon={wordIndex === words.length - 1 ? <CheckCircle2 size={18} color={COLORS.white} /> : null}
          style={styles.halfBtn}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  progressLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    flex: 1,
  },
  switchPackBtn: {
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  switchPackText: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  bar: {
    marginTop: SPACING.sm,
  },
  buddyCenter: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  wordCard: {
    padding: SPACING.xl,
  },
  wordTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  posPill: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  posText: {
    ...TYPOGRAPHY.small,
    color: COLORS.blueAccent,
    textTransform: 'uppercase',
  },
  iconBtn: {
    padding: 6,
  },
  wordTitle: {
    ...TYPOGRAPHY.h1,
    fontSize: 32,
    color: COLORS.primaryText,
    marginTop: SPACING.md,
  },
  phoneticRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  phonetic: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
  },
  speakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueAccent,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  speakText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.white,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#CFE4FA',
    marginVertical: SPACING.lg,
  },
  sectionLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.blueAccent,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  meaning: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
    marginBottom: SPACING.md,
  },
  example: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    fontStyle: 'italic',
    marginBottom: SPACING.lg,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  synBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
  },
  chipHeader: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    marginBottom: 2,
  },
  chipBody: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryText,
  },
  navRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  halfBtn: {
    flex: 1,
  },
  optionsList: {
    gap: SPACING.md,
  },
  optionText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
  },
  nextBtn: {
    marginTop: SPACING.xl,
  },
});
