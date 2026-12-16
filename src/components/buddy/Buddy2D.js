import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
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
import COLORS from '../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';

const SIZE_MAP = {
  sm: 86,
  md: 128,
  lg: 168,
  xl: 212,
};

const FUR_MAIN = '#E3842B';
const FUR_DARK = '#C66919';
const FUR_CREAM = '#FFF3DC';
const FUR_CREAM_SHADE = '#F5DFB8';
const EYE_DARK = '#26140E';
const EYE_AMBER = '#C57B24';
const NOSE_BLACK = '#1F2224';
const SCARF_RED = '#E63238';
const SCARF_DARK = '#BE2026';
const PAW_PAD = '#593A2E';
const TONGUE_PINK = '#EC6880';

/**
 * Real-time rigged Buddy mascot built with layered SVG + React Native Reanimated.
 * Supports full-body activity animations: breathing (seated), shoulder_rolls,
 * squats, pushups, march, thinking, welcome, celebrate, levelUp, and sleeping.
 */
export default function Buddy2D({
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

  // Shared animation values for independent body parts
  const bodyY = useSharedValue(0);
  const bodyScaleY = useSharedValue(1);
  const bodyScaleX = useSharedValue(1);
  const bodyRotate = useSharedValue(0);
  const headRotate = useSharedValue(0);
  const tailRotate = useSharedValue(0);
  const rightPawRotate = useSharedValue(0);
  const leftPawRotate = useSharedValue(0);
  const leftLegY = useSharedValue(0);
  const rightLegY = useSharedValue(0);
  const earRotate = useSharedValue(0);
  const blinkScaleY = useSharedValue(1);
  const sparkleOpacity = useSharedValue(0);
  const sparkleScale = useSharedValue(0.6);

  // Continuous natural blinking & tail wagging
  useEffect(() => {
    if (reduceMotion) {
      blinkScaleY.value = 1;
      tailRotate.value = 0;
      earRotate.value = 0;
      return;
    }

    if (expression === 'sleeping' || animation === 'breathing') {
      blinkScaleY.value = 1;
      tailRotate.value = withRepeat(
        withSequence(
          withTiming(8, { duration: 900, easing: Easing.inOut(Easing.sin) }),
          withTiming(-6, { duration: 900, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      earRotate.value = withTiming(0, { duration: 200 });
      return;
    }

    // Natural eye blink every ~3 seconds
    blinkScaleY.value = withRepeat(
      withSequence(
        withDelay(2700, withTiming(0.08, { duration: 85 })),
        withTiming(1, { duration: 105 })
      ),
      -1,
      false
    );

    const wagDuration =
      expression === 'excited' || animation === 'celebrate' || animation === 'levelUp'
        ? 170
        : expression === 'thinking'
        ? 550
        : 320;
    const wagAngle = expression === 'excited' ? 18 : 11;

    tailRotate.value = withRepeat(
      withSequence(
        withTiming(wagAngle, { duration: wagDuration, easing: Easing.inOut(Easing.sin) }),
        withTiming(-wagAngle, { duration: wagDuration, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    earRotate.value = withRepeat(
      withSequence(
        withDelay(2000, withTiming(-4, { duration: 130 })),
        withTiming(3, { duration: 130 }),
        withTiming(0, { duration: 150 })
      ),
      -1,
      false
    );
  }, [reduceMotion, expression, animation, blinkScaleY, tailRotate, earRotate]);

  // Main state & activity choreography
  useEffect(() => {
    // Reset secondary transforms cleanly on mode switch
    bodyRotate.value = withTiming(0, { duration: 180 });
    leftLegY.value = withTiming(0, { duration: 180 });
    rightLegY.value = withTiming(0, { duration: 180 });

    if (reduceMotion) {
      bodyY.value = animation === 'breathing' ? 10 : 0;
      bodyScaleY.value = 1;
      bodyScaleX.value = 1;
      headRotate.value = expression === 'thinking' ? -7 : 0;
      rightPawRotate.value = 0;
      leftPawRotate.value = 0;
      sparkleOpacity.value = 0;
      return;
    }

    const notifyComplete = () => {
      if (onAnimationComplete) onAnimationComplete();
    };

    if (animation === 'breathing') {
      // Seated calm breathing: sits lower, chest expands & contracts slowly
      bodyY.value = withTiming(10, { duration: 350 });
      headRotate.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
          withTiming(2, { duration: 2000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      bodyScaleX.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.97, { duration: 2000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.98, { duration: 2000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      rightPawRotate.value = withTiming(18, { duration: 400 });
      leftPawRotate.value = withTiming(-18, { duration: 400 });
      sparkleOpacity.value = withTiming(0, { duration: 200 });
    } else if (animation === 'shoulder_rolls') {
      // Shoulder rolls & overhead reach
      bodyY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 750, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 750, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      headRotate.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 750 }),
          withTiming(4, { duration: 750 })
        ),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(
          withTiming(-28, { duration: 750, easing: Easing.inOut(Easing.sin) }),
          withTiming(12, { duration: 750, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(
          withTiming(28, { duration: 750, easing: Easing.inOut(Easing.sin) }),
          withTiming(-12, { duration: 750, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
    } else if (animation === 'squats') {
      // Bodyweight squats: drop down & squash, stand tall
      bodyY.value = withRepeat(
        withSequence(
          withTiming(16, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(-2, { duration: 700, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(0.84, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(1.03, { duration: 700, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
      bodyScaleX.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.98, { duration: 700, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(withTiming(-15, { duration: 700 }), withTiming(10, { duration: 700 })),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(withTiming(15, { duration: 700 }), withTiming(-10, { duration: 700 })),
        -1,
        false
      );
    } else if (animation === 'pushups') {
      // Push-ups: lean forward & pump up/down
      bodyRotate.value = withTiming(-24, { duration: 300 });
      bodyY.value = withRepeat(
        withSequence(
          withTiming(14, { duration: 550, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 550, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(withTiming(18, { duration: 550 }), withTiming(-8, { duration: 550 })),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(withTiming(-18, { duration: 550 }), withTiming(8, { duration: 550 })),
        -1,
        false
      );
    } else if (animation === 'march') {
      // March in place: alternating leg lifts & arm swings
      bodyY.value = withRepeat(
        withSequence(withTiming(-5, { duration: 260 }), withTiming(0, { duration: 260 })),
        -1,
        false
      );
      leftLegY.value = withRepeat(
        withSequence(withTiming(-12, { duration: 260 }), withTiming(0, { duration: 260 })),
        -1,
        false
      );
      rightLegY.value = withRepeat(
        withSequence(withTiming(0, { duration: 260 }), withTiming(-12, { duration: 260 })),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(withTiming(-20, { duration: 260 }), withTiming(14, { duration: 260 })),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(withTiming(-14, { duration: 260 }), withTiming(20, { duration: 260 })),
        -1,
        false
      );
    } else if (expression === 'sleeping') {
      headRotate.value = withTiming(4, { duration: 400 });
      rightPawRotate.value = withTiming(0, { duration: 300 });
      leftPawRotate.value = withTiming(0, { duration: 300 });
      bodyY.value = withTiming(8, { duration: 300 });
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.98, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
    } else if (animation === 'idle') {
      headRotate.value = withTiming(expression === 'thinking' ? -7 : 0, { duration: 300 });
      bodyY.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.99, { duration: 1300, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(
          withTiming(-8, { duration: 850, easing: Easing.inOut(Easing.sin) }),
          withTiming(8, { duration: 850, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(
          withTiming(6, { duration: 850, easing: Easing.inOut(Easing.sin) }),
          withTiming(-6, { duration: 850, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      sparkleOpacity.value = withTiming(0, { duration: 200 });
    } else if (animation === 'welcome') {
      bodyY.value = withSequence(
        withSpring(-8, { damping: 10 }),
        withSpring(0, { damping: 12 })
      );
      headRotate.value = withSequence(
        withTiming(-5, { duration: 200 }),
        withTiming(4, { duration: 220 }),
        withTiming(0, { duration: 200 })
      );
      rightPawRotate.value = withSequence(
        withTiming(-22, { duration: 140 }),
        withTiming(16, { duration: 150 }),
        withTiming(-22, { duration: 140 }),
        withTiming(16, { duration: 150 }),
        withTiming(0, { duration: 160 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
      leftPawRotate.value = withSequence(
        withTiming(12, { duration: 200 }),
        withTiming(0, { duration: 250 })
      );
    } else if (animation === 'celebrate' || animation === 'levelUp') {
      const jump = animation === 'levelUp' ? -18 : -13;
      bodyY.value = withSequence(
        withSpring(jump, { damping: 7, stiffness: 220 }),
        withSpring(0, { damping: 9 }),
        withSpring(jump * 0.6, { damping: 8 }),
        withSpring(0, { damping: 11 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
      bodyScaleY.value = withSequence(
        withTiming(0.92, { duration: 90 }),
        withTiming(1.07, { duration: 160 }),
        withTiming(1, { duration: 220 })
      );
      rightPawRotate.value = withSequence(
        withTiming(-26, { duration: 150 }),
        withTiming(12, { duration: 150 }),
        withTiming(-24, { duration: 150 }),
        withTiming(0, { duration: 180 })
      );
      leftPawRotate.value = withSequence(
        withTiming(26, { duration: 150 }),
        withTiming(-12, { duration: 150 }),
        withTiming(24, { duration: 150 }),
        withTiming(0, { duration: 180 })
      );
      sparkleOpacity.value = withSequence(
        withTiming(1, { duration: 160 }),
        withDelay(900, withTiming(0, { duration: 350 }))
      );
      sparkleScale.value = withSequence(
        withSpring(1.15, { damping: 8 }),
        withTiming(1, { duration: 300 })
      );
    } else if (animation === 'xp') {
      bodyScaleX.value = withSequence(withSpring(1.08), withSpring(1));
      bodyScaleY.value = withSequence(
        withSpring(1.08),
        withSpring(1, { damping: 10 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
      sparkleOpacity.value = withSequence(
        withTiming(1, { duration: 120 }),
        withDelay(500, withTiming(0, { duration: 250 }))
      );
    } else if (animation === 'encourage') {
      headRotate.value = withSequence(
        withTiming(-6, { duration: 180 }),
        withTiming(5, { duration: 200 }),
        withTiming(0, { duration: 180 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
      );
      rightPawRotate.value = withSequence(withTiming(-18, { duration: 180 }), withTiming(0, { duration: 200 }));
      leftPawRotate.value = withSequence(withTiming(14, { duration: 180 }), withTiming(0, { duration: 200 }));
    } else if (animation === 'loading') {
      headRotate.value = withRepeat(
        withSequence(
          withTiming(-7, { duration: 700, easing: Easing.inOut(Easing.sin) }),
          withTiming(7, { duration: 700, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      bodyY.value = withRepeat(
        withSequence(withTiming(-4, { duration: 550 }), withTiming(0, { duration: 550 })),
        -1,
        false
      );
    }
  }, [
    animation,
    expression,
    reduceMotion,
    onAnimationComplete,
    bodyY,
    bodyScaleX,
    bodyScaleY,
    bodyRotate,
    headRotate,
    rightPawRotate,
    leftPawRotate,
    leftLegY,
    rightLegY,
    sparkleOpacity,
    sparkleScale,
  ]);

  const bodyAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bodyY.value },
      { rotate: `${bodyRotate.value}deg` },
      { scaleX: bodyScaleX.value },
      { scaleY: bodyScaleY.value },
    ],
  }));

  const headAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${headRotate.value}deg` }],
  }));

  const tailAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${tailRotate.value}deg` }],
  }));

  const rightPawAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rightPawRotate.value}deg` }],
  }));

  const leftPawAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${leftPawRotate.value}deg` }],
  }));

  const leftLegAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: leftLegY.value }],
  }));

  const rightLegAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rightLegY.value }],
  }));

  const earAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${earRotate.value}deg` }],
  }));

  const eyeBlinkStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: blinkScaleY.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: sparkleOpacity.value,
    transform: [{ scale: sparkleScale.value }],
  }));

  const isClosedEyes = expression === 'sleeping' || animation === 'breathing';
  const isSitting = animation === 'breathing' || expression === 'sleeping';
  const isThinking = expression === 'thinking';
  const isExcited =
    expression === 'excited' ||
    animation === 'celebrate' ||
    animation === 'levelUp' ||
    animation === 'shoulder_rolls';
  const isTeaching = expression === 'teaching';
  const isEncouraging = expression === 'encouraging';

  return (
    <View style={[styles.wrapper, style]}>
      {Boolean(message) && (
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{message}</Text>
        </View>
      )}

      <View style={[styles.stage, { width: pixelSize, height: pixelSize }]}>
        <View style={[styles.groundShadow, { width: pixelSize * 0.56 }]} />

        {/* Celebration sparkles */}
        <Animated.View style={[StyleSheet.absoluteFill, sparkleStyle]} pointerEvents="none">
          <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
            <Path d="M30 42 L34 52 L44 56 L34 60 L30 70 L26 60 L16 56 L26 52 Z" fill="#F59E0B" />
            <Path d="M170 36 L173 44 L181 47 L173 50 L170 58 L167 50 L159 47 L167 44 Z" fill="#75C94A" />
            <Circle cx="164" cy="86" r="5" fill="#7C3AED" />
            <Circle cx="36" cy="96" r="4" fill="#2563EB" />
          </Svg>
        </Animated.View>

        <Animated.View style={[StyleSheet.absoluteFill, bodyAnimStyle]}>
          {/* Layer 1: Wagging Tail */}
          <Animated.View style={[StyleSheet.absoluteFill, tailAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
              <Path
                d="M132 162 Q172 150 168 122 Q160 118 148 130 Q140 145 128 152 Z"
                fill={FUR_MAIN}
                stroke={FUR_DARK}
                strokeWidth="2"
              />
              <Path d="M168 122 Q173 136 158 144 Q152 135 156 124 Z" fill={FUR_CREAM} />
            </Svg>
          </Animated.View>

          {/* Layer 2: Legs / Seated Feet */}
          <Animated.View style={[StyleSheet.absoluteFill, leftLegAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
              {isSitting ? (
                <G>
                  <Ellipse cx="68" cy="190" rx="20" ry="11" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="2" transform="rotate(-18 68 190)" />
                  <Ellipse cx="64" cy="190" rx="5" ry="4" fill={PAW_PAD} />
                </G>
              ) : (
                <G>
                  <Ellipse cx="78" cy="196" rx="18" ry="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="2" />
                  <Path d="M72 192 L72 201 M80 192 L80 201" stroke={FUR_CREAM_SHADE} strokeWidth="1.8" strokeLinecap="round" />
                </G>
              )}
            </Svg>
          </Animated.View>

          <Animated.View style={[StyleSheet.absoluteFill, rightLegAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
              {isSitting ? (
                <G>
                  <Ellipse cx="132" cy="190" rx="20" ry="11" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="2" transform="rotate(18 132 190)" />
                  <Ellipse cx="136" cy="190" rx="5" ry="4" fill={PAW_PAD} />
                </G>
              ) : (
                <G>
                  <Ellipse cx="122" cy="196" rx="18" ry="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="2" />
                  <Path d="M120 192 L120 201 M128 192 L128 201" stroke={FUR_CREAM_SHADE} strokeWidth="1.8" strokeLinecap="round" />
                </G>
              )}
            </Svg>
          </Animated.View>

          {/* Layer 3: Torso, Cream Belly & Red Neckerchief */}
          <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220" style={StyleSheet.absoluteFill}>
            <Path
              d="M64 134 C58 166 64 192 100 192 C136 192 142 166 136 134 Z"
              fill={FUR_MAIN}
              stroke={FUR_DARK}
              strokeWidth="2"
            />
            <Ellipse cx="100" cy="164" rx="23" ry="24" fill={FUR_CREAM} />

            {/* Red Neckerchief */}
            <Path
              d="M66 124 Q100 142 134 124 Q130 138 100 144 Q70 138 66 124 Z"
              fill={SCARF_RED}
              stroke={SCARF_DARK}
              strokeWidth="1.5"
            />
            <Path d="M92 138 L82 162 L96 160 L100 142 Z" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="1.2" />
            <Path d="M108 138 L118 162 L104 160 L100 142 Z" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="1.2" />
            <Circle cx="100" cy="138" r="8" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="1.5" />
          </Svg>

          {/* Layer 4: Left Arm (animated independently!) */}
          <Animated.View style={[StyleSheet.absoluteFill, leftPawAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
              {isExcited ? (
                <G>
                  <Path d="M134 142 Q160 116 156 94" stroke={FUR_MAIN} strokeWidth="18" strokeLinecap="round" fill="none" />
                  <Circle cx="156" cy="92" r="11.5" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                </G>
              ) : isSitting ? (
                <G>
                  <Path d="M132 142 Q144 160 124 170" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" fill="none" />
                  <Circle cx="122" cy="170" r="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                </G>
              ) : (
                <G>
                  <Path d="M134 140 Q152 150 144 166" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" fill="none" />
                  <Circle cx="142" cy="166" r="10.5" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                </G>
              )}
            </Svg>
          </Animated.View>

          {/* Layer 5: Right Arm / Paw */}
          <Animated.View style={[StyleSheet.absoluteFill, rightPawAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
              {isThinking ? (
                <G>
                  <Path d="M68 142 Q46 126 68 108" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" fill="none" />
                  <Circle cx="70" cy="108" r="10.5" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                </G>
              ) : isSitting ? (
                <G>
                  <Path d="M68 142 Q56 160 76 170" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" fill="none" />
                  <Circle cx="78" cy="170" r="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                </G>
              ) : (
                <G>
                  <Path d="M68 142 Q40 124 44 100" stroke={FUR_MAIN} strokeWidth="18" strokeLinecap="round" fill="none" />
                  <Circle cx="44" cy="96" r="12.5" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                  <Ellipse cx="44" cy="99" rx="4.8" ry="3.8" fill={PAW_PAD} />
                  <Circle cx="38" cy="92" r="2" fill={PAW_PAD} />
                  <Circle cx="44" cy="90" r="2" fill={PAW_PAD} />
                  <Circle cx="50" cy="92" r="2" fill={PAW_PAD} />
                </G>
              )}
            </Svg>
          </Animated.View>

          {/* Layer 6: Head, Floppy Ears, Blinking Eyes, Nose & Mouth */}
          <Animated.View style={[StyleSheet.absoluteFill, headAnimStyle]}>
            <Animated.View style={[StyleSheet.absoluteFill, earAnimStyle]}>
              <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
                <Path
                  d="M52 44 C30 46 22 76 34 90 C44 96 56 84 58 64 Z"
                  fill={FUR_DARK}
                  stroke="#A85310"
                  strokeWidth="1.8"
                />
                <Path
                  d="M148 44 C170 46 178 76 166 90 C156 96 144 84 142 64 Z"
                  fill={FUR_DARK}
                  stroke="#A85310"
                  strokeWidth="1.8"
                />
              </Svg>
            </Animated.View>

            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220" style={StyleSheet.absoluteFill}>
              <Ellipse cx="100" cy="78" rx="52" ry="46" fill={FUR_MAIN} stroke={FUR_DARK} strokeWidth="2" />
              <Path d="M92 33 Q98 22 104 32 Q110 24 112 34" fill={FUR_MAIN} stroke={FUR_DARK} strokeWidth="1.5" strokeLinecap="round" />

              {/* Eyebrow Spots (curious tilt when thinking!) */}
              <Ellipse
                cx="76"
                cy={isThinking ? '45' : '48'}
                rx="7"
                ry="4"
                fill={FUR_CREAM}
                transform={`rotate(${isThinking ? -16 : -10} 76 48)`}
              />
              <Ellipse
                cx="124"
                cy={isThinking ? '50' : '48'}
                rx="7"
                ry="4"
                fill={FUR_CREAM}
                transform={`rotate(${isThinking ? 4 : 10} 124 48)`}
              />

              <Ellipse cx="76" cy="74" rx="18" ry="20" fill={FUR_CREAM} />
              <Ellipse cx="124" cy="74" rx="18" ry="20" fill={FUR_CREAM} />

              <Ellipse cx="68" cy="96" rx="22" ry="16" fill={FUR_CREAM} />
              <Ellipse cx="132" cy="96" rx="22" ry="16" fill={FUR_CREAM} />
              <Ellipse cx="100" cy="98" rx="34" ry="24" fill={FUR_CREAM} />

              <Ellipse cx="100" cy="88" rx="10" ry="7" fill={NOSE_BLACK} />
              <Ellipse cx="97" cy="86" rx="3" ry="1.5" fill="#FFFFFF" opacity="0.45" />

              {/* Mouth & Tongue */}
              {isClosedEyes ? (
                <Path d="M91 104 Q100 110 109 104" stroke={EYE_DARK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
              ) : isThinking ? (
                <Path d="M93 106 Q100 103 107 107" stroke={EYE_DARK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
              ) : (
                <G>
                  <Path
                    d="M84 100 Q100 118 116 100 Q100 104 84 100 Z"
                    fill="#6E2323"
                    stroke={EYE_DARK}
                    strokeWidth="2"
                  />
                  <Ellipse cx="100" cy="109" rx="7.5" ry="5" fill={TONGUE_PINK} />
                </G>
              )}

              {isTeaching && (
                <G>
                  <Circle cx="76" cy="74" r="18" stroke="#3D8736" strokeWidth="2.6" fill="rgba(255,255,255,0.16)" />
                  <Circle cx="124" cy="74" r="18" stroke="#3D8736" strokeWidth="2.6" fill="rgba(255,255,255,0.16)" />
                  <Path d="M94 74 L106 74" stroke="#3D8736" strokeWidth="2.6" />
                </G>
              )}
            </Svg>

            <Animated.View style={[StyleSheet.absoluteFill, eyeBlinkStyle]}>
              <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
                {isClosedEyes ? (
                  <G>
                    <Path d="M64 76 Q76 84 88 76" stroke={EYE_DARK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <Path d="M112 76 Q124 84 136 76" stroke={EYE_DARK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  </G>
                ) : (
                  <G>
                    <Circle cx="76" cy="74" r="13.5" fill={EYE_AMBER} />
                    <Circle cx="76" cy="73" r="11" fill={EYE_DARK} />
                    <Circle cx="72" cy="68" r="4" fill="#FFFFFF" />
                    <Circle cx="81" cy="78" r="1.8" fill="#FFFFFF" opacity="0.85" />

                    <Circle cx="124" cy="74" r="13.5" fill={EYE_AMBER} />
                    <Circle cx="124" cy="73" r="11" fill={EYE_DARK} />
                    <Circle cx="120" cy="68" r="4" fill="#FFFFFF" />
                    <Circle cx="129" cy="78" r="1.8" fill="#FFFFFF" opacity="0.85" />
                  </G>
                )}
              </Svg>
            </Animated.View>
          </Animated.View>
        </Animated.View>

        {isThinking && (
          <View style={[styles.badge, { backgroundColor: COLORS.softPurple }]}>
            <Text style={[styles.badgeText, { color: COLORS.purpleAccent }]}>•••</Text>
          </View>
        )}
        {expression === 'sleeping' && (
          <View style={[styles.badge, { backgroundColor: COLORS.softBlue }]}>
            <Text style={[styles.badgeText, { color: COLORS.blueAccent }]}>Zzz</Text>
          </View>
        )}
        {isEncouraging && (
          <View style={[styles.badge, { backgroundColor: COLORS.softPeach }]}>
            <Text style={[styles.badgeText, { color: COLORS.peachAccent }]}>♥</Text>
          </View>
        )}
        {isTeaching && (
          <View style={[styles.badge, { backgroundColor: COLORS.softGreen }]}>
            <Text style={[styles.badgeText, { color: COLORS.darkGreen }]}>★</Text>
          </View>
        )}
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
  groundShadow: {
    position: 'absolute',
    bottom: 4,
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(36, 40, 36, 0.08)',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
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
    fontSize: 12,
    fontWeight: '800',
  },
  speechBubble: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 1.5,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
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
