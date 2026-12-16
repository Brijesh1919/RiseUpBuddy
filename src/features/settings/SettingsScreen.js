import React from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import PastelCard from '../../components/cards/PastelCard';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import { SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import useAppStore from '../../store/useAppStore';

export default function SettingsScreen() {
  const profile = useAppStore((s) => s.profile);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const signOut = useAppStore((s) => s.signOut);
  const deleteAccount = useAppStore((s) => s.deleteAccount);

  const confirmDelete = () => {
    Alert.alert(
      'Delete Account',
      'This will erase your local progress, XP, and profile. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: deleteAccount },
      ]
    );
  };

  return (
    <ScreenWrapper scrollable>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Account: {profile.email || 'Guest Mode'}</Text>

      <View style={styles.group}>
        <PastelCard backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
          <View style={styles.row}>
            <View style={styles.labelWrap}>
              <Text style={styles.rowTitle}>Daily Buddy Reminders</Text>
              <Text style={styles.rowSub}>Gentle daily nudge to keep your streak</Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
              trackColor={{ true: COLORS.primaryGreen }}
            />
          </View>
        </PastelCard>

        <PastelCard backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
          <View style={styles.row}>
            <View style={styles.labelWrap}>
              <Text style={styles.rowTitle}>Sound & Pronunciation</Text>
              <Text style={styles.rowSub}>Audio effects and word speech</Text>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={(v) => updateSettings({ soundEnabled: v })}
              trackColor={{ true: COLORS.primaryGreen }}
            />
          </View>
        </PastelCard>

        <PastelCard backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
          <View style={styles.row}>
            <View style={styles.labelWrap}>
              <Text style={styles.rowTitle}>Reduce Buddy Animations</Text>
              <Text style={styles.rowSub}>Calm static display for accessibility</Text>
            </View>
            <Switch
              value={settings.reducedMotion}
              onValueChange={(v) => updateSettings({ reducedMotion: v })}
              trackColor={{ true: COLORS.primaryGreen }}
            />
          </View>
        </PastelCard>

        <PastelCard backgroundColor={COLORS.secondaryBackground} borderColor={COLORS.border}>
          <View style={styles.row}>
            <View style={styles.labelWrap}>
              <Text style={styles.rowTitle}>Private Profile</Text>
              <Text style={styles.rowSub}>Hide your rank from global leaderboards</Text>
            </View>
            <Switch
              value={settings.privateProfile}
              onValueChange={(v) => updateSettings({ privateProfile: v })}
              trackColor={{ true: COLORS.primaryGreen }}
            />
          </View>
        </PastelCard>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="Help & About RiseUpBuddy"
          variant="secondary"
          onPress={() =>
            Alert.alert(
              'RiseUpBuddy',
              'Learn something new. Grow a little every day.\nBuddy is here to make daily self-improvement joyful, calm, and rewarding.'
            )
          }
        />
        <PrimaryButton title="Log Out" variant="secondary" onPress={signOut} />
        <PrimaryButton
          title="Delete Account"
          variant="ghost"
          onPress={confirmDelete}
          textStyle={{ color: COLORS.error }}
        />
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
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 4,
    marginBottom: SPACING.xl,
  },
  group: {
    gap: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  labelWrap: {
    flex: 1,
  },
  rowTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.primaryText,
  },
  rowSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  actions: {
    marginTop: SPACING.xxl,
    gap: SPACING.md,
  },
});
