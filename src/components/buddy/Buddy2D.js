import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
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
import { playSound } from '../../services/sound/soundEffects';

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

const PET_LINES = [
  'Hehe, that tickles!',
  'Haha, hi friend!',
  'Hehe! Ready to grow!',
  'Woof! You’ve got this!',
];

const BREATHING_PET_LINES = [
  'Shhh! No tickling during zen time!',
  'Hey! I’m trying to breathe here!',
  'Hehe, stop! Deep breaths only!',
];

const WORKOUT_PET_LINES = [
  'Hey! No slacking—keep moving!',
  'Don’t distract the coach, hehe!',
  'Hands off, eyes on the reps!',
  'One more rep together—go!',
];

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
  enableTapLines = false,
  equippedScarf = 'scarf-red',
  equippedHat = null,
  equippedGlasses = null,
  equippedOutfit = null,
  reducedMotionOverride = false,
  onAnimationComplete,
  style,
}) {
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const [isPetted, setIsPetted] = useState(false);
  const [petLine, setPetLine] = useState('');
  const [petTrigger, setPetTrigger] = useState(0);
  const petTimerRef = useRef(null);
  const petLineIndexRef = useRef(0);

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
      if (petTimerRef.current) clearTimeout(petTimerRef.current);
    };
  }, []);

  const reduceMotion = systemReduceMotion || reducedMotionOverride || animation === 'none';
  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size] || SIZE_MAP.md;

  // Shared animation values
  const bodyY = useSharedValue(0);
  const bodyScaleY = useSharedValue(1);
  const bodyScaleX = useSharedValue(1);
  const pushupAngle = useSharedValue(0);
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
  const tapScaleX = useSharedValue(1);
  const tapScaleY = useSharedValue(1);
  const tapY = useSharedValue(0);
  const tapTilt = useSharedValue(0);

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
      // Pivot chest & head around hip anchor (hips stay locked to hind legs!)
      bodyY.value = withTiming(0, { duration: 150 });
      pushupAngle.value = withRepeat(
        withSequence(
          withTiming(-11, { duration: 600, easing: Easing.inOut(Easing.sin) }),
          withTiming(4, { duration: 600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      headRotate.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 600 }),
          withTiming(3, { duration: 600 })
        ),
        -1,
        false
      );
      shadowScale.value = withRepeat(
        withSequence(withTiming(0.92, { duration: 600 }), withTiming(1.1, { duration: 600 })),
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
      const squatEase = Easing.inOut(Easing.quad);
      const squatDur = 750;
      bodyY.value = withRepeat(
        withSequence(
          withTiming(16, { duration: squatDur, easing: squatEase }),
          withTiming(-2, { duration: squatDur, easing: squatEase })
        ),
        -1,
        false
      );
      bodyScaleY.value = withRepeat(
        withSequence(
          withTiming(0.86, { duration: squatDur, easing: squatEase }),
          withTiming(1.02, { duration: squatDur, easing: squatEase })
        ),
        -1,
        false
      );
      bodyScaleX.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: squatDur, easing: squatEase }),
          withTiming(0.98, { duration: squatDur, easing: squatEase })
        ),
        -1,
        false
      );
      shadowScale.value = withRepeat(
        withSequence(
          withTiming(1.14, { duration: squatDur, easing: squatEase }),
          withTiming(0.96, { duration: squatDur, easing: squatEase })
        ),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(
          withTiming(-12, { duration: squatDur, easing: squatEase }),
          withTiming(8, { duration: squatDur, easing: squatEase })
        ),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(
          withTiming(12, { duration: squatDur, easing: squatEase }),
          withTiming(-8, { duration: squatDur, easing: squatEase })
        ),
        -1,
        false
      );
    } else if (animation === 'march') {
      const marchEase = Easing.inOut(Easing.sin);
      const marchDur = 480;
      bodyY.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: marchDur, easing: marchEase }),
          withTiming(0, { duration: marchDur, easing: marchEase })
        ),
        -1,
        false
      );
      leftLegY.value = withRepeat(
        withSequence(
          withTiming(-15, { duration: marchDur, easing: marchEase }),
          withTiming(0, { duration: marchDur, easing: marchEase })
        ),
        -1,
        false
      );
      rightLegY.value = withRepeat(
        withSequence(
          withTiming(0, { duration: marchDur, easing: marchEase }),
          withTiming(-15, { duration: marchDur, easing: marchEase })
        ),
        -1,
        false
      );
      rightPawRotate.value = withRepeat(
        withSequence(
          withTiming(-18, { duration: marchDur, easing: marchEase }),
          withTiming(12, { duration: marchDur, easing: marchEase })
        ),
        -1,
        false
      );
      leftPawRotate.value = withRepeat(
        withSequence(
          withTiming(-12, { duration: marchDur, easing: marchEase }),
          withTiming(18, { duration: marchDur, easing: marchEase })
        ),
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
    pushupAngle,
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

  const pushupBodyStyle = useAnimatedStyle(() => {
    const ax = -0.3 * (pixelSize * 1.18);
    const ay = 0.155 * pixelSize;
    return {
      transform: [
        { translateX: ax },
        { translateY: ay },
        { rotate: `${pushupAngle.value}deg` },
        { translateX: -ax },
        { translateY: -ay },
      ],
    };
  });

  const pushupArmStyle = useAnimatedStyle(() => {
    // Stretch front arm from planted paw (y=184, +0.336*H from center) up to rising shoulder
    const tNorm = (4 - pushupAngle.value) / 15; // 0 at bottom (+4deg), 1 at top (-11deg)
    const sy = 0.8 + tNorm * 0.65;
    const pawAnchorY = 0.336 * pixelSize;
    return {
      transform: [
        { translateY: pawAnchorY * (1 - sy) },
        { scaleY: sy },
      ],
    };
  });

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
    transform: [
      { translateY: (blinkScaleY.value - 1) * 0.2 * pixelSize },
      { scaleY: blinkScaleY.value },
    ],
  }));

  const shadowAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shadowScale.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: sparkleOpacity.value,
    transform: [{ scale: sparkleScale.value }],
  }));

  const tapStageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: tapY.value },
      { scaleX: tapScaleX.value },
      { scaleY: tapScaleY.value },
      { rotate: `${tapTilt.value}deg` },
    ],
  }));

  useEffect(() => {
    if (petTrigger === 0 || reduceMotion) return;
    tapScaleX.set(
      withSequence(
        withTiming(1.04, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(0.98, { duration: 100, easing: Easing.inOut(Easing.quad) }),
        withTiming(1.03, { duration: 90, easing: Easing.inOut(Easing.quad) }),
        withSpring(1, { damping: 14, stiffness: 180 })
      )
    );
    tapScaleY.set(
      withSequence(
        withTiming(0.96, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(1.03, { duration: 100, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.97, { duration: 90, easing: Easing.inOut(Easing.quad) }),
        withSpring(1, { damping: 14, stiffness: 180 })
      )
    );
    tapY.set(
      withSequence(
        withTiming(-4, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 90, easing: Easing.in(Easing.quad) }),
        withTiming(-3, { duration: 90, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 13, stiffness: 170 })
      )
    );
    tapTilt.set(
      withSequence(
        withTiming(-2.5, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(2.5, { duration: 110, easing: Easing.inOut(Easing.quad) }),
        withTiming(-1.5, { duration: 90, easing: Easing.inOut(Easing.quad) }),
        withSpring(0, { damping: 14, stiffness: 160 })
      )
    );
  }, [petTrigger, reduceMotion, tapScaleX, tapScaleY, tapY, tapTilt]);

  const handlePetBuddy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
    playSound('giggle');
    setPetTrigger((c) => c + 1);

    const isExerciseAnim =
      animation === 'shoulder_rolls' ||
      animation === 'squats' ||
      animation === 'pushups' ||
      animation === 'march';

    setIsPetted(true);
    if (animation === 'breathing' && message) {
      const nextLine =
        BREATHING_PET_LINES[petLineIndexRef.current % BREATHING_PET_LINES.length];
      petLineIndexRef.current += 1;
      setPetLine(nextLine);
    } else if (isExerciseAnim && message) {
      const nextLine =
        WORKOUT_PET_LINES[petLineIndexRef.current % WORKOUT_PET_LINES.length];
      petLineIndexRef.current += 1;
      setPetLine(nextLine);
    } else if (enableTapLines && message) {
      const nextLine = PET_LINES[petLineIndexRef.current % PET_LINES.length];
      petLineIndexRef.current += 1;
      setPetLine(nextLine);
    }
    if (petTimerRef.current) clearTimeout(petTimerRef.current);
    petTimerRef.current = setTimeout(() => {
      setIsPetted(false);
      setPetLine('');
    }, 1800);
  };

  const isClosedEyes = expression === 'sleeping' || animation === 'breathing';
  const isSitting = animation === 'breathing' || expression === 'sleeping';
  const isPushups = animation === 'pushups';
  const isSquats = animation === 'squats';
  const isShoulderRolls = animation === 'shoulder_rolls';
  const isThinking = expression === 'thinking';
  const isExcited =
    expression === 'excited' ||
    animation === 'celebrate' ||
    animation === 'levelUp' ||
    isShoulderRolls;
  const isTeaching = expression === 'teaching';
  const resolvedGlasses =
    equippedGlasses === true
      ? 'glasses-round'
      : equippedGlasses || (isTeaching ? 'glasses-round' : null);
  const showGlasses = Boolean(resolvedGlasses);
  const isEncouraging = expression === 'encouraging';
  const isGiggling = isPetted && !isClosedEyes && !isPushups;
  const displayMessage = petLine || message;

  const scarfPalette =
    equippedScarf === 'scarf-blue'
      ? { fill: '#2563EB', dark: '#1D4ED8' }
      : equippedScarf === 'scarf-gold'
        ? { fill: '#F59E0B', dark: '#B45309' }
        : equippedScarf === 'scarf-emerald'
          ? { fill: '#10B981', dark: '#047857' }
          : { fill: SCARF_RED, dark: SCARF_DARK };

  return (
    <View style={[styles.wrapper, style]}>
      {Boolean(displayMessage) && (
        <View style={styles.speechBubble}>
          <Text
            style={styles.speechText}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            {displayMessage}
          </Text>
        </View>
      )}

      <Pressable
        onPress={handlePetBuddy}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Tap Buddy"
        style={[
          styles.stage,
          { width: isPushups ? pixelSize * 1.18 : pixelSize, height: pixelSize },
        ]}
      >
        <Animated.View
          style={[
            styles.groundShadow,
            { width: isPushups ? pixelSize * 0.88 : pixelSize * 0.58 },
            shadowAnimStyle,
          ]}
        />
        <Animated.View style={[StyleSheet.absoluteFill, tapStageStyle]}>

          {!isPushups && (
            <Animated.View style={[StyleSheet.absoluteFill, sparkleStyle]} pointerEvents="none">
              <Svg width={pixelSize} height={pixelSize} viewBox="0 0 220 250">
                <Path d="M30 42 L34 52 L44 56 L34 60 L30 70 L26 60 L16 56 L26 52 Z" fill="#F59E0B" />
                <Path d="M188 36 L191 44 L199 47 L191 50 L188 58 L185 50 L177 47 L185 44 Z" fill="#75C94A" />
                <Circle cx="184" cy="92" r="5" fill="#7C3AED" />
                <Circle cx="36" cy="102" r="4" fill="#2563EB" />
              </Svg>
            </Animated.View>
          )}

          {isPushups ? (
            <View style={StyleSheet.absoluteFill}>
              {/* Fixed Layer (Back): Hind leg & foot planted firmly on the mat */}
              <Svg width={pixelSize * 1.18} height={pixelSize} viewBox="0 0 260 220" style={StyleSheet.absoluteFill}>
                <Path
                  d="M52 148 L34 176 L20 180"
                  stroke={FUR_OUTLINE}
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <Path
                  d="M52 148 L34 176 L20 180"
                  stroke={FUR_DARK}
                  strokeWidth="17"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <Ellipse cx="18" cy="182" rx="13" ry="8" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
              </Svg>

              {/* Far-side stretching front arm (half-visible behind near arm & chest) */}
              <Animated.View style={[StyleSheet.absoluteFill, pushupArmStyle]}>
                <Svg width={pixelSize * 1.18} height={pixelSize} viewBox="0 0 260 220">
                  <Path d="M159 138 L163 173" stroke={FUR_OUTLINE} strokeWidth="20" strokeLinecap="round" />
                  <Path d="M159 138 L163 173" stroke={FUR_DARK} strokeWidth="15" strokeLinecap="round" />
                </Svg>
              </Animated.View>

              {/* Far-side planted front paw (on top of far arm bottom, behind torso) */}
              <Svg width={pixelSize * 1.18} height={pixelSize} viewBox="0 0 260 220" style={StyleSheet.absoluteFill}>
                <Ellipse cx="165" cy="180" rx="12" ry="7.5" fill={FUR_CREAM_SHADE} stroke={FUR_OUTLINE} strokeWidth="2.2" />
              </Svg>

              {/* Animated Layer: Torso & head pivot up/down around hip anchor */}
              <Animated.View style={[StyleSheet.absoluteFill, pushupBodyStyle]}>
                <Svg width={pixelSize * 1.18} height={pixelSize} viewBox="0 0 260 220">
                  <Defs>
                    <LinearGradient id="furPush" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor="#F29638" />
                      <Stop offset="1" stopColor="#DC781C" />
                    </LinearGradient>
                  </Defs>
                  {/* Curled puppy tail */}
                  <Path
                    d="M44 134 C22 128 14 106 26 94 C36 86 50 96 48 114 C48 124 52 130 56 134 Z"
                    fill="url(#furPush)"
                    stroke={FUR_OUTLINE}
                    strokeWidth="2.4"
                  />
                  {/* Inclined puppy torso */}
                  <Ellipse
                    cx="108"
                    cy="132"
                    rx="58"
                    ry="27"
                    fill="url(#furPush)"
                    stroke={FUR_OUTLINE}
                    strokeWidth="2.5"
                    transform="rotate(8 108 132)"
                  />
                  <Ellipse
                    cx="112"
                    cy="144"
                    rx="42"
                    ry="14"
                    fill={FUR_CREAM}
                    transform="rotate(8 112 144)"
                  />
                  {/* Red scarf */}
                  <Path
                    d="M150 108 Q168 124 156 144 L142 138 Q152 124 140 112 Z"
                    fill={SCARF_RED}
                    stroke={SCARF_DARK}
                    strokeWidth="2"
                  />
                  {/* Side-profile puppy head */}
                  <Circle cx="184" cy="106" r="35" fill="url(#furPush)" stroke={FUR_OUTLINE} strokeWidth="2.5" />
                  <Path
                    d="M188 104 C202 100 222 106 224 118 C224 128 208 134 190 130 C180 126 180 112 188 104 Z"
                    fill={FUR_CREAM}
                  />
                  <Ellipse cx="221" cy="112" rx="6.5" ry="4.8" fill={NOSE_BLACK} />
                  {isPetted ? (
                    <Path
                      d="M201 120 Q211 130 220 120 Q211 122 201 120 Z"
                      fill="#6E2323"
                      stroke={EYE_DARK}
                      strokeWidth="2"
                    />
                  ) : (
                    <Path d="M202 122 Q212 126 218 121" stroke={EYE_DARK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  )}
                  {/* Dark brown floppy puppy ear */}
                  <Path
                    d="M172 78 C152 82 146 108 158 118 C168 122 178 104 176 86 Z"
                    fill={EAR_DARK}
                    stroke={EAR_OUTLINE}
                    strokeWidth="2.4"
                  />
                  {/* Puppy eye */}
                  <Circle cx="196" cy="99" r="8.5" fill={EYE_DARK} />
                  <Circle cx="194" cy="96" r="3" fill="#FFFFFF" />
                </Svg>
              </Animated.View>

              {/* Near-side stretching front arm (in front of torso, seamless shoulder cap) */}
              <Animated.View style={[StyleSheet.absoluteFill, pushupArmStyle]}>
                <Svg width={pixelSize * 1.18} height={pixelSize} viewBox="0 0 260 220">
                  <Path d="M148 140 L154 176" stroke={FUR_OUTLINE} strokeWidth="22" strokeLinecap="round" />
                  <Path d="M148 140 L154 176" stroke={FUR_MAIN} strokeWidth="17" strokeLinecap="round" />
                  <Circle cx="148" cy="140" r="8.5" fill={FUR_MAIN} />
                </Svg>
              </Animated.View>

              {/* Near-side planted front paw (cleanly on top of near arm bottom) */}
              <Svg width={pixelSize * 1.18} height={pixelSize} viewBox="0 0 260 220" style={StyleSheet.absoluteFill}>
                <Ellipse cx="156" cy="185" rx="14" ry="8.5" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.2" />
              </Svg>
            </View>
          ) : (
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
                  ) : isSquats ? (
                    <G>
                      <Path d="M74 184 Q54 202 64 222 L84 222 Q78 204 92 188 Z" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
                      <Ellipse cx="72" cy="226" rx="20" ry="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.4" />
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
                  ) : isSquats ? (
                    <G>
                      <Path d="M146 184 Q166 202 156 222 L136 222 Q142 204 128 188 Z" fill={FUR_MAIN} stroke={FUR_OUTLINE} strokeWidth="2.3" />
                      <Ellipse cx="148" cy="226" rx="20" ry="11" fill={FUR_CREAM} stroke={FUR_OUTLINE} strokeWidth="2.4" />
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

                {/* Clothes / Outfits */}
                {equippedOutfit === 'outfit-cape' && (
                  <G>
                    <Path
                      d="M66 132 L48 198 Q110 212 172 198 L154 132 Z"
                      fill="#EF4444"
                      stroke="#B91C1C"
                      strokeWidth="2"
                      opacity="0.9"
                    />
                    <Path
                      d="M70 130 C62 168 68 202 110 202 C152 202 158 168 150 130 Z"
                      fill="url(#torsoGrad)"
                      stroke={FUR_OUTLINE}
                      strokeWidth="2.5"
                    />
                    <Ellipse cx="110" cy="168" rx="26" ry="27" fill="url(#bellyGrad)" />
                  </G>
                )}

                {equippedOutfit === 'outfit-hoodie' && (
                  <G>
                    <Path
                      d="M68 132 C62 168 68 202 110 202 C152 202 158 168 152 132 Q110 144 68 132 Z"
                      fill="#34D399"
                      stroke="#059669"
                      strokeWidth="2.3"
                    />
                    <Path d="M88 172 L132 172 L128 192 Q110 196 92 192 Z" fill="#10B981" stroke="#059669" strokeWidth="1.6" />
                    <Path d="M102 142 L102 158 M118 142 L118 158" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                  </G>
                )}

                {equippedOutfit === 'outfit-varsity' && (
                  <G>
                    <Path
                      d="M68 132 C62 168 68 202 110 202 C152 202 158 168 152 132 Z"
                      fill="#2563EB"
                      stroke="#1E40AF"
                      strokeWidth="2.3"
                    />
                    <Path d="M110 136 L110 201" stroke="#FFFFFF" strokeWidth="2.4" />
                    <Circle cx="128" cy="158" r="7" fill="#FDE68A" />
                    <Path d="M74 192 Q110 200 146 192" stroke="#FFFFFF" strokeWidth="3" fill="none" />
                  </G>
                )}

                {equippedOutfit === 'outfit-vest' && (
                  <G>
                    <Path
                      d="M68 132 C64 166 68 196 96 200 L96 138 Z"
                      fill="#D97706"
                      stroke="#92400E"
                      strokeWidth="2"
                    />
                    <Path
                      d="M152 132 C156 166 152 196 124 200 L124 138 Z"
                      fill="#D97706"
                      stroke="#92400E"
                      strokeWidth="2"
                    />
                    <Rect x="74" y="168" width="14" height="12" rx="2" fill="#B45309" />
                    <Rect x="132" y="168" width="14" height="12" rx="2" fill="#B45309" />
                  </G>
                )}

                {/* Neckerchief */}
                {Boolean(equippedScarf) && (
                  <G>
                    <Path
                      d="M70 124 Q110 144 150 124 Q145 140 110 146 Q75 140 70 124 Z"
                      fill={scarfPalette.fill}
                      stroke={scarfPalette.dark}
                      strokeWidth="2"
                    />
                    <Path d="M101 140 L90 166 L106 164 L110 144 Z" fill={scarfPalette.fill} stroke={scarfPalette.dark} strokeWidth="1.6" />
                    <Path d="M119 140 L130 166 L114 164 L110 144 Z" fill={scarfPalette.fill} stroke={scarfPalette.dark} strokeWidth="1.6" />
                    <Circle cx="110" cy="140" r="8.5" fill={scarfPalette.fill} stroke={scarfPalette.dark} strokeWidth="2" />
                  </G>
                )}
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
                  <Ellipse cx="68" cy="103" rx="7.5" ry="4" fill={BLUSH_PINK} opacity={isPetted ? '0.82' : '0.5'} />
                  <Ellipse cx="152" cy="103" rx="7.5" ry="4" fill={BLUSH_PINK} opacity={isPetted ? '0.82' : '0.5'} />

                  {/* Puppy Nose + Philtrum */}
                  <Path
                    d="M98 88 Q110 83 122 88 Q123 97 110 101 Q97 97 98 88 Z"
                    fill={NOSE_BLACK}
                  />
                  <Ellipse cx="105" cy="89" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.5" />
                  <Path d="M110 101 L110 107" stroke={EYE_DARK} strokeWidth="2.4" strokeLinecap="round" />

                  {/* Puppy Mouth (:3 smile, open excited/giggle smile, or curious thinking line) */}
                  {isClosedEyes && isPetted ? (
                    <G>
                      <Path
                        d="M94 106 Q110 123 126 106 Q110 110 94 106 Z"
                        fill="#6E2323"
                        stroke={EYE_DARK}
                        strokeWidth="2.2"
                      />
                      <Ellipse cx="110" cy="114" rx="7.5" ry="4.5" fill={TONGUE_PINK} />
                    </G>
                  ) : isClosedEyes ? (
                    <Path d="M97 109 Q110 116 123 109" stroke={EYE_DARK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
                  ) : isGiggling || isExcited || animation === 'welcome' ? (
                    <G>
                      <Path
                        d="M94 106 Q110 124 126 106 Q110 110 94 106 Z"
                        fill="#6E2323"
                        stroke={EYE_DARK}
                        strokeWidth="2.2"
                      />
                      <Ellipse cx="110" cy="115" rx="8" ry="5" fill={TONGUE_PINK} />
                    </G>
                  ) : isThinking ? (
                    <Path d="M103 110 Q111 113 120 107" stroke={EYE_DARK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
                  ) : (
                    <Path
                      d="M96 107 Q103 115 110 107 Q117 115 124 107"
                      stroke={EYE_DARK}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )}

                  {showGlasses && resolvedGlasses === 'glasses-round' && (
                    <G>
                      <Circle cx="82" cy="75" r="19" stroke="#24120B" strokeWidth="3" fill="rgba(255,255,255,0.16)" />
                      <Circle cx="138" cy="75" r="19" stroke="#24120B" strokeWidth="3" fill="rgba(255,255,255,0.16)" />
                      <Path d="M101 75 L119 75" stroke="#24120B" strokeWidth="3" />
                    </G>
                  )}

                  {showGlasses && resolvedGlasses === 'glasses-cool' && (
                    <G>
                      <Rect x="62" y="61" width="40" height="26" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
                      <Rect x="118" y="61" width="40" height="26" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
                      <Path d="M102 72 L118 72" stroke="#0F172A" strokeWidth="3.5" />
                      <Path d="M68 67 L78 79" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
                      <Path d="M124 67 L134 79" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
                    </G>
                  )}

                  {showGlasses && resolvedGlasses === 'glasses-goggles' && (
                    <G>
                      <Path d="M54 73 L63 73 M157 73 L166 73" stroke="#0369A1" strokeWidth="4" />
                      <Rect x="61" y="57" width="42" height="32" rx="14" fill="rgba(56, 189, 248, 0.35)" stroke="#0284C7" strokeWidth="3.5" />
                      <Rect x="117" y="57" width="42" height="32" rx="14" fill="rgba(56, 189, 248, 0.35)" stroke="#0284C7" strokeWidth="3.5" />
                      <Path d="M103 72 L117 72" stroke="#0284C7" strokeWidth="3.5" />
                    </G>
                  )}

                  {equippedHat === 'hat-beanie' && (
                    <G>
                      <Path
                        d="M72 37 C74 12 146 12 148 37 Z"
                        fill="#EC4899"
                        stroke="#BE185D"
                        strokeWidth="2.3"
                      />
                      <Rect x="69" y="31" width="82" height="10" rx="5" fill="#DB2777" stroke="#BE185D" strokeWidth="2" />
                      <Circle cx="110" cy="12" r="7" fill="#FBCFE8" stroke="#BE185D" strokeWidth="1.8" />
                    </G>
                  )}

                  {equippedHat === 'hat-grad' && (
                    <G>
                      <Rect x="84" y="24" width="52" height="14" rx="3" fill="#334155" stroke="#1E293B" strokeWidth="2" />
                      <Path
                        d="M62 24 L110 12 L158 24 L110 34 Z"
                        fill="#1E293B"
                        stroke="#0F172A"
                        strokeWidth="2"
                      />
                      <Path d="M148 25 L154 44" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                      <Circle cx="154" cy="46" r="3" fill="#F59E0B" />
                    </G>
                  )}

                  {equippedHat === 'hat-cap' && (
                    <G>
                      <Path
                        d="M74 36 C78 14 142 14 146 36 Z"
                        fill={COLORS.primaryGreen}
                        stroke={COLORS.darkGreen}
                        strokeWidth="2.4"
                      />
                      <Path
                        d="M66 36 Q110 28 158 36 Q130 42 74 38 Z"
                        fill={COLORS.darkGreen}
                      />
                    </G>
                  )}

                  {equippedHat === 'hat-crown' && (
                    <G>
                      <Path
                        d="M82 34 L76 14 L96 24 L110 10 L124 24 L144 14 L138 34 Z"
                        fill="#FBBF24"
                        stroke="#B45309"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      <Circle cx="110" cy="24" r="3" fill={SCARF_RED} />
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
                    ) : isGiggling ? (
                      <G>
                        <Path d="M70 77 Q82 65 94 77" stroke={EYE_DARK} strokeWidth="3.6" strokeLinecap="round" fill="none" />
                        <Path d="M126 77 Q138 65 150 77" stroke={EYE_DARK} strokeWidth="3.6" strokeLinecap="round" fill="none" />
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
          )}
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
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    width: '100%',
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
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.sm,
    width: '92%',
    maxWidth: 300,
    height: 62,
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  speechText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.primaryText,
    textAlign: 'center',
  },
});
