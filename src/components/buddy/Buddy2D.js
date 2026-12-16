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
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import COLORS from '../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';

const SIZE_MAP = {
  sm: 92,
  md: 138,
  lg: 178,
  xl: 220,
};

const FUR_MAIN = '#E88A2E';
const FUR_DARK = '#C66616';
const FUR_OUTLINE = '#7A3B0E';
const FUR_CREAM = '#FFF6E3';
const FUR_CREAM_SHADE = '#F2D6A8';
const EAR_DARK = '#5E2E10';
const EAR_OUTLINE = '#3F1D08';
const EYE_PATCH = '#C96E1C';
const EYE_DARK = '#24120B';
const EYE_AMBER = '#C87D24';
const NOSE_BLACK = '#1E2022';
const SCARF_RED = '#E63238';
const SCARF_DARK = '#B81C22';
const PAW_PAD = '#5B3A2E';
const TONGUE_PINK = '#F06A82';
const BLUSH_PINK = '#F69A8E';

/**
 * Flagship rigged 2D SVG Buddy with longer articulated legs, rich gradients,
 * dynamic ground shadow, and true multi-angle poses (front, thinking, seated
 * breathing, and side-profile horizontal push-ups).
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

  // Shared animation values
  const bodyY = useSharedValue(0);
  const bodyScaleY = useSharedValue(1);
  const bodyScaleX = useSharedValue(1);
  const headRotate = useSharedValue(0);
  const tailRotate = useSharedValue(0);
  const rightPawRotate = useSharedValue(0);
  const leftPawRotate = useSharedValue(0);
  const leftLegY = useSharedValue(0);
  const rightLegY = useSharedValue(0);
  const earRotate = useSharedValue(0);
  const blinkScaleY = useSharedValue(1);
  const shadowScale = useSharedValue(1);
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
          withTiming(8, { duration: 950, easing: Easing.inOut(Easing.sin) }),
          withTiming(-6, { duration: 950, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      earRotate.value = withTiming(0, { duration: 200 });
      return;
    }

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

  // Main choreography
  useEffect(() => {
    leftLegY.value = withTiming(0, { duration: 180 });
    rightLegY.value = withTiming(0, { duration: 180 });
    shadowScale.value = withTiming(1, { duration: 180 });

    if (reduceMotion) {
      bodyY.value = animation === 'breathing' ? 8 : 0;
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

    if (animation === 'pushups') {
      // Side-profile horizontal push-up pump
      bodyY.value = withRepeat(
        withSequence(
          withTiming(16, { duration: 550, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 550, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      headRotate.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 550 }),
          withTiming(3, { duration: 550 })
        ),
        -1,
        false
      );
      shadowScale.value = withRepeat(
        withSequence(withTiming(1.1, { duration: 550 }), withTiming(0.95, { duration: 550 })),
        -1,
        false
      );
      sparkleOpacity.value = withTiming(0, { duration: 200 });
    } else if (animation === 'breathing') {
      bodyY.value = withTiming(8, { duration: 350 });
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
      rightPawRotate.value = withTiming(14, { duration: 400 });
      leftPawRotate.value = withTiming(-14, { duration: 400 });
      sparkleOpacity.value = withTiming(0, { duration: 200 });
    } else if (animation === 'shoulder_rolls') {
      bodyY.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 750, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 750, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      headRotate.value = withRepeat(
        withSequence(withTiming(-4, { duration: 750 }), withTiming(4, { duration: 750 })),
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
      bodyY.value = withRepeat(
        withSequence(
          withTiming(18, { duration: 700, easing: Easing.inOut(Easing.quad) }),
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
          withTiming(1.1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.98, { duration: 700, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
      shadowScale.value = withRepeat(
        withSequence(withTiming(1.16, { duration: 700 }), withTiming(0.95, { duration: 700 })),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(withTiming(-14, { duration: 700 }), withTiming(10, { duration: 700 })),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(withTiming(14, { duration: 700 }), withTiming(-10, { duration: 700 })),
        -1,
        false
      );
    } else if (animation === 'march') {
      bodyY.value = withRepeat(
        withSequence(withTiming(-5, { duration: 260 }), withTiming(0, { duration: 260 })),
        -1,
        false
      );
      leftLegY.value = withRepeat(
        withSequence(withTiming(-16, { duration: 260 }), withTiming(0, { duration: 260 })),
        -1,
        false
      );
      rightLegY.value = withRepeat(
        withSequence(withTiming(0, { duration: 260 }), withTiming(-16, { duration: 260 })),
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
          withTiming(-7, { duration: 850, easing: Easing.inOut(Easing.sin) }),
          withTiming(7, { duration: 850, easing: Easing.inOut(Easing.sin) })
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
      shadowScale.value = withSequence(
        withTiming(0.7, { duration: 180 }),
        withTiming(1, { duration: 220 }),
        withTiming(0.82, { duration: 150 }),
        withTiming(1, { duration: 200 })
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
    headRotate,
    rightPawRotate,
    leftPawRotate,
    leftLegY,
    rightLegY,
    shadowScale,
    sparkleOpacity,
    sparkleScale,
  ]);

  const bodyAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bodyY.value },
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

  const shadowAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shadowScale.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: sparkleOpacity.value,
    transform: [{ scale: sparkleScale.value }],
  }));

  const isClosedEyes = expression === 'sleeping' || animation === 'breathing';
  const isSitting = animation === 'breathing' || expression === 'sleeping';
  const isPushups = animation === 'pushups';
  const isThinking = expression === 'thinking';
  const isExcited =
    expression === 'excited' ||
    animation === 'celebrate' ||
    animation === 'levelUp' ||
    animation === 'shoulder_rolls';
  const isTeaching = expression === 'teaching';
  const isEncouraging = expression === 'encouraging';

  // Side-profile horizontal push-up pose
  if (isPushups) {
    return (
      <View style={[styles.wrapper, style]}>
        {Boolean(message) && (
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>{message}</Text>
          </View>
        )}
        <View style={[styles.stage, { width: pixelSize * 1.15, height: pixelSize }]}>
          <Animated.View style={[styles.groundShadow, { width: pixelSize * 0.88 }, shadowAnimStyle]} />
          <Animated.View style={[StyleSheet.absoluteFill, bodyAnimStyle]}>
            <Svg width={pixelSize * 1.15} height={pixelSize} viewBox="0 0 260 220">
              <Defs>
                <LinearGradient id="furPush" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#F49A3E" />
                  <Stop offset="1" stopColor="#D6721A" />
                </LinearGradient>
              </Defs>
              {/* Wagging tail on left */}
              <Path d="M40 128 Q16 112 22 92 Q32 88 42 104 Q48 118 52 126 Z" fill="url(#furPush)" stroke={FUR_OUTLINE} strokeWidth="2.5" />
              {/* Extended back legs */}
              <Path d="M46 142 L26 176" stroke={FUR_DARK} strokeWidth="18" strokeLinecap="round" />
              <Ellipse cx="24" cy="182" rx="14" ry="8" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
              {/* Horizontal torso */}
              <Ellipse cx="106" cy="134" rx="60" ry="28" fill="url(#furPush)" stroke={FUR_OUTLINE} strokeWidth="2.5" transform="rotate(6 106 134)" />
              <Ellipse cx="110" cy="146" rx="44" ry="15" fill={FUR_CREAM} transform="rotate(6 110 146)" />
              {/* Front supporting arms */}
              <Path d="M148 144 L152 184" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" />
              <Ellipse cx="154" cy="186" rx="14" ry="8" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
              {/* Red scarf */}
              <Path d="M150 112 Q168 128 156 146 L142 140 Q152 126 140 114 Z" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="2" />
              {/* Side-profile head */}
              <Circle cx="182" cy="108" r="34" fill="url(#furPush)" stroke={FUR_OUTLINE} strokeWidth="2.5" />
              {/* Muzzle facing right */}
              <Ellipse cx="208" cy="116" rx="18" ry="13" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2" />
              <Ellipse cx="222" cy="111" rx="6" ry="4.5" fill={NOSE_BLACK} />
              <Path d="M202 122 Q212 126 218 121" stroke={EYE_DARK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
              {/* Floppy ear */}
              <Path d="M168 84 C150 90 148 114 162 122 C172 124 178 106 176 90 Z" fill={FUR_DARK} stroke={FUR_OUTLINE} strokeWidth="2.2" />
              {/* Eye */}
              <Circle cx="194" cy="102" r="8" fill={EYE_DARK} />
              <Circle cx="192" cy="99" r="3" fill="#FFFFFF" />
            </Svg>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, style]}>
      {Boolean(message) && (
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{message}</Text>
        </View>
      )}

      <View style={[styles.stage, { width: pixelSize, height: pixelSize }]}>
        <Animated.View style={[styles.groundShadow, { width: pixelSize * 0.58 }, shadowAnimStyle]} />

        {/* Celebration sparkles */}
        <Animated.View style={[StyleSheet.absoluteFill, sparkleStyle]} pointerEvents="none">
          <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
            <Path d="M30 42 L34 52 L44 56 L34 60 L30 70 L26 60 L16 56 L26 52 Z" fill="#F59E0B" />
            <Path d="M188 36 L191 44 L199 47 L191 50 L188 58 L185 50 L177 47 L185 44 Z" fill="#75C94A" />
            <Circle cx="184" cy="92" r="5" fill="#7C3AED" />
            <Circle cx="36" cy="102" r="4" fill="#2563EB" />
          </Svg>
        </Animated.View>

        <Animated.View style={[StyleSheet.absoluteFill, bodyAnimStyle]}>
          {/* Layer 1: Fluffy Curled Puppy Tail (inspired by Image 1) */}
          <Animated.View style={[StyleSheet.absoluteFill, tailAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
              <Path
                d="M148 184 C186 184 206 154 192 128 C180 110 156 120 162 142 C166 156 156 168 144 170 Z"
                fill={FUR_MAIN}
                stroke={FUR_OUTLINE}
                strokeWidth="2.5"
              />
              <Path
                d="M192 128 C184 116 168 118 164 132 C172 136 182 142 186 152 C194 146 196 136 192 128 Z"
                fill={FUR_CREAM}
              />
            </Svg>
          </Animated.View>

          {/* Layer 2: Longer Articulated Legs & Feet */}
          <Animated.View style={[StyleSheet.absoluteFill, leftLegAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
              {isSitting ? (
                <G>
                  <Path d="M86 186 Q62 194 70 212 L88 210 Q84 196 96 190 Z" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
                  <Ellipse cx="74" cy="214" rx="21" ry="11.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.4" transform="rotate(-16 74 214)" />
                  <Ellipse cx="68" cy="214" rx="5" ry="3.8" fill={PAW_PAD} />
                </G>
              ) : (
                <G>
                  <Path d="M74 184 Q72 206 74 224 L94 224 Q96 204 96 184 Z" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
                  <Ellipse cx="82" cy="227" rx="20" ry="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.4" />
                  <Path d="M74 222 L74 232 M82 222 L82 232" stroke={FUR_CREAM_SHADE} strokeWidth="2" strokeLinecap="round" />
                </G>
              )}
            </Svg>
          </Animated.View>

          <Animated.View style={[StyleSheet.absoluteFill, rightLegAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
              {isSitting ? (
                <G>
                  <Path d="M134 186 Q158 194 150 212 L132 210 Q136 196 124 190 Z" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
                  <Ellipse cx="146" cy="214" rx="21" ry="11.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.4" transform="rotate(16 146 214)" />
                  <Ellipse cx="152" cy="214" rx="5" ry="3.8" fill={PAW_PAD} />
                </G>
              ) : (
                <G>
                  <Path d="M124 184 Q124 204 126 224 L146 224 Q148 206 146 184 Z" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
                  <Ellipse cx="138" cy="227" rx="20" ry="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.4" />
                  <Path d="M138 222 L138 232 M146 222 L146 232" stroke={FUR_CREAM_SHADE} strokeWidth="2" strokeLinecap="round" />
                </G>
              )}
            </Svg>
          </Animated.View>

          {/* Layer 3: Shaded Torso, Solid Neck, Cream Belly & Red Neckerchief */}
          <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="torsoGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#F49A3E" />
                <Stop offset="1" stopColor="#D6721A" />
              </LinearGradient>
              <LinearGradient id="bellyGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFF9EC" />
                <Stop offset="1" stopColor="#F5DEB8" />
              </LinearGradient>
            </Defs>
            {/* Solid Neck so head never floats */}
            <Rect x="86" y="108" width="48" height="32" rx="14" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
            <Path
              d="M70 130 C62 168 68 202 110 202 C152 202 158 168 150 130 Z"
              fill="url(#torsoGrad)"
              stroke={FUR_OUTLINE}
              strokeWidth="2.5"
            />
            {/* Seamless hip-joint blends so legs flow naturally from torso */}
            <Ellipse cx="85" cy="192" rx="11" ry="8" fill="#DE791E" />
            <Ellipse cx="135" cy="192" rx="11" ry="8" fill="#DE791E" />
            <Ellipse cx="110" cy="168" rx="26" ry="27" fill="url(#bellyGrad)" />

            {/* Red Neckerchief */}
            <Path
              d="M70 124 Q110 144 150 124 Q145 140 110 146 Q75 140 70 124 Z"
              fill={SCARF_RED}
              stroke={SCARF_DARK}
              strokeWidth="2"
            />
            <Path d="M101 140 L90 166 L106 164 L110 144 Z" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="1.6" />
            <Path d="M119 140 L130 166 L114 164 L110 144 Z" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="1.6" />
            <Circle cx="110" cy="140" r="8.5" fill={SCARF_RED} stroke={SCARF_DARK} strokeWidth="2" />
          </Svg>

          {/* Layer 4: Unmistakable Puppy Head & Face (inspired by Image 3 + Image 1) */}
          <Animated.View style={[StyleSheet.absoluteFill, headAnimStyle]}>
            {/* Dark Brown Floppy Puppy Ears (Image 3 style — no monkey inner ovals) */}
            <Animated.View style={[StyleSheet.absoluteFill, earAnimStyle]}>
              <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
                <Path
                  d="M78 36 C54 22 22 42 26 70 C28 84 46 84 58 66 C64 56 72 46 78 36 Z"
                  fill={EAR_DARK}
                  stroke={EAR_OUTLINE}
                  strokeWidth="2.5"
                />
                <Path
                  d="M142 36 C166 22 198 42 194 70 C192 84 174 84 162 66 C156 56 148 46 142 36 Z"
                  fill={EAR_DARK}
                  stroke={EAR_OUTLINE}
                  strokeWidth="2.5"
                />
              </Svg>
            </Animated.View>

            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="headGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#F29638" />
                  <Stop offset="1" stopColor="#DC781C" />
                </LinearGradient>
              </Defs>
              {/* Pear-shaped puppy head: gently tapered forehead, fuller lower cheeks */}
              <Path
                d="M54 90 C54 48 78 30 110 30 C142 30 166 48 166 90 C166 122 142 134 110 134 C78 134 54 122 54 90 Z"
                fill="url(#headGrad)"
                stroke={FUR_OUTLINE}
                strokeWidth="2.5"
              />
              {/* Top puppy fur tuft */}
              <Path d="M103 31 Q109 20 114 30 Q119 22 121 32" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2" strokeLinecap="round" />

              {/* Warm Darker Eye Patches (instead of cream monkey circles!) */}
              <Ellipse cx="82" cy="74" rx="20" ry="22" fill={EYE_PATCH} opacity="0.55" />
              <Ellipse cx="138" cy="74" rx="20" ry="22" fill={EYE_PATCH} opacity="0.55" />

              {/* Eyebrow Spots */}
              <Ellipse
                cx="82"
                cy={isThinking ? '47' : '50'}
                rx="8.5"
                ry="4.5"
                fill={FUR_CREAM}
                transform={`rotate(${isThinking ? -16 : -8} 82 50)`}
              />
              <Ellipse
                cx="138"
                cy={isThinking ? '52' : '50'}
                rx="8.5"
                ry="4.5"
                fill={FUR_CREAM}
                transform={`rotate(${isThinking ? 4 : 8} 138 50)`}
              />

              {/* Lower Cream Puppy Muzzle & Chin (Image 3 + Image 1) */}
              <Path
                d="M56 96 C64 88 80 94 92 84 C100 78 120 78 128 84 C140 94 156 88 164 96 C162 122 140 133 110 133 C80 133 58 122 56 96 Z"
                fill={FUR_CREAM}
              />
              {/* Soft muzzle center highlight */}
              <Ellipse cx="110" cy="104" rx="26" ry="20" fill="#FFFBF2" opacity="0.7" />

              {/* Rosy Cheek Blushes */}
              <Ellipse cx="68" cy="103" rx="7.5" ry="4" fill={BLUSH_PINK} opacity="0.5" />
              <Ellipse cx="152" cy="103" rx="7.5" ry="4" fill={BLUSH_PINK} opacity="0.5" />

              {/* Puppy Nose + Philtrum */}
              <Path
                d="M98 88 Q110 83 122 88 Q123 97 110 101 Q97 97 98 88 Z"
                fill={NOSE_BLACK}
              />
              <Ellipse cx="105" cy="89" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.5" />
              <Path d="M110 101 L110 107" stroke={EYE_DARK} strokeWidth="2.4" strokeLinecap="round" />

              {/* Puppy Mouth (:3 smile, open excited smile, or curious thinking line) */}
              {isClosedEyes ? (
                <Path d="M97 109 Q110 116 123 109" stroke={EYE_DARK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
              ) : isThinking ? (
                <Path d="M103 110 Q111 113 120 107" stroke={EYE_DARK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
              ) : isExcited || animation === 'welcome' ? (
                <G>
                  <Path
                    d="M94 106 Q110 124 126 106 Q110 110 94 106 Z"
                    fill="#6E2323"
                    stroke={EYE_DARK}
                    strokeWidth="2.2"
                  />
                  <Ellipse cx="110" cy="115" rx="8" ry="5" fill={TONGUE_PINK} />
                </G>
              ) : (
                <Path
                  d="M96 107 Q103 115 110 107 Q117 115 124 107"
                  stroke={EYE_DARK}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {isTeaching && (
                <G>
                  <Circle cx="82" cy="75" r="19" stroke="#24120B" strokeWidth="3" fill="rgba(255,255,255,0.16)" />
                  <Circle cx="138" cy="75" r="19" stroke="#24120B" strokeWidth="3" fill="rgba(255,255,255,0.16)" />
                  <Path d="M101 75 L119 75" stroke="#24120B" strokeWidth="3" />
                </G>
              )}
            </Svg>

            <Animated.View style={[StyleSheet.absoluteFill, eyeBlinkStyle]}>
              <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
                {isClosedEyes ? (
                  <G>
                    <Path d="M69 76 Q82 85 95 76" stroke={EYE_DARK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
                    <Path d="M125 76 Q138 85 151 76" stroke={EYE_DARK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
                  </G>
                ) : (
                  <G>
                    <Circle cx="82" cy="75" r="13.5" fill={EYE_AMBER} />
                    <Circle cx="82" cy="74" r="11.2" fill={EYE_DARK} />
                    <Circle cx="77" cy="69" r="4.2" fill="#FFFFFF" />
                    <Circle cx="88" cy="79" r="1.9" fill="#FFFFFF" opacity="0.88" />

                    <Circle cx="138" cy="75" r="13.5" fill={EYE_AMBER} />
                    <Circle cx="138" cy="74" r="11.2" fill={EYE_DARK} />
                    <Circle cx="133" cy="69" r="4.2" fill="#FFFFFF" />
                    <Circle cx="144" cy="79" r="1.9" fill="#FFFFFF" opacity="0.88" />
                    {isThinking && (
                      <Path
                        d="M68 68 Q82 74 96 68 L96 58 L68 58 Z"
                        fill="#E6882C"
                      />
                    )}
                    {isThinking && (
                      <Path
                        d="M69 68 Q82 74 95 68"
                        stroke={EYE_DARK}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        fill="none"
                      />
                    )}
                  </G>
                )}
              </Svg>
            </Animated.View>
          </Animated.View>

          {/* Layer 5: Left Arm (outlined + matching paw pads + clear of tail) */}
          <Animated.View style={[StyleSheet.absoluteFill, leftPawAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
              {isExcited ? (
                <G>
                  <Path d="M150 140 Q186 112 188 82" stroke={FUR_OUTLINE} strokeWidth="23.5" strokeLinecap="round" fill="none" />
                  <Path d="M150 140 Q186 112 188 82" stroke={FUR_MAIN} strokeWidth="18.5" strokeLinecap="round" fill="none" />
                  <Circle cx="148" cy="140" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="188" cy="78" r="12.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                  <Ellipse cx="188" cy="81" rx="4.6" ry="3.6" fill={PAW_PAD} />
                  <Circle cx="182" cy="74" r="2" fill={PAW_PAD} />
                  <Circle cx="188" cy="72" r="2" fill={PAW_PAD} />
                  <Circle cx="194" cy="74" r="2" fill={PAW_PAD} />
                </G>
              ) : isSitting ? (
                <G>
                  <Path d="M146 144 Q158 166 136 178" stroke={FUR_OUTLINE} strokeWidth="22.5" strokeLinecap="round" fill="none" />
                  <Path d="M146 144 Q158 166 136 178" stroke={FUR_MAIN} strokeWidth="17.5" strokeLinecap="round" fill="none" />
                  <Circle cx="144" cy="144" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="134" cy="178" r="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                </G>
              ) : isTeaching ? (
                <G>
                  <Path d="M146 144 Q166 152 154 170" stroke={FUR_OUTLINE} strokeWidth="22.5" strokeLinecap="round" fill="none" />
                  <Path d="M146 144 Q166 152 154 170" stroke={FUR_MAIN} strokeWidth="17.5" strokeLinecap="round" fill="none" />
                  <Circle cx="144" cy="144" r="10.5" fill={FUR_MAIN} />
                  <Rect x="136" y="156" width="28" height="20" rx="4" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
                  <Rect x="140" y="159" width="20" height="14" rx="2" fill="#FFFFFF" />
                </G>
              ) : (
                <G>
                  <Path d="M146 142 Q160 158 144 172" stroke={FUR_OUTLINE} strokeWidth="22.5" strokeLinecap="round" fill="none" />
                  <Path d="M146 142 Q160 158 144 172" stroke={FUR_MAIN} strokeWidth="17.5" strokeLinecap="round" fill="none" />
                  <Circle cx="144" cy="142" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="142" cy="172" r="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                </G>
              )}
            </Svg>
          </Animated.View>

          {/* Layer 6: Right Arm / Paw (outlined + matching paw pads) */}
          <Animated.View style={[StyleSheet.absoluteFill, rightPawAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
              {isThinking ? (
                <G>
                  <Path d="M74 144 Q52 134 86 122" stroke={FUR_OUTLINE} strokeWidth="22.5" strokeLinecap="round" fill="none" />
                  <Path d="M74 144 Q52 134 86 122" stroke={FUR_MAIN} strokeWidth="17.5" strokeLinecap="round" fill="none" />
                  <Circle cx="76" cy="144" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="90" cy="120" r="11.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                </G>
              ) : isSitting ? (
                <G>
                  <Path d="M74 144 Q62 166 84 178" stroke={FUR_OUTLINE} strokeWidth="22.5" strokeLinecap="round" fill="none" />
                  <Path d="M74 144 Q62 166 84 178" stroke={FUR_MAIN} strokeWidth="17.5" strokeLinecap="round" fill="none" />
                  <Circle cx="76" cy="144" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="86" cy="178" r="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                </G>
              ) : isExcited ? (
                <G>
                  <Path d="M70 140 Q34 112 32 82" stroke={FUR_OUTLINE} strokeWidth="23.5" strokeLinecap="round" fill="none" />
                  <Path d="M70 140 Q34 112 32 82" stroke={FUR_MAIN} strokeWidth="18.5" strokeLinecap="round" fill="none" />
                  <Circle cx="72" cy="140" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="32" cy="78" r="12.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                  <Ellipse cx="32" cy="81" rx="4.6" ry="3.6" fill={PAW_PAD} />
                  <Circle cx="26" cy="74" r="2" fill={PAW_PAD} />
                  <Circle cx="32" cy="72" r="2" fill={PAW_PAD} />
                  <Circle cx="38" cy="74" r="2" fill={PAW_PAD} />
                </G>
              ) : (
                <G>
                  <Path d="M74 142 Q34 124 38 96" stroke={FUR_OUTLINE} strokeWidth="23.5" strokeLinecap="round" fill="none" />
                  <Path d="M74 142 Q34 124 38 96" stroke={FUR_MAIN} strokeWidth="18.5" strokeLinecap="round" fill="none" />
                  <Circle cx="76" cy="142" r="10.5" fill={FUR_MAIN} />
                  <Circle cx="38" cy="92" r="13.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
                  <Ellipse cx="38" cy="95" rx="5" ry="4" fill={PAW_PAD} />
                  <Circle cx="31" cy="88" r="2.2" fill={PAW_PAD} />
                  <Circle cx="38" cy="86" r="2.2" fill={PAW_PAD} />
                  <Circle cx="45" cy="88" r="2.2" fill={PAW_PAD} />
                </G>
              )}
            </Svg>
          </Animated.View>
        </Animated.View>

        {isThinking && (
          <View style={[styles.badge, { backgroundColor: COLORS.softPurple }]}>
            <Text style={[styles.badgeText, { color: COLORS.purpleAccent }]}>?</Text>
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
    bottom: 6,
    height: 12,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(36, 40, 36, 0.14)',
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
