import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Brain, Check, Hash, Sparkles } from 'lucide-react-native';
import Buddy from '../../../components/buddy/Buddy';
import PrimaryButton from '../../../components/buttons/PrimaryButton';
import PastelCard from '../../../components/cards/PastelCard';
import ScreenWrapper from '../../../components/common/ScreenWrapper';
import COLORS from '../../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../../constants/spacing';
import TYPOGRAPHY from '../../../constants/typography';
import useAppStore from '../../../store/useAppStore';

const CARD_SYMBOLS = ['🌱', '⭐', '📚', '🧠', '🔥', '🎯'];

function createShuffledDeck() {
  const doubled = [...CARD_SYMBOLS, ...CARD_SYMBOLS].map((symbol, idx) => ({
    id: idx,
    symbol,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export default function MemoryChallengeScreen({ navigation }) {
  const awardActivityCompletion = useAppStore((s) => s.awardActivityCompletion);

  const [mode, setMode] = useState('menu'); // 'menu' | 'cards' | 'sequence'
  const [cards, setCards] = useState(createShuffledDeck);
  const [flippedIds, setFlippedIds] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  // Number Sequence state
  const [sequence, setSequence] = useState('48291');
  const [seqPhase, setSeqPhase] = useState('memorize'); // 'memorize' | 'recall'
  const [seqInput, setSeqInput] = useState('');
  const [seqRound, setSeqRound] = useState(1);

  useEffect(() => {
    if (mode !== 'cards') return undefined;
    const allMatched = cards.every((c) => c.matched);
    if (allMatched) return undefined;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [mode, cards]);

  const startCardGame = () => {
    setCards(createShuffledDeck());
    setFlippedIds([]);
    setAttempts(0);
    setElapsedSec(0);
    setIsLocked(false);
    setMode('cards');
  };

  const handleFlipCard = (card) => {
    if (isLocked || card.matched || flippedIds.includes(card.id)) return;
    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setAttempts((a) => a + 1);
      const [firstId, secondId] = nextFlipped;
      const firstCard = cards.find((c) => c.id === firstId);
      const secondCard = cards.find((c) => c.id === secondId);

      if (firstCard.symbol === secondCard.symbol) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
          )
        );
        setFlippedIds([]);
      } else {
        setIsLocked(true);
        setTimeout(() => {
          setFlippedIds([]);
          setIsLocked(false);
        }, 650);
      }
    }
  };

  const finishCardGame = async () => {
    const accuracy = attempts > 0 ? Math.min(100, Math.round((6 / attempts) * 100)) : 100;
    await awardActivityCompletion({
      missionKey: 'memory-cards',
      xpAmount: 50,
      attribute: 'focus',
      attributeBoost: 10,
      title: 'Memory Cards Cleared!',
      subtitle: `${accuracy}% accuracy in ${elapsedSec}s (${attempts} moves).`,
      achievementHint: 'ach-memory-ace',
    });
    setMode('menu');
    navigation.goBack();
  };

  const startSequenceGame = () => {
    const digits = Array.from({ length: 5 }, () => Math.floor(Math.random() * 10)).join('');
    setSequence(digits);
    setSeqPhase('memorize');
    setSeqInput('');
    setSeqRound(1);
    setMode('sequence');
  };

  const handleCheckSequence = async () => {
    if (seqInput.trim() === sequence) {
      if (seqRound < 2) {
        const nextDigits = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('');
        setSequence(nextDigits);
        setSeqRound(2);
        setSeqPhase('memorize');
        setSeqInput('');
      } else {
        await awardActivityCompletion({
          missionKey: 'memory-sequence',
          xpAmount: 50,
          attribute: 'focus',
          attributeBoost: 10,
          title: 'Sharp Recall!',
          subtitle: 'You nailed both number sequences!',
          achievementHint: 'ach-memory-ace',
        });
        setMode('menu');
        navigation.goBack();
      }
    } else {
      setSeqInput('');
      setSeqPhase('memorize');
    }
  };

  if (mode === 'menu') {
    return (
      <ScreenWrapper scrollable>
        <Text style={styles.title}>Memory Challenge</Text>
        <Text style={styles.subtitle}>Train working memory, pattern recognition & speed</Text>

        <View style={styles.buddyWrap}>
          <Buddy
            expression="excited"
            animation="idle"
            size="sm"
            message="Pick a brain game to sharpen your recall!"
          />
        </View>

        <View style={styles.menuList}>
          <PastelCard backgroundColor={COLORS.softPeach} borderColor="transparent" onPress={startCardGame}>
            <View style={styles.menuRow}>
              <View style={styles.menuIcon}>
                <Brain size={24} color={COLORS.peachAccent} />
              </View>
              <View style={styles.menuBody}>
                <Text style={styles.menuTitle}>Memory Card Pairs</Text>
                <Text style={styles.menuDesc}>Match all 6 pairs with minimal moves • +50 XP</Text>
              </View>
            </View>
          </PastelCard>

          <PastelCard backgroundColor={COLORS.softPurple} borderColor="transparent" onPress={startSequenceGame}>
            <View style={styles.menuRow}>
              <View style={styles.menuIcon}>
                <Hash size={24} color={COLORS.purpleAccent} />
              </View>
              <View style={styles.menuBody}>
                <Text style={styles.menuTitle}>Number Sequence Recall</Text>
                <Text style={styles.menuDesc}>Memorize & type back 5–6 digit sequences • +50 XP</Text>
              </View>
            </View>
          </PastelCard>
        </View>
      </ScreenWrapper>
    );
  }

  if (mode === 'cards') {
    const allMatched = cards.every((c) => c.matched);
    return (
      <ScreenWrapper scrollable>
        <View style={styles.statsBar}>
          <Text style={styles.statText}>Moves: {attempts}</Text>
          <Text style={styles.statText}>Time: {elapsedSec}s</Text>
        </View>

        <View style={styles.grid}>
          {cards.map((card) => {
            const revealed = card.matched || flippedIds.includes(card.id);
            return (
              <Pressable
                key={card.id}
                onPress={() => handleFlipCard(card)}
                style={[
                  styles.memoryTile,
                  revealed && styles.memoryTileRevealed,
                  card.matched && styles.memoryTileMatched,
                ]}
              >
                <Text style={styles.tileText}>{revealed ? card.symbol : '?'}</Text>
              </Pressable>
            );
          })}
        </View>

        {allMatched && (
          <View style={styles.winBox}>
            <Buddy
              expression="excited"
              animation="celebrate"
              size="sm"
              message={`Awesome! Cleared in ${attempts} moves and ${elapsedSec}s!`}
            />
            <PrimaryButton
              title="Claim +50 XP"
              onPress={finishCardGame}
              icon={<Sparkles size={18} color={COLORS.white} />}
              style={styles.claimBtn}
            />
          </View>
        )}
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper scrollable keyboardAware>
      <Text style={styles.seqHeader}>Round {seqRound} of 2 • Number Recall</Text>
      <View style={styles.buddyWrap}>
        <Buddy
          expression={seqPhase === 'memorize' ? 'teaching' : 'thinking'}
          animation="idle"
          size="sm"
          message={
            seqPhase === 'memorize'
              ? 'Memorize these digits, then tap Ready!'
              : 'Type the exact number sequence you saw!'
          }
        />
      </View>

      {seqPhase === 'memorize' ? (
        <PastelCard backgroundColor={COLORS.softPurple} borderColor="transparent" style={styles.seqCard}>
          <Text style={styles.seqDigits}>{sequence}</Text>
          <PrimaryButton
            title="I’m Ready to Recall"
            onPress={() => setSeqPhase('recall')}
            style={styles.seqBtn}
          />
        </PastelCard>
      ) : (
        <View style={styles.recallBox}>
          <TextInput
            style={styles.seqInput}
            keyboardType="number-pad"
            value={seqInput}
            onChangeText={setSeqInput}
            placeholder="Enter digits..."
            placeholderTextColor={COLORS.mutedText}
            maxLength={sequence.length}
            autoFocus
          />
          <PrimaryButton
            title="Submit Sequence"
            onPress={handleCheckSequence}
            icon={<Check size={18} color={COLORS.white} />}
          />
        </View>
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
  menuList: {
    gap: SPACING.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBody: {
    flex: 1,
  },
  menuTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  menuDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.secondaryBackground,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statText: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  memoryTile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.softGreen,
    borderWidth: 2,
    borderColor: COLORS.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  memoryTileRevealed: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.blueAccent,
  },
  memoryTileMatched: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.yellowAccent,
  },
  tileText: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  winBox: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  claimBtn: {
    width: '100%',
    marginTop: SPACING.md,
  },
  seqHeader: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: SPACING.md,
  },
  seqCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  seqDigits: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 6,
    color: COLORS.purpleAccent,
    marginBottom: SPACING.xl,
  },
  seqBtn: {
    width: '100%',
  },
  recallBox: {
    gap: SPACING.md,
  },
  seqInput: {
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 4,
    textAlign: 'center',
    color: COLORS.primaryText,
  },
});
