import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Ban,
  Check,
  Crown,
  Glasses,
  Lock,
  Palette,
  Shirt,
  Sparkles,
} from 'lucide-react-native';
import Buddy2D from '../../components/buddy/Buddy2D';
import BuddySceneCard from '../../components/buddy/BuddySceneCard';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import { BUDDY_ACCESSORIES, BUDDY_SCENES } from '../../constants/learningData';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';

const CATEGORIES = [
  { key: 'hat', label: 'Hats & Caps', icon: Crown },
  { key: 'glasses', label: 'Glasses', icon: Glasses },
  { key: 'outfit', label: 'Clothes', icon: Shirt },
  { key: 'scarf', label: 'Scarves', icon: Sparkles },
  { key: 'scene', label: 'Scenes', icon: Palette },
];

export default function CustomizeBuddyScreen() {
  const progress = useAppStore((s) => s.progress);
  const unlockAndEquipAccessory = useAppStore((s) => s.unlockAndEquipAccessory);
  const unequipAccessorySlot = useAppStore((s) => s.unequipAccessorySlot);
  const unlockAndEquipScene = useAppStore((s) => s.unlockAndEquipScene);

  const availableXp = Math.max(0, (progress.totalXp || 0) - (progress.spentXp || 0));
  const unlockedAccessories = progress.unlockedAccessories || ['scarf-red'];
  const unlockedScenes = progress.unlockedScenes || ['home', 'profile'];

  const currentEquipped = {
    hat: progress.equippedHat || null,
    glasses:
      progress.equippedGlasses === true
        ? 'glasses-round'
        : progress.equippedGlasses || null,
    outfit: progress.equippedOutfit || null,
    scarf: progress.equippedScarf === undefined ? 'scarf-red' : progress.equippedScarf,
    scene: progress.equippedHomeScene || 'home',
  };

  const [activeTab, setActiveTab] = useState('hat');
  const [previewOverrides, setPreviewOverrides] = useState({});
  const [pendingLockedItem, setPendingLockedItem] = useState(null);

  const liveLook = {
    hat: previewOverrides.hat !== undefined ? previewOverrides.hat : currentEquipped.hat,
    glasses:
      previewOverrides.glasses !== undefined ? previewOverrides.glasses : currentEquipped.glasses,
    outfit:
      previewOverrides.outfit !== undefined ? previewOverrides.outfit : currentEquipped.outfit,
    scarf: previewOverrides.scarf !== undefined ? previewOverrides.scarf : currentEquipped.scarf,
    scene: previewOverrides.scene !== undefined ? previewOverrides.scene : currentEquipped.scene,
  };

  const itemsForTab = useMemo(() => {
    if (activeTab === 'scene') return BUDDY_SCENES;
    return BUDDY_ACCESSORIES.filter((item) => item.slot === activeTab);
  }, [activeTab]);

  const handleSelectAccessory = async (item) => {
    const isUnlocked = unlockedAccessories.includes(item.id);
    if (isUnlocked) {
      setPendingLockedItem(null);
      setPreviewOverrides((prev) => {
        const next = { ...prev };
        delete next[item.slot];
        return next;
      });
      await unlockAndEquipAccessory(item);
      return;
    }

    // Preview locked item live on Buddy
    setPreviewOverrides((prev) => ({ ...prev, [item.slot]: item.id }));
    setPendingLockedItem({ kind: 'accessory', item });
  };

  const handleSelectNone = async (slot) => {
    setPendingLockedItem(null);
    setPreviewOverrides((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
    await unequipAccessorySlot(slot);
  };

  const handleSelectScene = async (sc) => {
    const isUnlocked = unlockedScenes.includes(sc.id);
    if (isUnlocked) {
      setPendingLockedItem(null);
      setPreviewOverrides((prev) => {
        const next = { ...prev };
        delete next.scene;
        return next;
      });
      await unlockAndEquipScene(sc);
      return;
    }

    setPreviewOverrides((prev) => ({ ...prev, scene: sc.id }));
    setPendingLockedItem({ kind: 'scene', item: sc });
  };

  const handleUnlockPending = async () => {
    if (!pendingLockedItem) return;
    const { kind, item } = pendingLockedItem;
    const res =
      kind === 'scene'
        ? await unlockAndEquipScene(item)
        : await unlockAndEquipAccessory(item);

    if (!res?.ok) {
      Alert.alert(
        'Need More XP',
        `Earn ${item.xpCost - availableXp} more XP from missions or challenges to unlock ${item.label}!`
      );
      return;
    }

    setPendingLockedItem(null);
    setPreviewOverrides({});
  };

  const switchTab = (tabKey) => {
    setActiveTab(tabKey);
    setPendingLockedItem(null);
    setPreviewOverrides({});
  };

  return (
    <ScreenWrapper edges={['left', 'right', 'bottom']}>
      {/* Live Avatar Stage */}
      <View style={styles.stageContainer}>
        <BuddySceneCard scene={liveLook.scene} style={styles.sceneCard}>
          <View style={styles.walletOverlay}>
            <View style={styles.walletPill}>
              <Sparkles size={13} color={COLORS.darkGreen} />
              <Text style={styles.walletText}>{availableXp} XP</Text>
            </View>
            {Boolean(pendingLockedItem) && (
              <View style={styles.previewBadge}>
                <Text style={styles.previewBadgeText}>Previewing</Text>
              </View>
            )}
          </View>

          <Buddy2D
            expression={pendingLockedItem ? 'excited' : 'happy'}
            animation="idle"
            size="lg"
            equippedScarf={liveLook.scarf}
            equippedHat={liveLook.hat}
            equippedGlasses={liveLook.glasses}
            equippedOutfit={liveLook.outfit}
          />
        </BuddySceneCard>
      </View>

      {/* Snapchat-style Category Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeTab === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => switchTab(cat.key)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Icon size={16} color={active ? COLORS.white : COLORS.secondaryText} />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Item Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridScroll}
      >
        <View style={styles.grid}>
          {activeTab !== 'scene' && (
            <PastelCard
              backgroundColor={!liveLook[activeTab] ? COLORS.softGreen : COLORS.secondaryBackground}
              borderColor={!liveLook[activeTab] ? COLORS.primaryGreen : COLORS.border}
              onPress={() => handleSelectNone(activeTab)}
              style={styles.itemCard}
            >
              <View style={styles.itemTop}>
                <Ban size={18} color={COLORS.secondaryText} />
                {!liveLook[activeTab] && <Check size={15} color={COLORS.darkGreen} />}
              </View>
              <Text style={styles.itemLabel}>None</Text>
              <Text style={styles.itemMeta}>Remove</Text>
            </PastelCard>
          )}

          {activeTab === 'scene'
            ? itemsForTab.map((sc) => {
                const unlocked = unlockedScenes.includes(sc.id);
                const equipped = currentEquipped.scene === sc.id;
                const previewing = liveLook.scene === sc.id && !equipped;
                return (
                  <PastelCard
                    key={sc.id}
                    backgroundColor={
                      equipped ? COLORS.softGreen : previewing ? COLORS.softYellow : sc.bg
                    }
                    borderColor={
                      equipped
                        ? COLORS.primaryGreen
                        : previewing
                        ? COLORS.yellowAccent
                        : COLORS.border
                    }
                    onPress={() => handleSelectScene(sc)}
                    style={styles.itemCard}
                  >
                    <View style={styles.itemTop}>
                      <View style={[styles.swatch, { backgroundColor: sc.bg, borderWidth: 1, borderColor: COLORS.border }]} />
                      {equipped ? (
                        <Check size={15} color={COLORS.darkGreen} />
                      ) : !unlocked ? (
                        <Lock size={14} color={COLORS.mutedText} />
                      ) : null}
                    </View>
                    <Text style={styles.itemLabel}>{sc.label}</Text>
                    <Text style={styles.itemMeta}>
                      {equipped ? 'Active' : unlocked ? 'Owned' : `${sc.xpCost} XP`}
                    </Text>
                  </PastelCard>
                );
              })
            : itemsForTab.map((item) => {
                const unlocked = unlockedAccessories.includes(item.id);
                const equipped = currentEquipped[item.slot] === item.id;
                const previewing = liveLook[item.slot] === item.id && !equipped;
                return (
                  <PastelCard
                    key={item.id}
                    backgroundColor={
                      equipped ? COLORS.softGreen : previewing ? COLORS.softYellow : COLORS.white
                    }
                    borderColor={
                      equipped
                        ? COLORS.primaryGreen
                        : previewing
                        ? COLORS.yellowAccent
                        : COLORS.border
                    }
                    onPress={() => handleSelectAccessory(item)}
                    style={styles.itemCard}
                  >
                    <View style={styles.itemTop}>
                      <View style={[styles.swatch, { backgroundColor: item.color }]} />
                      {equipped ? (
                        <Check size={15} color={COLORS.darkGreen} />
                      ) : !unlocked ? (
                        <Lock size={14} color={COLORS.mutedText} />
                      ) : null}
                    </View>
                    <Text style={styles.itemLabel}>{item.label}</Text>
                    <Text style={styles.itemMeta}>
                      {equipped ? 'Equipped' : unlocked ? 'Owned' : `${item.xpCost} XP`}
                    </Text>
                  </PastelCard>
                );
              })}
        </View>
      </ScrollView>

      {/* Bottom Unlock CTA when previewing a locked item */}
      {Boolean(pendingLockedItem) && (
        <View style={styles.unlockBar}>
          <PrimaryButton
            title={`Unlock & Equip ${pendingLockedItem.item.label} • ${pendingLockedItem.item.xpCost} XP`}
            onPress={handleUnlockPending}
          />
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  stageContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  sceneCard: {
    paddingVertical: SPACING.md,
  },
  walletOverlay: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    gap: 5,
    ...SHADOWS.card,
  },
  walletText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  previewBadge: {
    backgroundColor: COLORS.softYellow,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  previewBadgeText: {
    ...TYPOGRAPHY.small,
    color: COLORS.yellowAccent,
  },
  tabsWrapper: {
    marginTop: SPACING.md,
  },
  tabsScroll: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  tabPillActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  tabText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    fontWeight: '700',
  },
  tabTextActive: {
    color: COLORS.white,
  },
  gridScroll: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxxl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  itemCard: {
    width: '31.5%',
    padding: SPACING.md,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: RADIUS.full,
  },
  itemLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryText,
    fontWeight: '700',
  },
  itemMeta: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  unlockBar: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
