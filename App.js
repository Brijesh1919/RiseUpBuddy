import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import RewardModal from './src/components/animations/RewardModal';
import COLORS from './src/constants/colors';
import useAppStore from './src/store/useAppStore';

export default function App() {
  const isHydrated = useAppStore((s) => s.isHydrated);
  const hydrate = useAppStore((s) => s.hydrate);
  const pendingReward = useAppStore((s) => s.pendingReward);
  const clearPendingReward = useAppStore((s) => s.clearPendingReward);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!isHydrated) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primaryGreen} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppNavigator />
        <RewardModal
          visible={Boolean(pendingReward)}
          xpEarned={pendingReward?.xpEarned || 0}
          leveledUp={pendingReward?.leveledUp || false}
          newLevel={pendingReward?.newLevel || 1}
          unlockedAchievements={pendingReward?.unlockedAchievements || []}
          title={pendingReward?.title || 'Great Job!'}
          subtitle={pendingReward?.subtitle || 'You grew 1% better today!'}
          onClose={clearPendingReward}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
