import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import COLORS from '../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';

const SCENE_THEMES = {
  home: { bg: '#EAF7E3', border: '#CBE8BA' },
  quiz: { bg: '#F0EBFF', border: '#D7CAFA' },
  learning: { bg: '#E6F3FF', border: '#C4E0FA' },
  exercise: { bg: '#FFECE2', border: '#FBD2BE' },
  breathing: { bg: '#FFF8E1', border: '#F5E3A8' },
  focus: { bg: '#F0EBFF', border: '#D7CAFA' },
  profile: { bg: '#EAF7E3', border: '#CBE8BA' },
};

function SceneBackdrop({ scene }) {
  if (scene === 'exercise') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {/* Warm sunbeams & gym floor */}
        <Circle cx="275" cy="34" r="32" fill="#FFD9C2" opacity="0.7" />
        <Circle cx="45" cy="40" r="18" fill="#FFE0CC" opacity="0.6" />
        <Rect x="0" y="132" width="320" height="48" fill="#F9D8C4" />
        {/* Exercise mat */}
        <Ellipse cx="160" cy="150" rx="108" ry="16" fill="#EA580C" opacity="0.22" />
        <Ellipse cx="160" cy="148" rx="92" ry="12" fill="#FF9E6D" opacity="0.45" />
      </Svg>
    );
  }

  if (scene === 'breathing') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {/* Serene zen sky, soft clouds & cushion */}
        <Circle cx="160" cy="70" r="64" fill="#FFF2B2" opacity="0.55" />
        <Circle cx="160" cy="70" r="44" fill="#FFE885" opacity="0.4" />
        <Ellipse cx="62" cy="42" rx="28" ry="12" fill="#FFFFFF" opacity="0.75" />
        <Ellipse cx="262" cy="52" rx="32" ry="13" fill="#FFFFFF" opacity="0.75" />
        <Rect x="0" y="134" width="320" height="46" fill="#E8F5D9" />
        {/* Zen sitting cushion */}
        <Ellipse cx="160" cy="150" rx="68" ry="14" fill="#D97706" opacity="0.24" />
        <Ellipse cx="160" cy="147" rx="56" ry="10" fill="#FBBF24" opacity="0.45" />
      </Svg>
    );
  }

  if (scene === 'quiz') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {/* Study corner with floating stars & desk mat */}
        <Circle cx="46" cy="42" r="22" fill="#E2D6FF" />
        <Circle cx="276" cy="46" r="26" fill="#FFF3CC" />
        <Path d="M46 30 L49 38 L57 41 L49 44 L46 52 L43 44 L35 41 L43 38 Z" fill="#7C3AED" opacity="0.45" />
        <Path d="M276 34 L279 41 L286 44 L279 47 L276 54 L273 47 L266 44 L273 41 Z" fill="#F59E0B" opacity="0.6" />
        <Rect x="0" y="136" width="320" height="44" fill="#E4DBFF" />
        <Ellipse cx="160" cy="152" rx="84" ry="12" fill="#7C3AED" opacity="0.16" />
      </Svg>
    );
  }

  if (scene === 'learning' || scene === 'focus') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {/* Bookshelf / study backdrop */}
        <Rect x="22" y="34" width="44" height="84" rx="8" fill="#D4E9FC" />
        <Rect x="28" y="46" width="10" height="28" rx="3" fill="#75C94A" opacity="0.7" />
        <Rect x="41" y="50" width="10" height="24" rx="3" fill="#2563EB" opacity="0.55" />
        <Rect x="28" y="84" width="28" height="10" rx="3" fill="#F59E0B" opacity="0.6" />
        <Circle cx="272" cy="48" r="22" fill="#FFF3CC" opacity="0.85" />
        <Rect x="0" y="136" width="320" height="44" fill="#D4E8FA" />
        <Ellipse cx="160" cy="152" rx="86" ry="12" fill="#2563EB" opacity="0.14" />
      </Svg>
    );
  }

  if (scene === 'profile') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {/* Cozy garden & corridor with bean-bag cushion & potted plant */}
        <Circle cx="268" cy="36" r="24" fill="#FFF3CC" />
        <Path d="M0 124 Q80 104 160 120 Q240 136 320 116 L320 180 L0 180 Z" fill="#D2EEBF" />
        {/* Potted plant on left */}
        <Rect x="32" y="114" width="22" height="20" rx="4" fill="#EA580C" opacity="0.75" />
        <Ellipse cx="43" cy="106" rx="14" ry="10" fill="#3D8736" opacity="0.75" />
        <Ellipse cx="34" cy="110" rx="9" ry="7" fill="#75C94A" opacity="0.85" />
        {/* Buddy's cozy sitting bean-bag */}
        <Ellipse cx="160" cy="148" rx="72" ry="18" fill="#7C3AED" opacity="0.22" />
        <Ellipse cx="160" cy="144" rx="60" ry="13" fill="#A78BFA" opacity="0.4" />
      </Svg>
    );
  }

  // Default 'home' sunny meadow
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
      <Circle cx="270" cy="38" r="24" fill="#FFF3CC" />
      <Ellipse cx="62" cy="40" rx="28" ry="12" fill="#FFFFFF" opacity="0.85" />
      <Path d="M0 132 Q90 112 180 128 Q260 140 320 122 L320 180 L0 180 Z" fill="#D5ECC8" />
      <Ellipse cx="160" cy="152" rx="76" ry="12" fill="#75C94A" opacity="0.22" />
    </Svg>
  );
}

export default function BuddySceneCard({ scene = 'home', children, style }) {
  const theme = SCENE_THEMES[scene] || SCENE_THEMES.home;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.bg, borderColor: theme.border },
        style,
      ]}
    >
      <SceneBackdrop scene={scene} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    overflow: 'hidden',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  content: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
