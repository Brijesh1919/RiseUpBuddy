import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronLeft, ChevronRight, Flame, Sparkles } from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';
import { getLocalDateKey } from '../../utils/xpCalculator';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function StreakCalendarScreen() {
  const progress = useAppStore((s) => s.progress);
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => getLocalDateKey(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const activeSet = useMemo(() => {
    const set = new Set(progress.activeDates || []);
    if (progress.lastActiveDate) set.add(progress.lastActiveDate);
    Object.keys(progress.dailyLog || {}).forEach((k) => set.add(k));
    return set;
  }, [progress.activeDates, progress.lastActiveDate, progress.dailyLog]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startWeekday; i += 1) {
      cells.push({ empty: true, key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(viewYear, viewMonth, day);
      const key = getLocalDateKey(d);
      cells.push({
        empty: false,
        day,
        key,
        isToday: key === todayKey,
        isDone: activeSet.has(key),
      });
    }
    return cells;
  }, [viewYear, viewMonth, todayKey, activeSet]);

  const monthStats = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    let activeDays = 0;
    let monthXp = 0;
    activeSet.forEach((k) => {
      if (k.startsWith(prefix)) activeDays += 1;
    });
    Object.entries(progress.dailyLog || {}).forEach(([k, entry]) => {
      if (k.startsWith(prefix)) monthXp += entry?.xp || 0;
    });
    return { activeDays, monthXp };
  }, [viewYear, viewMonth, activeSet, progress.dailyLog]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedEntry = progress.dailyLog?.[selectedKey] || null;
  const selectedIsDone = activeSet.has(selectedKey);

  return (
    <ScreenWrapper scrollable>
      {/* Month Switcher */}
      <View style={styles.monthBar}>
        <Pressable onPress={goPrevMonth} style={styles.navBtn} accessibilityLabel="Previous month">
          <ChevronLeft size={20} color={COLORS.primaryText} />
        </Pressable>
        <Text style={styles.monthTitle}>
          {MONTHS[viewMonth]} {viewYear}
        </Text>
        <Pressable onPress={goNextMonth} style={styles.navBtn} accessibilityLabel="Next month">
          <ChevronRight size={20} color={COLORS.primaryText} />
        </Pressable>
      </View>

      {/* Monthly Summary Strip */}
      <View style={styles.statsRow}>
        <PastelCard backgroundColor={COLORS.softPeach} borderColor="transparent" style={styles.statCard}>
          <Flame size={18} color={COLORS.peachAccent} />
          <Text style={styles.statVal}>{progress.streak}d</Text>
          <Text style={styles.statLabel}>Current Streak</Text>
        </PastelCard>
        <PastelCard backgroundColor={COLORS.softGreen} borderColor="transparent" style={styles.statCard}>
          <Check size={18} color={COLORS.darkGreen} />
          <Text style={styles.statVal}>{monthStats.activeDays}</Text>
          <Text style={styles.statLabel}>Active Days</Text>
        </PastelCard>
        <PastelCard backgroundColor={COLORS.softYellow} borderColor="transparent" style={styles.statCard}>
          <Sparkles size={18} color={COLORS.yellowAccent} />
          <Text style={styles.statVal}>{monthStats.monthXp}</Text>
          <Text style={styles.statLabel}>Month XP</Text>
        </PastelCard>
      </View>

      {/* Full Month Grid */}
      <PastelCard backgroundColor={COLORS.white} borderColor={COLORS.border} style={styles.calendarCard}>
        <View style={styles.weekHeader}>
          {WEEKDAYS.map((w) => (
            <Text key={w} style={styles.weekLabel}>
              {w}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {calendarCells.map((cell) => {
            if (cell.empty) {
              return <View key={cell.key} style={styles.cell} />;
            }
            const isSelected = cell.key === selectedKey;
            return (
              <Pressable
                key={cell.key}
                onPress={() => setSelectedKey(cell.key)}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.dayCircle,
                    cell.isDone && styles.dayCircleDone,
                    cell.isToday && !cell.isDone && styles.dayCircleToday,
                    isSelected && styles.dayCircleSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      cell.isDone && styles.dayTextDone,
                      cell.isToday && !cell.isDone && styles.dayTextToday,
                    ]}
                  >
                    {cell.day}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </PastelCard>

      {/* Selected Day Activity Details */}
      <PastelCard backgroundColor={COLORS.softBlue} borderColor="#CFE4FA" style={styles.detailCard}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailDate}>{selectedKey}</Text>
          {selectedEntry?.xp > 0 && (
            <View style={styles.xpBadge}>
              <Text style={styles.xpBadgeText}>+{selectedEntry.xp} XP</Text>
            </View>
          )}
        </View>

        {selectedEntry?.items?.length ? (
          <View style={styles.activityList}>
            {selectedEntry.items.map((item, idx) => (
              <View key={`${item}-${idx}`} style={styles.activityRow}>
                <View style={styles.checkDot}>
                  <Check size={12} color={COLORS.white} strokeWidth={3} />
                </View>
                <Text style={styles.activityText}>{item}</Text>
              </View>
            ))}
          </View>
        ) : selectedIsDone ? (
          <Text style={styles.emptyText}>
            Active growth day logged! Keep your streak shining with Buddy.
          </Text>
        ) : (
          <View style={styles.restWrap}>
            <Buddy
              expression="encouraging"
              animation="idle"
              size="sm"
              message="Rest day — every streak starts with 1%!"
            />
          </View>
        )}
      </PastelCard>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryText,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    gap: 2,
  },
  statVal: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  statLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    textAlign: 'center',
  },
  calendarCard: {
    padding: SPACING.md,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  weekLabel: {
    width: '14.28%',
    textAlign: 'center',
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: SPACING.sm,
  },
  cell: {
    width: '14.28%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondaryBackground,
  },
  dayCircleDone: {
    backgroundColor: COLORS.primaryGreen,
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: COLORS.darkGreen,
  },
  dayCircleSelected: {
    borderWidth: 2.5,
    borderColor: COLORS.primaryText,
  },
  dayText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  dayTextDone: {
    color: COLORS.white,
  },
  dayTextToday: {
    color: COLORS.darkGreen,
  },
  detailCard: {
    marginTop: SPACING.md,
    marginBottom: SPACING.xxl,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  detailDate: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryText,
  },
  xpBadge: {
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  xpBadgeText: {
    ...TYPOGRAPHY.small,
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  activityList: {
    gap: SPACING.sm,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primaryGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
    flex: 1,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
  },
  restWrap: {
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
});
