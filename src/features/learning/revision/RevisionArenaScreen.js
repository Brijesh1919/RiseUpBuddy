import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RotateCcw } from 'lucide-react-native';
import Buddy from '../../../components/buddy/Buddy';
import PrimaryButton from '../../../components/buttons/PrimaryButton';
import PastelCard from '../../../components/cards/PastelCard';
import SwipeFlashcard from '../../../components/cards/SwipeFlashcard';
import ScreenWrapper from '../../../components/common/ScreenWrapper';
import COLORS from '../../../constants/colors';
import { VOCABULARY_PACKS } from '../../../constants/learningData';
import { SPACING } from '../../../constants/spacing';
import TYPOGRAPHY from '../../../constants/typography';
import { playSound } from '../../../services/sound/soundEffects';
import useAppStore from '../../../store/useAppStore';
import { isCardDue } from '../../../utils/spacedRepetition';

export default function RevisionArenaScreen({ navigation }) {
  const revisionCards = useAppStore((s) => s.progress.revisionCards);
  const recordRevisionReview = useAppStore((s) => s.recordRevisionReview);
  const awardActivityCompletion = useAppStore((s) => s.awardActivityCompletion);

  const allWords = useMemo(() => VOCABULARY_PACKS.flatMap((p) => p.words), []);
  const dueWords = useMemo(
    () => allWords.filter((w) => isCardDue(revisionCards[w.id])),
    [allWords, revisionCards]
  );

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const currentCard = dueWords[index];

  const handleRate = async (quality) => {
    if (!currentCard) return;
    playSound(quality >= 3 ? 'correct' : 'wrong');
    await recordRevisionReview(currentCard.id, quality);
    const nextReviewed = reviewedCount + 1;
    setReviewedCount(nextReviewed);
    setFlipped(false);

    if (index < dueWords.length - 1 && nextReviewed < 5) {
      setIndex(index + 1);
    } else {
      await awardActivityCompletion({
        missionKey: 'revision-arena',
        xpAmount: 35,
        practiceBonusXp: 15,
        attribute: 'knowledge',
        attributeBoost: 6,
        title: 'Revision Complete!',
        subtitle: `You reviewed ${nextReviewed} spaced-repetition cards!`,
      });
      navigation.goBack();
    }
  };

  if (!currentCard) {
    return (
      <ScreenWrapper scrollable>
        <View style={styles.emptyWrap}>
          <Buddy
            expression="happy"
            animation="idle"
            size="lg"
            message="All caught up! No cards are due for review right now."
          />
          <PrimaryButton
            title="Back to Missions"
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable>
      <Text style={styles.header}>
        Revision Arena • Card {index + 1} of {Math.min(5, dueWords.length)}
      </Text>

      <View style={styles.buddyWrap}>
        <Buddy
          scene="learning"
          expression="teaching"
          animation="idle"
          size="sm"
          message={
            flipped
              ? 'How well did you remember this word?'
              : 'Try recalling the meaning, then tap the card to flip!'
          }
        />
      </View>

      <SwipeFlashcard
        onSwipeLeft={() => handleRate(2)}
        onSwipeRight={() => handleRate(5)}
        leftHint="Review Again →"
        rightHint="← Got It!"
      >
        <PastelCard
          backgroundColor={flipped ? COLORS.softGreen : COLORS.softBlue}
          borderColor={flipped ? COLORS.primaryGreen : '#CFE4FA'}
          onPress={() => setFlipped(!flipped)}
          style={styles.flashcard}
        >
        <Text style={styles.cardWord}>{currentCard.word}</Text>
        <Text style={styles.cardPhonetic}>{currentCard.phonetic}</Text>

        {flipped ? (
          <View style={styles.answerBox}>
            <Text style={styles.meaning}>{currentCard.meaning}</Text>
            <Text style={styles.example}>“{currentCard.example}”</Text>
          </View>
        ) : (
          <View style={styles.tapHint}>
            <RotateCcw size={16} color={COLORS.blueAccent} />
            <Text style={styles.tapHintText}>Tap to reveal meaning</Text>
          </View>
        )}
        </PastelCard>
      </SwipeFlashcard>

      {flipped && (
        <View style={styles.ratingRow}>
          <PrimaryButton
            title="Hard (1d)"
            variant="secondary"
            onPress={() => handleRate(1)}
            style={styles.rateBtn}
          />
          <PrimaryButton
            title="Good (3d)"
            onPress={() => handleRate(3)}
            style={styles.rateBtn}
          />
          <PrimaryButton
            title="Easy (5d)"
            onPress={() => handleRate(5)}
            style={styles.rateBtn}
          />
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: SPACING.md,
  },
  buddyWrap: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  flashcard: {
    minHeight: 240,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xxl,
  },
  cardWord: {
    ...TYPOGRAPHY.h1,
    fontSize: 32,
    color: COLORS.primaryText,
  },
  cardPhonetic: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.xl,
  },
  tapHintText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.blueAccent,
    fontWeight: '700',
  },
  answerBox: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  meaning: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
    textAlign: 'center',
  },
  example: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
  },
  rateBtn: {
    flex: 1,
    paddingHorizontal: SPACING.sm,
  },
  emptyWrap: {
    alignItems: 'center',
    marginTop: SPACING.xxxl,
    gap: SPACING.xl,
  },
  backBtn: {
    width: '100%',
  },
});
