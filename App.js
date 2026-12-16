import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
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

  const [minDelayDone, setMinDelayDone] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const splashOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    hydrate();
    const timer = setTimeout(() => setMinDelayDone(true), 1200);
    return () => clearTimeout(timer);
  }, [hydrate]);

  useEffect(() => {
    if (isHydrated && minDelayDone && showSplash) {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => setShowSplash(false));
    }
  }, [isHydrated, minDelayDone, showSplash, splashOpacity]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        {isHydrated ? <AppNavigator /> : <View style={styles.root} />}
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
        {showSplash && (
          <Animated.View
            style={[styles.splashOverlay, { opacity: splashOpacity }]}
            pointerEvents="none"
          >
            <Image
              source={require('./assets/riseupbuddy-splash.png')}
              style={styles.splashImage}
              contentFit="contain"
            />
          </Animated.View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
});
