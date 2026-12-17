import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import COLORS from '../../constants/colors';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';

const SWIPE_THRESHOLD = 85;

/**
 * Interactive left/right swipeable flashcard wrapper using Gesture Handler + Reanimated.
 */
export default function SwipeFlashcard({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftHint = 'Next →',
  rightHint = '← Back',
}) {
  const translateX = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-18, 18])
    .failOffsetY([-18, 18])
    .onUpdate((event) => {
      translateX.value = Math.max(-140, Math.min(140, event.translationX));
    })
    .onEnd((event) => {
      if (event.translationX < -SWIPE_THRESHOLD && onSwipeLeft) {
        translateX.value = withTiming(-240, { duration: 130 }, () => {
          translateX.value = 0;
          runOnJS(onSwipeLeft)();
        });
      } else if (event.translationX > SWIPE_THRESHOLD && onSwipeRight) {
        translateX.value = withTiming(240, { duration: 130 }, () => {
          translateX.value = 0;
          runOnJS(onSwipeRight)();
        });
      } else {
        translateX.value = withSpring(0, { damping: 16, stiffness: 200 });
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${(translateX.value / 140) * 5}deg` },
    ],
  }));

  const leftHintStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -20 ? Math.min(1, (-translateX.value - 20) / 60) : 0,
  }));

  const rightHintStyle = useAnimatedStyle(() => ({
    opacity: translateX.value > 20 ? Math.min(1, (translateX.value - 20) / 60) : 0,
  }));

  return (
    <View style={styles.container}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={cardStyle}>
          {children}
          {Boolean(onSwipeRight) && (
            <Animated.View style={[styles.hintPill, styles.hintLeft, rightHintStyle]} pointerEvents="none">
              <Text style={styles.hintText}>{rightHint}</Text>
            </Animated.View>
          )}
          {Boolean(onSwipeLeft) && (
            <Animated.View style={[styles.hintPill, styles.hintRight, leftHintStyle]} pointerEvents="none">
              <Text style={styles.hintText}>{leftHint}</Text>
            </Animated.View>
          )}
        </Animated.View>
      </GestureDetector>
      <Text style={styles.swipeCaption}>Swipe card left or right</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  hintPill: {
    position: 'absolute',
    top: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryGreen,
  },
  hintLeft: {
    left: SPACING.md,
  },
  hintRight: {
    right: SPACING.md,
  },
  hintText: {
    ...TYPOGRAPHY.small,
    color: COLORS.white,
    fontWeight: '800',
  },
  swipeCaption: {
    ...TYPOGRAPHY.small,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});
