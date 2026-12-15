import React, { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Flame, Search, Share2, Trophy, UserPlus } from 'lucide-react-native';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import { SAMPLE_LEADERBOARD } from '../../constants/learningData';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';
import { getLevelInfo } from '../../utils/xpCalculator';

export default function RanksScreen() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const social = useAppStore((s) => s.social);
  const addFriend = useAppStore((s) => s.addFriend);

  const [tab, setTab] = useState('global'); // 'global' | 'friends' | 'weekly'
  const [searchQuery, setSearchQuery] = useState('');

  const myLevel = getLevelInfo(progress.totalXp).level;

  const entries = useMemo(() => {
    const me = {
      id: 'me',
      name: `${profile.name || 'You'} (You)`,
      level: myLevel,
      xp: progress.totalXp,
      streak: progress.streak,
      isFriend: true,
      isMe: true,
    };

    const baseList =
      tab === 'friends'
        ? social.friends
        : SAMPLE_LEADERBOARD.map((u) => ({
            ...u,
            xp: tab === 'weekly' ? Math.round(u.xp * 0.35) : u.xp,
          }));

    const combined = [
      ...baseList,
      {
        ...me,
        xp:
          tab === 'weekly'
            ? (progress.weeklyXp || []).reduce((a, b) => a + b, 0)
            : progress.totalXp,
      },
    ];

    return combined
      .filter((item) =>
        item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
      .sort((a, b) => b.xp - a.xp);
  }, [tab, searchQuery, profile.name, myLevel, progress.totalXp, progress.streak, progress.weeklyXp, social.friends]);

  const handleShareRank = async () => {
    try {
      await Share.share({
        message: `I'm Level ${myLevel} with ${progress.totalXp} XP and a ${progress.streak}-day streak on 1% Better with Buddy!`,
      });
    } catch {
      // Ignore user cancel
    }
  };

  return (
    <ScreenWrapper scrollable>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Ranks & Friends</Text>
          <Text style={styles.subtitle}>Friendly learning momentum together</Text>
        </View>
        <Pressable onPress={handleShareRank} style={styles.shareBtn} accessibilityLabel="Share progress">
          <Share2 size={20} color={COLORS.darkGreen} />
        </Pressable>
      </View>

      {/* Weekly Community Challenge */}
      <PastelCard backgroundColor={COLORS.softYellow} borderColor="#F5E1A4" style={styles.weeklyCard}>
        <View style={styles.weeklyRow}>
          <Trophy size={24} color={COLORS.yellowAccent} />
          <View style={styles.weeklyBody}>
            <Text style={styles.weeklyTitle}>Weekly Friendly Challenge</Text>
            <Text style={styles.weeklySub}>Complete 5 missions this week • {progress.todayActivitiesCount}/5</Text>
          </View>
        </View>
      </PastelCard>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {[
          { key: 'global', label: 'Global' },
          { key: 'friends', label: 'Friends' },
          { key: 'weekly', label: 'Weekly' },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Search size={18} color={COLORS.secondaryText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search learners or friends..."
          placeholderTextColor={COLORS.mutedText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Leaderboard List */}
      <View style={styles.list}>
        {entries.map((item, idx) => {
          const isFriendAlready = social.friends.some((f) => f.id === item.id);
          return (
            <PastelCard
              key={item.id}
              backgroundColor={item.isMe ? COLORS.softGreen : COLORS.background}
              borderColor={item.isMe ? COLORS.primaryGreen : COLORS.border}
              style={styles.rankCard}
            >
              <View style={styles.rankRow}>
                <Text style={styles.rankNum}>#{idx + 1}</Text>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.userMeta}>
                    Lvl {item.level} • {item.xp} XP
                  </Text>
                </View>
                <View style={styles.rightMeta}>
                  <View style={styles.streakTag}>
                    <Flame size={14} color={COLORS.peachAccent} />
                    <Text style={styles.streakVal}>{item.streak}</Text>
                  </View>
                  {!item.isMe && !isFriendAlready && (
                    <Pressable onPress={() => addFriend(item)} style={styles.addBtn}>
                      <UserPlus size={16} color={COLORS.darkGreen} />
                    </Pressable>
                  )}
                </View>
              </View>
            </PastelCard>
          );
        })}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  shareBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyCard: {
    marginTop: SPACING.lg,
  },
  weeklyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  weeklyBody: {
    flex: 1,
  },
  weeklyTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
  },
  weeklySub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.secondaryBackground,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginTop: SPACING.lg,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.primaryGreen,
  },
  tabText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 46,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.primaryText,
  },
  list: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  rankCard: {
    paddingVertical: SPACING.md,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  rankNum: {
    ...TYPOGRAPHY.title,
    color: COLORS.secondaryText,
    width: 28,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...TYPOGRAPHY.title,
    color: COLORS.blueAccent,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
  },
  userMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
  },
  rightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  streakTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.softPeach,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  streakVal: {
    ...TYPOGRAPHY.small,
    color: COLORS.peachAccent,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
