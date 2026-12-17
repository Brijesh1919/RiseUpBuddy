import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Check, Flame } from 'lucide-react-native';
import COLORS from '../../constants/colors';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import { getLocalDateKey } from '../../utils/xpCalculator';
import PastelCard from '../cards/PastelCard';

const WEEKDAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/**
 * 14-day visual habit streak calendar showing active growth days.
 */
export default function StreakCalendar({
  activeDates = [],
  streak = 1,
  lastActiveDate = null,
  onPress,
}) {
  const days = useMemo(() => {
    const activeSet = new Set(activeDates || []);
    if (lastActiveDate) activeSet.add(lastActiveDate);

    const today = new Date();
    const todayKey = getLocalDateKey(today);
    const list = [];

    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      list.push({
        key,
        dayNum: d.getDate(),
        weekday: WEEKDAY_SHORT[d.getDay()],
        isToday: key === todayKey,
        isDone: activeSet.has(key),
      });
    }
    return list;
  }, [activeDates, lastActiveDate]);

  return (
    <PastelCard
      backgroundColor={COLORS.white}
      borderColor={COLORS.border}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Flame size={18} color={COLORS.peachAccent} />
          <Text style={styles.title}>14-Day Streak</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.streakPill}>
            <Text style={styles.streakText}>{streak}d</Text>
          </View>
          {Boolean(onPress) && <Text style={styles.viewFullText}>Full →</Text>}
        </View>
      </View>

      <View style={styles.grid}>
        {days.map((item) => (
          <View key={item.key} style={styles.dayCol}>
            <Text style={styles.weekday}>{item.weekday}</Text>
            <View
              style={[
                styles.circle,
                item.isDone && styles.circleDone,
                item.isToday && !item.isDone && styles.circleToday,
              ]}
            >
              {item.isDone ? (
                <Check size={14} color={COLORS.white} strokeWidth={3} />
              ) : (
                <Text style={[styles.dayNum, item.isToday && styles.dayNumToday]}>
                  {item.dayNum}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </PastelCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  viewFullText: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  streakPill: {
    backgroundColor: COLORS.softPeach,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  streakText: {
    ...TYPOGRAPHY.small,
    color: COLORS.peachAccent,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: SPACING.sm,
  },
  dayCol: {
    width: '13.5%',
    alignItems: 'center',
    gap: 4,
  },
  weekday: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    fontSize: 11,
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDone: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  circleToday: {
    borderColor: COLORS.darkGreen,
    borderWidth: 2,
  },
  dayNum: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  dayNumToday: {
    color: COLORS.darkGreen,
  },
});
