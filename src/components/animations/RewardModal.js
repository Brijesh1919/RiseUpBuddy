import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Award, Sparkles, Zap } from 'lucide-react-native';
import COLORS from '../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import Buddy from '../buddy/Buddy';
import PrimaryButton from '../buttons/PrimaryButton';

export default function RewardModal({
  visible,
  xpEarned = 0,
  leveledUp = false,
  newLevel = 1,
  unlockedAchievements = [],
  title = 'Awesome job!',
  subtitle = 'You grew 1% better today!',
  onClose,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Buddy
            expression="excited"
            animation={leveledUp ? 'levelUp' : 'celebrate'}
            size="lg"
            message={leveledUp ? `Woohoo! Level ${newLevel} unlocked!` : subtitle}
          />

          <Text style={styles.title}>{title}</Text>

          {xpEarned > 0 && (
            <View style={styles.xpPill}>
              <Zap size={18} color={COLORS.yellowAccent} fill={COLORS.yellowAccent} />
              <Text style={styles.xpText}>+{xpEarned} XP</Text>
            </View>
          )}

          {leveledUp && (
            <View style={styles.levelBanner}>
              <Sparkles size={18} color={COLORS.darkGreen} />
              <Text style={styles.levelText}>Reached Level {newLevel}!</Text>
            </View>
          )}

          {unlockedAchievements.length > 0 && (
            <View style={styles.achContainer}>
              {unlockedAchievements.map((ach) => (
                <View key={ach.id} style={styles.achRow}>
                  <Award size={18} color={COLORS.purpleAccent} />
                  <Text style={styles.achText}>Badge Unlocked: {ach.title}</Text>
                </View>
              ))}
            </View>
          )}

          <PrimaryButton title="Continue" onPress={onClose} style={styles.button} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 40, 36, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    ...SHADOWS.elevated,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryText,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softYellow,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.md,
  },
  xpText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.yellowAccent,
    marginLeft: SPACING.xs,
  },
  levelBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
    marginTop: SPACING.md,
  },
  levelText: {
    ...TYPOGRAPHY.title,
    color: COLORS.darkGreen,
    marginLeft: SPACING.xs,
  },
  achContainer: {
    width: '100%',
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  achRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.softPurple,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
  },
  achText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.purpleAccent,
    fontWeight: '700',
    marginLeft: SPACING.xs,
  },
  button: {
    width: '100%',
    marginTop: SPACING.xl,
  },
});
