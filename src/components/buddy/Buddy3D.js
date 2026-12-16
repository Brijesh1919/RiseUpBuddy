import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import LottieView from 'lottie-react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { BookOpen, Heart, Sparkles } from 'lucide-react-native';
import COLORS from '../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';

const BUDDY_SPECIAL_IMAGES = {
  excited: require('../../../assets/images/buddy/buddy-excited.png'),
  thinking: require('../../../assets/images/buddy/buddy-thinking.png'),
};

const PART_TAIL = require('../../../assets/images/buddy/parts/part-tail.png');
const PART_BODY = require('../../../assets/images/buddy/parts/part-body.png');
const PART_PAW = require('../../../assets/images/buddy/parts/part-paw.png');
const PART_HEAD = require('../../../assets/images/buddy/parts/part-head.png');

const CELEBRATION_LOTTIE = require('../../../assets/animations/buddy/celebration-sparkles.json');

const SIZE_MAP = {
  sm: 84,
  md: 128,
  lg: 168,
  xl: 214,
};

/**
 * Option 1 (Upgraded): Real-time Cutout-Rigged 3D Buddy + Lottie Sparkles + Reanimated.
 * Independently animates tail wagging, paw waving, head tilting, breathing,
 * eye blinking, and celebration jumps while keeping the 3D fur look.
 */
export default function Buddy3D({
  expression = 'happy',
  animation = 'idle',
  size = 'md',
  message = '',
  reducedMotionOverride = false,
  onAnimationComplete,
  style,
}) {
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setSystemReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setSystemReduceMotion(enabled);
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  const reduceMotion = systemReduceMotion || reducedMotionOverride || animation === 'none';
  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size] || SIZE_MAP.md;

  // Shared values for independent 3D cutout parts
  const bodyY = useSharedValue(0);
  const bodyScaleX = useSharedValue(1);
  const bodyScaleY = useSharedValue(1);
  const headRotate = useSharedValue(0);
  const headY = useSharedValue(0);
  const tailRotate = useSharedValue(0);
  const pawRotate = useSharedValue(0);
  const blinkOpacity = useSharedValue(0);

  // Continuous blinking & tail wagging
  useEffect(() => {
    if (reduceMotion) {
      blinkOpacity.value = expression === 'sleeping' ? 1 : 0;
      tailRotate.value = 0;
      return;
    }

    if (expression === 'sleeping') {
      blinkOpacity.value = 1;
      tailRotate.value = withRepeat(
        withSequence(
          withTiming(3, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(-2, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      return;
    }

    // Natural eye blink every ~3s
    blinkOpacity.value = withRepeat(
      withSequence(
        withDelay(2800, withTiming(1, { duration: 75 })),
        withTiming(0, { duration: 95 })
      ),
      -1,
      false
    );

    const wagDuration =
      animation === 'celebrate' || animation === 'levelUp' ? 170 : 320;
    const wagAngle = animation === 'celebrate' || animation === 'levelUp' ? 14 : 9;

    tailRotate.value = withRepeat(
      withSequence(
        withTiming(wagAngle, { duration: wagDuration, easing: Easing.inOut(Easing.sin) }),
        withTiming(-wagAngle, { duration: wagDuration, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [reduceMotion, expression, animation, blinkOpacity, tailRotate]);

  // Choreography per animation state
  useEffect(() => {
    if (reduceMotion) {
      bodyY.value = 0;
      bodyScaleX.value = 1;
      bodyScaleY.value = 1;
      headRotate.value = 0;
      headY.value = 0;
      pawRotate.value = 0;
      return;
    }

    const notifyComplete = () => {
      if (onAnimationComplete) onAnimationComplete();
    };

    if (expression === 'sleeping') {
      headRotate.value = withTiming(4, { duration: 350 });
      pawRotate.value = withTiming(0, { duration: 300 });
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(1.025, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.985, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      return;
    }

    if (animation === 'idle') {
      headRotate.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(2, { duration: 1800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      bodyY.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.99, { duration: 1400, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      pawRotate.value = withRepeat(
        withSequence(
          withTiming(-6, { duration: 850, easing: Easing.inOut(Easing.sin) }),
          withTiming(6, { duration: 850, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
    } else if (animation === 'welcome') {
      bodyY.value = withSequence(
        withSpring(-9, { damping: 9 }),
        withSpring(0, { damping: 12 })
      );
      headRotate.value = withSequence(
        withTiming(-5, { duration: 160 }),
        withTiming(4, { duration: 180 }),
        withTiming(0, { duration: 180 })
      );
      pawRotate.value = withSequence(
        withTiming(-16, { duration: 130 }),
        withTiming(12, { duration: 140 }),
        withTiming(-16, { duration: 130 }),
        withTiming(12, { duration: 140 }),
        withTiming(0, { duration: 160 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
    } else if (animation === 'celebrate' || animation === 'levelUp') {
      const jump = animation === 'levelUp' ? -18 : -13;
      bodyY.value = withSequence(
        withSpring(jump, { damping: 7, stiffness: 220 }),
        withSpring(0, { damping: 9 }),
        withSpring(jump * 0.55, { damping: 8 }),
        withSpring(0, { damping: 11 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
      bodyScaleY.value = withSequence(
        withTiming(0.92, { duration: 90 }),
        withTiming(1.08, { duration: 160 }),
        withTiming(1, { duration: 220 })
      );
      bodyScaleX.value = withSequence(
        withTiming(1.06, { duration: 90 }),
        withTiming(0.96, { duration: 160 }),
        withTiming(1, { duration: 220 })
      );
      pawRotate.value = withSequence(
        withTiming(-18, { duration: 140 }),
        withTiming(10, { duration: 140 }),
        withTiming(-16, { duration: 140 }),
        withTiming(0, { duration: 180 })
      );
    } else if (animation === 'xp') {
      bodyScaleX.value = withSequence(withSpring(1.09), withSpring(1));
      bodyScaleY.value = withSequence(
        withSpring(1.09),
        withSpring(1, { damping: 10 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
    } else if (animation === 'encourage') {
      headRotate.value = withSequence(
        withTiming(-5, { duration: 180 }),
        withTiming(4, { duration: 200 }),
        withTiming(0, { duration: 180 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
      pawRotate.value = withSequence(
        withTiming(-14, { duration: 180 }),
        withTiming(0, { duration: 200 })
      );
    } else if (animation === 'loading') {
      bodyY.value = withRepeat(
        withSequence(withTiming(-4, { duration: 600 }), withTiming(0, { duration: 600 })),
        -1,
        false
      );
      headRotate.value = withRepeat(
        withSequence(withTiming(-5, { duration: 700 }), withTiming(5, { duration: 700 })),
        -1,
        true
      );
    }
  }, [animation, expression, reduceMotion, onAnimationComplete, bodyY, bodyScaleX, bodyScaleY, headRotate, headY, pawRotate]);

  const bodyAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bodyY.value },
      { scaleX: bodyScaleX.value },
      { scaleY: bodyScaleY.value },
    ],
  }));

  const headAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: headY.value },
      { rotate: `${headRotate.value}deg` },
    ],
  }));

  const tailAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tailRotate.value}deg` }],
  }));

  const pawAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pawRotate.value}deg` }],
  }));

  const blinkAnimStyle = useAnimatedStyle(() => ({
    opacity: blinkOpacity.value,
  }));

  const showLottieOverlay =
    !reduceMotion &&
    (expression === 'excited' ||
      animation === 'celebrate' ||
      animation === 'levelUp' ||
      animation === 'xp');

  // Use dedicated generated 3D poses for excited & thinking,
  // and the cutout-rigged 3D layers for happy / teaching / encouraging / sleeping.
  const useSpecialPose = expression === 'excited' || expression === 'thinking';

  const renderBadge = () => {
    if (expression === 'excited' || animation === 'celebrate' || animation === 'levelUp') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softYellow }]}>
          <Sparkles size={14} color={COLORS.yellowAccent} />
        </View>
      );
    }
    if (expression === 'teaching') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softBlue }]}>
          <BookOpen size={14} color={COLORS.blueAccent} />
        </View>
      );
    }
    if (expression === 'encouraging') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softPeach }]}>
          <Heart size={14} color={COLORS.peachAccent} fill={COLORS.peachAccent} />
        </View>
      );
    }
    if (expression === 'thinking') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softPurple }]}>
          <Text style={[styles.badgeText, { color: COLORS.purpleAccent }]}>•••</Text>
        </View>
      );
    }
    if (expression === 'sleeping') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softBlue }]}>
          <Text style={[styles.badgeText, { color: COLORS.blueAccent }]}>Zzz</Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={[styles.wrapper, style]}>
      {Boolean(message) && (
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{message}</Text>
        </View>
      )}
      <View style={[styles.stage, { width: pixelSize, height: pixelSize }]}>
        {showLottieOverlay && (
          <LottieView
            source={CELEBRATION_LOTTIE}
            autoPlay
            loop={expression === 'excited'}
            style={[styles.lottieOverlay, { width: pixelSize * 1.25, height: pixelSize * 1.25 }]}
            pointerEvents="none"
          />
        )}

        <Animated.View style={[styles.avatarWrap, { width: pixelSize, height: pixelSize }, bodyAnimStyle]}>
          {useSpecialPose ? (
            <Image
              source={BUDDY_SPECIAL_IMAGES[expression]}
              style={{ width: pixelSize, height: pixelSize }}
              contentFit="contain"
              accessibilityLabel={`Buddy the puppy looking ${expression}`}
            />
          ) : (
            <View style={{ width: pixelSize, height: pixelSize }}>
              {/* Layer 1: Wagging 3D Tail */}
              <Animated.View style={[StyleSheet.absoluteFill, tailAnimStyle]}>
                <Image source={PART_TAIL} style={styles.fullLayer} contentFit="contain" />
              </Animated.View>

              {/* Layer 2: 3D Torso, Legs & Scarf */}
              <Image source={PART_BODY} style={styles.fullLayer} contentFit="contain" />

              {/* Layer 3: Waving 3D Paw */}
              <Animated.View style={[StyleSheet.absoluteFill, pawAnimStyle]}>
                <Image source={PART_PAW} style={styles.fullLayer} contentFit="contain" />
              </Animated.View>

              {/* Layer 4: Tilting 3D Head + Blinking Eyelids + Optional Glasses */}
              <Animated.View style={[StyleSheet.absoluteFill, headAnimStyle]}>
                <Image source={PART_HEAD} style={styles.fullLayer} contentFit="contain" />

                {/* Real-time Eyelid Blink Overlay */}
                <Animated.View style={[StyleSheet.absoluteFill, blinkAnimStyle]} pointerEvents="none">
                  <Svg width={pixelSize} height={pixelSize} viewBox="0 0 1024 1024">
                    <Ellipse cx="418" cy="340" rx="64" ry="56" fill="#E9C79B" />
                    <Ellipse cx="600" cy="340" rx="64" ry="56" fill="#E9C79B" />
                    <Path
                      d="M366 346 Q418 378 470 346"
                      stroke="#2B160E"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <Path
                      d="M548 346 Q600 378 652 346"
                      stroke="#2B160E"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </Svg>
                </Animated.View>

                {/* Teaching Glasses Overlay */}
                {expression === 'teaching' && (
                  <Svg
                    width={pixelSize}
                    height={pixelSize}
                    viewBox="0 0 1024 1024"
                    style={StyleSheet.absoluteFill}
                    pointerEvents="none"
                  >
                    <G>
                      <Circle cx="418" cy="340" r="76" stroke="#3D8736" strokeWidth="14" fill="rgba(255,255,255,0.12)" />
                      <Circle cx="600" cy="340" r="76" stroke="#3D8736" strokeWidth="14" fill="rgba(255,255,255,0.12)" />
                      <Path d="M494 340 L524 340" stroke="#3D8736" strokeWidth="14" />
                    </G>
                  </Svg>
                )}
              </Animated.View>
            </View>
          )}
          {renderBadge()}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  stage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottieOverlay: {
    position: 'absolute',
    zIndex: 2,
  },
  avatarWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullLayer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 26,
    height: 26,
    borderRadius: RADIUS.full,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    ...SHADOWS.card,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  speechBubble: {
    backgroundColor: COLORS.secondaryBackground,
    borderColor: COLORS.border,
    borderWidth: 1.5,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.sm,
    maxWidth: 300,
    ...SHADOWS.card,
  },
  speechText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
    textAlign: 'center',
  },
});
