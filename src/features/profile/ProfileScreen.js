import React from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Award, Check, Flame, Lock, Settings, Share2, Sparkles, Zap } from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import ProgressBar from '../../components/progress/ProgressBar';
import StreakCalendar from '../../components/progress/StreakCalendar';
import COLORS from '../../constants/colors';
import { ATTRIBUTES } from '../../constants/configuration';
import {
  ACHIEVEMENTS_CATALOG,
  BUDDY_ACCESSORIES,
  BUDDY_SCENES,
} from '../../constants/learningData';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';
import { getLevelInfo } from '../../utils/xpCalculator';

export default function ProfileScreen({ navigation }) {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const unlockAndEquipAccessory = useAppStore((s) => s.unlockAndEquipAccessory);
  const unlockAndEquipScene = useAppStore((s) => s.unlockAndEquipScene);
  const levelInfo = getLevelInfo(progress.totalXp);
  const availableXp = Math.max(0, (progress.totalXp || 0) - (progress.spentXp || 0));

  const handleAccessoryPress = async (item) => {
    const res = await unlockAndEquipAccessory(item);
    if (!res?.ok) {
      Alert.alert('Need More XP', `Earn ${item.xpCost - availableXp} more XP to unlock ${item.label}!`);
    }
  };

  const handleScenePress = async (sceneItem) => {
    const res = await unlockAndEquipScene(sceneItem);
    if (!res?.ok) {
      Alert.alert('Need More XP', `Earn ${sceneItem.xpCost - availableXp} more XP to unlock ${sceneItem.label}!`);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Growing every day on RiseUpBuddy! Level ${levelInfo.level} • ${levelInfo.totalXp} XP • ${progress.streak}-day streak!`,
      });
    } catch {
      // Ignore cancel
    }
  };

  return (
    <ScreenWrapper scrollable>
      <View style={styles.topRow}>
        <Text style={styles.title}>Profile</Text>
        <View style={styles.topActions}>
          <Pressable onPress={handleShare} style={styles.iconBtn} accessibilityLabel="Share profile">
            <Share2 size={20} color={COLORS.primaryText} />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            style={styles.iconBtn}
            accessibilityLabel="Settings"
          >
            <Settings size={20} color={COLORS.primaryText} />
          </Pressable>
        </View>
      </View>

      <View style={styles.buddyHeader}>
        <Buddy
          scene="profile"
          expression="happy"
          animation="idle"
          size="md"
          message={`${profile.name || 'Friend'} is Level ${levelInfo.level}!`}
        />
        <Text style={styles.username}>{profile.name || 'Learner'}</Text>
        <Text style={styles.meta}>
          {progress.completedMissionKeys.length} Missions Completed • {progress.savedWordIds.length} Saved Words
        </Text>
      </View>

      {/* Stats Summary */}
      <View style={styles.statsRow}>
        <PastelCard backgroundColor={COLORS.softYellow} borderColor="transparent" style={styles.statCard}>
          <Zap size={20} color={COLORS.yellowAccent} />
          <Text style={styles.statVal}>{levelInfo.totalXp}</Text>
          <Text style={styles.statLabel}>Total XP</Text>
        </PastelCard>
        <PastelCard backgroundColor={COLORS.softPeach} borderColor="transparent" style={styles.statCard}>
          <Flame size={20} color={COLORS.peachAccent} />
          <Text style={styles.statVal}>{progress.streak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </PastelCard>
        <PastelCard backgroundColor={COLORS.softPurple} borderColor="transparent" style={styles.statCard}>
          <Award size={20} color={COLORS.purpleAccent} />
          <Text style={styles.statVal}>{progress.unlockedAchievementIds.length}</Text>
          <Text style={styles.statLabel}>Badges</Text>
        </PastelCard>
      </View>

      {/* Personal Attributes */}
      <Text style={styles.sectionTitle}>Personal Attributes</Text>
      <PastelCard backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
        <View style={styles.attrList}>
          {ATTRIBUTES.map((attr) => {
            const val = progress.attributes?.[attr.key] || 10;
            return (
              <View key={attr.key} style={styles.attrItem}>
                <View style={styles.attrHeader}>
                  <Text style={styles.attrLabel}>{attr.label}</Text>
                  <Text style={[styles.attrVal, { color: attr.color }]}>{val} / 100</Text>
                </View>
                <ProgressBar
                  progress={val / 100}
                  color={attr.color}
                  trackColor={attr.bg}
                  height={8}
                />
              </View>
            );
          })}
        </View>
      </PastelCard>

      {/* 14-Day Streak Calendar */}
      <StreakCalendar
        activeDates={progress.activeDates}
        streak={progress.streak}
        lastActiveDate={progress.lastActiveDate}
        onPress={() => navigation.navigate('StreakCalendar')}
      />

      {/* Buddy Wardrobe & Scenes */}
      <View style={styles.wardrobeHeader}>
        <Text style={styles.sectionTitle}>Buddy Wardrobe & Scenes</Text>
        <View style={styles.walletPill}>
          <Sparkles size={13} color={COLORS.darkGreen} />
          <Text style={styles.walletText}>{availableXp} XP</Text>
        </View>
      </View>

      <Text style={styles.subLabel}>Accessories</Text>
      <View style={styles.wardrobeGrid}>
        {BUDDY_ACCESSORIES.map((item) => {
          const unlocked = (progress.unlockedAccessories || ['scarf-red']).includes(item.id);
          const equipped =
            (item.slot === 'scarf' && (progress.equippedScarf || 'scarf-red') === item.id) ||
            (item.slot === 'hat' && progress.equippedHat === item.id) ||
            (item.slot === 'glasses' && Boolean(progress.equippedGlasses));
          return (
            <PastelCard
              key={item.id}
              backgroundColor={equipped ? COLORS.softGreen : COLORS.white}
              borderColor={equipped ? COLORS.primaryGreen : COLORS.border}
              onPress={() => handleAccessoryPress(item)}
              style={styles.wardrobeCard}
            >
              <View style={styles.wardrobeTop}>
                <View style={[styles.swatchDot, { backgroundColor: item.color }]} />
                {equipped ? (
                  <Check size={15} color={COLORS.darkGreen} />
                ) : !unlocked ? (
                  <Lock size={14} color={COLORS.mutedText} />
                ) : null}
              </View>
              <Text style={styles.wardrobeLabel}>{item.label}</Text>
              <Text style={styles.wardrobeMeta}>
                {equipped ? 'Equipped' : unlocked ? 'Tap to wear' : `${item.xpCost} XP`}
              </Text>
            </PastelCard>
          );
        })}
      </View>

      <Text style={styles.subLabel}>Home Background Scene</Text>
      <View style={styles.wardrobeGrid}>
        {BUDDY_SCENES.map((sc) => {
          const unlocked = (progress.unlockedScenes || ['home', 'profile']).includes(sc.id);
          const equipped = (progress.equippedHomeScene || 'home') === sc.id;
          return (
            <PastelCard
              key={sc.id}
              backgroundColor={equipped ? COLORS.softGreen : sc.bg}
              borderColor={equipped ? COLORS.primaryGreen : COLORS.border}
              onPress={() => handleScenePress(sc)}
              style={styles.wardrobeCard}
            >
              <View style={styles.wardrobeTop}>
                <Text style={styles.wardrobeLabel}>{sc.label}</Text>
                {equipped ? (
                  <Check size={15} color={COLORS.darkGreen} />
                ) : !unlocked ? (
                  <Lock size={14} color={COLORS.mutedText} />
                ) : null}
              </View>
              <Text style={styles.wardrobeMeta}>
                {equipped ? 'Active on Home' : unlocked ? 'Tap to apply' : `${sc.xpCost} XP`}
              </Text>
            </PastelCard>
          );
        })}
      </View>

      {/* Achievements */}
      <Text style={styles.sectionTitle}>Achievements</Text>
      <View style={styles.achGrid}>
        {ACHIEVEMENTS_CATALOG.map((ach) => {
          const unlocked = progress.unlockedAchievementIds.includes(ach.id);
          return (
            <PastelCard
              key={ach.id}
              backgroundColor={unlocked ? ach.color : COLORS.secondaryBackground}
              borderColor={unlocked ? 'transparent' : COLORS.border}
              style={[styles.achCard, !unlocked && styles.achLocked]}
            >
              <Award size={22} color={unlocked ? ach.accent : COLORS.mutedText} />
              <Text style={styles.achTitle}>{ach.title}</Text>
              <Text style={styles.achDesc}>{ach.description}</Text>
            </PastelCard>
          );
        })}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
  },
  topActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buddyHeader: {
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  username: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryText,
    marginTop: SPACING.sm,
  },
  meta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  statVal: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginTop: 4,
  },
  statLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
    marginTop: SPACING.xxl,
    marginBottom: SPACING.md,
  },
  attrList: {
    gap: SPACING.md,
  },
  attrItem: {
    gap: 6,
  },
  attrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  attrLabel: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
  },
  attrVal: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  achGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  achCard: {
    width: '48.5%',
    padding: SPACING.md,
    gap: 4,
  },
  achLocked: {
    opacity: 0.55,
  },
  achTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
    marginTop: 4,
  },
  achDesc: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    fontWeight: '400',
  },
  wardrobeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xxl,
    marginBottom: SPACING.sm,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  walletText: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  subLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    fontWeight: '700',
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  wardrobeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  wardrobeCard: {
    width: '48.5%',
    padding: SPACING.md,
    gap: 4,
  },
  wardrobeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  wardrobeLabel: {
    ...TYPOGRAPHY.title,
    fontSize: 13,
    color: COLORS.primaryText,
  },
  wardrobeMeta: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
  },
});
