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
  sm: 82,
  md: 124,
  lg: 164,
  xl: 210,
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
 * Independently animates breathing, blinking, tail wagging, ear twitching,
 * paw waving, head tilting, and celebration jumps at 60fps.
 */
export default function Buddy({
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
  const headRotate = useSharedValue(0);
  const headY = useSharedValue(0);
  const tailRotate = useSharedValue(0);
  const pawRotate = useSharedValue(0);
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

    if (expression === 'sleeping') {
      blinkScaleY.value = 1;
      tailRotate.value = withRepeat(
        withSequence(
          withTiming(4, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
          withTiming(-2, { duration: 1400, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      return;
    }

    // Natural eye blink every ~3 seconds
    blinkScaleY.value = withRepeat(
      withSequence(
        withDelay(2800, withTiming(0.08, { duration: 90 })),
        withTiming(1, { duration: 110 })
      ),
      -1,
      false
    );

    // Tail wag speed adapts to mood
    const wagDuration =
      expression === 'excited' || animation === 'celebrate' || animation === 'levelUp'
        ? 180
        : expression === 'thinking'
        ? 650
        : 340;
    const wagAngle = expression === 'excited' ? 18 : 11;

    tailRotate.value = withRepeat(
      withSequence(
        withTiming(wagAngle, { duration: wagDuration, easing: Easing.inOut(Easing.sin) }),
        withTiming(-wagAngle, { duration: wagDuration, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    // Subtle ear twitch
    earRotate.value = withRepeat(
      withSequence(
        withDelay(2200, withTiming(-4, { duration: 140 })),
        withTiming(3, { duration: 140 }),
        withTiming(0, { duration: 160 })
      ),
      -1,
      false
    );
  }, [reduceMotion, expression, animation, blinkScaleY, tailRotate, earRotate]);

  // Main state & one-shot choreography
  useEffect(() => {
    if (reduceMotion) {
      bodyY.value = 0;
      bodyScaleY.value = 1;
      bodyScaleX.value = 1;
      headRotate.value = expression === 'thinking' ? -6 : 0;
      headY.value = 0;
      pawRotate.value = 0;
      sparkleOpacity.value = 0;
      return;
    }

    const notifyComplete = () => {
      if (onAnimationComplete) onAnimationComplete();
    };

    if (expression === 'sleeping') {
      headRotate.value = withTiming(4, { duration: 400 });
      pawRotate.value = withTiming(0, { duration: 300 });
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.98, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      return;
    }

    if (animation === 'idle') {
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
      pawRotate.value = withRepeat(
        withSequence(
          withTiming(-6, { duration: 900, easing: Easing.inOut(Easing.sin) }),
          withTiming(6, { duration: 900, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      sparkleOpacity.value = withTiming(0, { duration: 200 });
    } else if (animation === 'welcome') {
      headRotate.value = withSequence(
        withTiming(-5, { duration: 200 }),
        withTiming(4, { duration: 220 }),
        withTiming(0, { duration: 200 })
      );
      bodyY.value = withSequence(
        withSpring(-8, { damping: 10 }),
        withSpring(0, { damping: 12 })
      );
      pawRotate.value = withSequence(
        withTiming(-22, { duration: 140 }),
        withTiming(16, { duration: 150 }),
        withTiming(-22, { duration: 140 }),
        withTiming(16, { duration: 150 }),
        withTiming(0, { duration: 160 }, (finished) => {
          if (finished) runOnJS(notifyComplete)();
        })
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
        withTiming(1, { duration: 200 })
      );
      pawRotate.value = withSequence(
        withTiming(-26, { duration: 150 }),
        withTiming(12, { duration: 150 }),
        withTiming(-24, { duration: 150 }),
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
      pawRotate.value = withSequence(
        withTiming(-18, { duration: 180 }),
        withTiming(0, { duration: 200 })
      );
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
        withSequence(
          withTiming(-4, { duration: 550 }),
          withTiming(0, { duration: 550 })
        ),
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
    headY,
    pawRotate,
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

  const isSleeping = expression === 'sleeping';
  const isThinking = expression === 'thinking';
  const isExcited = expression === 'excited' || animation === 'celebrate' || animation === 'levelUp';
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
        {/* Ground shadow */}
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
              {/* Cream tail tip */}
              <Path
                d="M168 122 Q173 136 158 144 Q152 135 156 124 Z"
                fill={FUR_CREAM}
              />
            </Svg>
          </Animated.View>

          {/* Layer 2: Torso, Legs, Cream Belly & Red Neckerchief */}
          <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220" style={StyleSheet.absoluteFill}>
            {/* Left & Right Hind Feet */}
            <Ellipse cx="78" cy="196" rx="18" ry="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="2" />
            <Ellipse cx="122" cy="196" rx="18" ry="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="2" />
            <Path d="M72 192 L72 201 M80 192 L80 201" stroke={FUR_CREAM_SHADE} strokeWidth="1.8" strokeLinecap="round" />
            <Path d="M120 192 L120 201 M128 192 L128 201" stroke={FUR_CREAM_SHADE} strokeWidth="1.8" strokeLinecap="round" />

            {/* Torso */}
            <Path
              d="M64 134 C58 166 64 192 100 192 C136 192 142 166 136 134 Z"
              fill={FUR_MAIN}
              stroke={FUR_DARK}
              strokeWidth="2"
            />
            {/* Cream Belly */}
            <Ellipse cx="100" cy="164" rx="23" ry="24" fill={FUR_CREAM} />

            {/* Left Arm (resting on hip or raised when excited) */}
            {isExcited ? (
              <G>
                <Path d="M134 142 Q160 120 156 102" stroke={FUR_MAIN} strokeWidth="18" strokeLinecap="round" fill="none" />
                <Circle cx="156" cy="100" r="11" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
              </G>
            ) : (
              <G>
                <Path d="M134 140 Q148 154 136 164" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" fill="none" />
                <Circle cx="134" cy="164" r="10" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
              </G>
            )}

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

          {/* Layer 3: Waving / Expressive Right Paw */}
          <Animated.View style={[StyleSheet.absoluteFill, pawAnimStyle]}>
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
              {isThinking ? (
                <G>
                  <Path d="M68 142 Q46 126 68 108" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" fill="none" />
                  <Circle cx="70" cy="108" r="10.5" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                </G>
              ) : (
                <G>
                  <Path d="M68 142 Q40 124 44 100" stroke={FUR_MAIN} strokeWidth="18" strokeLinecap="round" fill="none" />
                  <Circle cx="44" cy="96" r="12.5" fill={FUR_CREAM} stroke={FUR_CREAM_SHADE} strokeWidth="1.5" />
                  {/* Cute Brown Paw Pads */}
                  <Ellipse cx="44" cy="99" rx="4.8" ry="3.8" fill={PAW_PAD} />
                  <Circle cx="38" cy="92" r="2" fill={PAW_PAD} />
                  <Circle cx="44" cy="90" r="2" fill={PAW_PAD} />
                  <Circle cx="50" cy="92" r="2" fill={PAW_PAD} />
                </G>
              )}
            </Svg>
          </Animated.View>

          {/* Layer 4: Head, Floppy Ears, Blinking Eyes, Nose & Mouth */}
          <Animated.View style={[StyleSheet.absoluteFill, headAnimStyle]}>
            {/* Floppy Ears */}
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

            {/* Head Base, Tuft, Cheeks, Eyebrows, Nose, Mouth */}
            <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220" style={StyleSheet.absoluteFill}>
              {/* Head */}
              <Ellipse cx="100" cy="78" rx="52" ry="46" fill={FUR_MAIN} stroke={FUR_DARK} strokeWidth="2" />
              {/* Top fur tuft */}
              <Path d="M92 33 Q98 22 104 32 Q110 24 112 34" fill={FUR_MAIN} stroke={FUR_DARK} strokeWidth="1.5" strokeLinecap="round" />

              {/* Cream Eyebrow Spots */}
              <Ellipse cx="76" cy="48" rx="7" ry="4" fill={FUR_CREAM} transform="rotate(-10 76 48)" />
              <Ellipse cx="124" cy="48" rx="7" ry="4" fill={FUR_CREAM} transform="rotate(10 124 48)" />

              {/* Cream Eye Patches */}
              <Ellipse cx="76" cy="74" rx="18" ry="20" fill={FUR_CREAM} />
              <Ellipse cx="124" cy="74" rx="18" ry="20" fill={FUR_CREAM} />

              {/* Cream Cheeks & Muzzle */}
              <Ellipse cx="68" cy="96" rx="22" ry="16" fill={FUR_CREAM} />
              <Ellipse cx="132" cy="96" rx="22" ry="16" fill={FUR_CREAM} />
              <Ellipse cx="100" cy="98" rx="34" ry="24" fill={FUR_CREAM} />

              {/* Cute Black Nose */}
              <Ellipse cx="100" cy="88" rx="10" ry="7" fill={NOSE_BLACK} />
              <Ellipse cx="97" cy="86" rx="3" ry="1.5" fill="#FFFFFF" opacity="0.45" />

              {/* Mouth & Tongue */}
              {isSleeping ? (
                <Path d="M92 104 Q100 109 108 104" stroke={EYE_DARK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
              ) : isThinking ? (
                <Path d="M93 105 Q100 103 107 106" stroke={EYE_DARK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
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

              {/* Teaching Glasses */}
              {isTeaching && (
                <G>
                  <Circle cx="76" cy="74" r="18" stroke="#3D8736" strokeWidth="2.6" fill="rgba(255,255,255,0.16)" />
                  <Circle cx="124" cy="74" r="18" stroke="#3D8736" strokeWidth="2.6" fill="rgba(255,255,255,0.16)" />
                  <Path d="M94 74 L106 74" stroke="#3D8736" strokeWidth="2.6" />
                </G>
              )}
            </Svg>

            {/* Blinking Eyes Layer */}
            <Animated.View style={[StyleSheet.absoluteFill, eyeBlinkStyle]}>
              <Svg width={pixelSize} height={pixelSize} viewBox="0 0 200 220">
                {isSleeping ? (
                  <G>
                    <Path d="M64 76 Q76 84 88 76" stroke={EYE_DARK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <Path d="M112 76 Q124 84 136 76" stroke={EYE_DARK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  </G>
                ) : (
                  <G>
                    {/* Left Eye */}
                    <Circle cx="76" cy="74" r="13.5" fill={EYE_AMBER} />
                    <Circle cx="76" cy="73" r="11" fill={EYE_DARK} />
                    <Circle cx="72" cy="68" r="4" fill="#FFFFFF" />
                    <Circle cx="81" cy="78" r="1.8" fill="#FFFFFF" opacity="0.85" />

                    {/* Right Eye */}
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

        {/* Expression Corner Badges */}
        {isThinking && (
          <View style={[styles.badge, { backgroundColor: COLORS.softPurple }]}>
            <Text style={[styles.badgeText, { color: COLORS.purpleAccent }]}>•••</Text>
          </View>
        )}
        {isSleeping && (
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
