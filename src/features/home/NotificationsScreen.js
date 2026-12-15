import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bell, Sparkles } from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import { SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';

export default function NotificationsScreen() {
  const xpTransactions = useAppStore((s) => s.progress.xpTransactions);

  return (
    <ScreenWrapper scrollable>
      <Text style={styles.title}>Notifications</Text>
      <View style={styles.buddyWrap}>
        <Buddy
          expression="happy"
          animation="idle"
          size="sm"
          message="Here are your latest reminders and XP milestones!"
        />
      </View>

      <View style={styles.list}>
        <PastelCard backgroundColor={COLORS.softGreen} borderColor="#D5ECC8">
          <View style={styles.row}>
            <Bell size={20} color={COLORS.darkGreen} />
            <View style={styles.body}>
              <Text style={styles.itemTitle}>Buddy’s Daily Reminder</Text>
              <Text style={styles.itemSub}>
                5 minutes of learning today keeps your growth momentum alive!
              </Text>
            </View>
          </View>
        </PastelCard>

        {xpTransactions.map((tx) => (
          <PastelCard key={tx.id} backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
            <View style={styles.row}>
              <Sparkles size={20} color={COLORS.yellowAccent} />
              <View style={styles.body}>
                <Text style={styles.itemTitle}>Earned +{tx.amount} XP</Text>
                <Text style={styles.itemSub}>Mission: {tx.missionKey}</Text>
              </View>
            </View>
          </PastelCard>
        ))}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryText,
    marginTop: SPACING.md,
  },
  buddyWrap: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  list: {
    gap: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  body: {
    flex: 1,
  },
  itemTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
  },
  itemSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
});
