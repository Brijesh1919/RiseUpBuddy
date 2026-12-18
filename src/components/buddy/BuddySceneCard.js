import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';

const SCENE_THEMES = {
  home: { bg: '#EAF7E3', border: '#CBE8BA' },
  quiz: { bg: '#F0EBFF', border: '#D7CAFA' },
  learning: { bg: '#E6F3FF', border: '#C4E0FA' },
  exercise: { bg: '#FFECE2', border: '#FBD2BE' },
  breathing: { bg: '#FFF8E1', border: '#F5E3A8' },
  focus: { bg: '#F0EBFF', border: '#D7CAFA' },
  profile: { bg: '#EAF7E3', border: '#CBE8BA' },
  park: { bg: '#FFEAF2', border: '#FBCFE8' },
  beach: { bg: '#E6F7FF', border: '#BAE6FD' },
  night: { bg: '#E0E7FF', border: '#A5B4FC' },
};

function SceneBackdrop({ scene }) {
  if (scene === 'exercise') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="exSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF5EE" />
            <Stop offset="1" stopColor="#FFE4D4" />
          </LinearGradient>
        </Defs>
        <Rect width="340" height="200" fill="url(#exSky)" />
        {/* Soft backdrop blob & sun */}
        <Circle cx="290" cy="40" r="36" fill="#FFD1B3" opacity="0.7" />
        <Path d="M40 140 Q100 40 210 55 Q290 68 295 145 Z" fill="#FFE0CC" opacity="0.55" />
        {/* Gym floor */}
        <Rect x="0" y="146" width="340" height="54" fill="#F8D2BA" />
        {/* Exercise mat */}
        <Ellipse cx="170" cy="166" rx="112" ry="17" fill="#EA580C" opacity="0.2" />
        <Ellipse cx="170" cy="163" rx="98" ry="13" fill="#FF9861" opacity="0.55" />
        {/* Left Dumbbell prop */}
        <Rect x="28" y="146" width="28" height="7" rx="3" fill="#64748B" />
        <Rect x="24" y="140" width="8" height="19" rx="3" fill="#334155" />
        <Rect x="52" y="140" width="8" height="19" rx="3" fill="#334155" />
        {/* Right Water bottle prop */}
        <Rect x="288" y="126" width="16" height="32" rx="5" fill="#60A5FA" />
        <Rect x="292" y="120" width="8" height="7" rx="2" fill="#2563EB" />
        <Rect x="290" y="138" width="12" height="8" fill="#DBEAFE" opacity="0.75" />
      </Svg>
    );
  }

  if (scene === 'breathing') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="zenSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFDF2" />
            <Stop offset="1" stopColor="#FFF2C6" />
          </LinearGradient>
        </Defs>
        <Rect width="340" height="200" fill="url(#zenSky)" />
        {/* Warm aura */}
        <Circle cx="170" cy="86" r="72" fill="#FFEBA3" opacity="0.5" />
        <Circle cx="170" cy="86" r="48" fill="#FFE07D" opacity="0.4" />
        {/* Soft clouds */}
        <Ellipse cx="64" cy="44" rx="32" ry="13" fill="#FFFFFF" opacity="0.8" />
        <Ellipse cx="276" cy="54" rx="34" ry="14" fill="#FFFFFF" opacity="0.8" />
        {/* Calm grass */}
        <Rect x="0" y="146" width="340" height="54" fill="#E4F4D4" />
        {/* Calm ripples & zen cushion */}
        <Ellipse cx="170" cy="166" rx="96" ry="16" fill="#75C94A" opacity="0.14" />
        <Ellipse cx="170" cy="164" rx="68" ry="13" fill="#D97706" opacity="0.22" />
        <Ellipse cx="170" cy="161" rx="56" ry="9" fill="#FBBF24" opacity="0.55" />
      </Svg>
    );
  }

  if (scene === 'quiz') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Rect width="340" height="200" fill="#F3EEFF" />
        <Path d="M46 146 Q70 42 175 40 Q278 38 296 146 Z" fill="#E7DFFF" opacity="0.85" />
        {/* Floating stars & lightbulb accent */}
        <Path d="M48 38 L52 47 L61 50 L52 53 L48 62 L44 53 L35 50 L44 47 Z" fill="#7C3AED" opacity="0.45" />
        <Circle cx="284" cy="50" r="18" fill="#FFE680" opacity="0.8" />
        <Circle cx="284" cy="50" r="11" fill="#FBBF24" opacity="0.9" />
        <Rect x="279" y="64" width="10" height="7" rx="2" fill="#94A3B8" />
        {/* Floor */}
        <Rect x="0" y="148" width="340" height="52" fill="#E3D9FF" />
        <Ellipse cx="170" cy="167" rx="84" ry="13" fill="#7C3AED" opacity="0.16" />
      </Svg>
    );
  }

  if (scene === 'learning' || scene === 'focus') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Rect width="340" height="200" fill="#EAF4FF" />
        <Path d="M48 148 Q64 42 170 38 Q276 34 294 148 Z" fill="#DCEBFB" />
        {/* Cozy bookshelf (inspired by reference) */}
        <Rect x="22" y="28" width="66" height="118" rx="8" fill="#C9DDF4" stroke="#A7C7EA" strokeWidth="2" />
        <Rect x="26" y="64" width="58" height="5" fill="#9EBCE0" />
        <Rect x="26" y="104" width="58" height="5" fill="#9EBCE0" />
        {/* Books on shelves */}
        <Rect x="30" y="38" width="9" height="26" rx="2" fill="#75C94A" />
        <Rect x="41" y="42" width="10" height="22" rx="2" fill="#F59E0B" />
        <Rect x="53" y="36" width="9" height="28" rx="2" fill="#3B82F6" />
        <Rect x="64" y="44" width="12" height="20" rx="2" fill="#EC4899" />
        <Rect x="32" y="76" width="11" height="28" rx="2" fill="#8B5CF6" />
        <Rect x="45" y="80" width="10" height="24" rx="2" fill="#EF4444" />
        <Rect x="57" y="74" width="12" height="30" rx="2" fill="#10B981" />
        {/* Warm desk mug on right */}
        <Rect x="278" y="124" width="22" height="22" rx="5" fill="#F97316" />
        <Circle cx="301" cy="135" r="5" stroke="#F97316" strokeWidth="3" fill="none" />
        {/* Floor */}
        <Rect x="0" y="146" width="340" height="54" fill="#D2E6FA" />
        <Ellipse cx="170" cy="166" rx="88" ry="13" fill="#2563EB" opacity="0.14" />
      </Svg>
    );
  }

  if (scene === 'profile') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="profSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F4FBF0" />
            <Stop offset="1" stopColor="#E1F5D6" />
          </LinearGradient>
        </Defs>
        <Rect width="340" height="200" fill="url(#profSky)" />
        {/* Cozy window / sunbeam */}
        <Rect x="252" y="24" width="56" height="68" rx="10" fill="#FFFDF0" stroke="#CBE8BA" strokeWidth="3" />
        <Rect x="278" y="24" width="3" height="68" fill="#CBE8BA" />
        <Rect x="252" y="56" width="56" height="3" fill="#CBE8BA" />
        {/* Garden hills */}
        <Path d="M0 132 Q85 110 170 128 Q255 144 340 124 L340 200 L0 200 Z" fill="#CBEBB7" />
        {/* Potted plant */}
        <Rect x="32" y="122" width="24" height="22" rx="5" fill="#EA580C" />
        <Rect x="29" y="118" width="30" height="6" rx="3" fill="#C2410C" />
        <Ellipse cx="44" cy="108" rx="16" ry="11" fill="#3D8736" />
        <Ellipse cx="34" cy="112" rx="10" ry="8" fill="#75C94A" />
        <Ellipse cx="54" cy="112" rx="10" ry="8" fill="#75C94A" />
        {/* Buddy's plush sitting bean-bag */}
        <Ellipse cx="170" cy="162" rx="74" ry="20" fill="#7C3AED" opacity="0.22" />
        <Ellipse cx="170" cy="158" rx="64" ry="15" fill="#A78BFA" opacity="0.45" />
      </Svg>
    );
  }

  if (scene === 'park') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="parkSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF5F9" />
            <Stop offset="1" stopColor="#FFE6F0" />
          </LinearGradient>
        </Defs>
        <Rect width="340" height="200" fill="url(#parkSky)" />
        <Circle cx="52" cy="40" r="24" fill="#FDE68A" opacity="0.85" />
        <Path d="M0 140 Q100 112 210 132 Q285 144 340 124 L340 200 L0 200 Z" fill="#BBF7D0" />
        <Circle cx="65" cy="112" r="26" fill="#F9A8D4" opacity="0.7" />
        <Circle cx="86" cy="106" r="20" fill="#FBCFE8" opacity="0.8" />
        <Rect x="72" y="128" width="8" height="24" rx="3" fill="#92400E" opacity="0.55" />
        <Circle cx="285" cy="122" r="22" fill="#F9A8D4" opacity="0.65" />
        <Rect x="281" y="136" width="8" height="18" rx="3" fill="#92400E" opacity="0.5" />
        <Ellipse cx="170" cy="166" rx="84" ry="13" fill="#F472B6" opacity="0.18" />
      </Svg>
    );
  }

  if (scene === 'beach') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="beachSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E0F2FE" />
            <Stop offset="1" stopColor="#BAE6FD" />
          </LinearGradient>
        </Defs>
        <Rect width="340" height="200" fill="url(#beachSky)" />
        <Circle cx="284" cy="40" r="26" fill="#FCD34D" />
        <Rect x="0" y="118" width="340" height="32" fill="#38BDF8" opacity="0.55" />
        <Path d="M0 144 Q120 132 230 144 Q290 150 340 138 L340 200 L0 200 Z" fill="#FDE68A" />
        <Ellipse cx="170" cy="166" rx="84" ry="13" fill="#D97706" opacity="0.18" />
      </Svg>
    );
  }

  if (scene === 'night') {
    return (
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#312E81" />
            <Stop offset="1" stopColor="#4F46E5" />
          </LinearGradient>
        </Defs>
        <Rect width="340" height="200" fill="url(#nightSky)" />
        {/* Twinkling stars */}
        <Circle cx="46" cy="34" r="2.2" fill="#FDE68A" />
        <Circle cx="92" cy="58" r="1.8" fill="#FFFFFF" opacity="0.85" />
        <Circle cx="138" cy="28" r="2.4" fill="#FDE68A" />
        <Circle cx="212" cy="44" r="1.7" fill="#FFFFFF" opacity="0.9" />
        <Circle cx="305" cy="72" r="2.1" fill="#FDE68A" />
        {/* Crescent Moon */}
        <Circle cx="276" cy="40" r="20" fill="#FDE68A" />
        <Circle cx="284" cy="36" r="17" fill="#3730A3" />
        {/* Rolling night hills */}
        <Path d="M0 144 Q90 124 185 142 Q265 154 340 134 L340 200 L0 200 Z" fill="#1E1B4B" />
        <Ellipse cx="170" cy="166" rx="84" ry="13" fill="#818CF8" opacity="0.25" />
      </Svg>
    );
  }

  // Default 'home' sunny meadow
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 340 200"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <LinearGradient id="homeSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F5FCF1" />
          <Stop offset="1" stopColor="#E3F5D9" />
        </LinearGradient>
      </Defs>
      <Rect width="340" height="200" fill="url(#homeSky)" />
      <Circle cx="284" cy="40" r="26" fill="#FFE89E" />
      <Ellipse cx="68" cy="42" rx="30" ry="12" fill="#FFFFFF" opacity="0.88" />
      <Ellipse cx="92" cy="46" rx="20" ry="9" fill="#FFFFFF" opacity="0.88" />
      <Path d="M0 138 Q95 114 190 134 Q270 148 340 128 L340 200 L0 200 Z" fill="#CEEBB9" />
      {/* Little meadow flowers */}
      <Circle cx="46" cy="156" r="4" fill="#FBBF24" />
      <Circle cx="294" cy="154" r="4" fill="#F472B6" />
      <Ellipse cx="170" cy="166" rx="80" ry="13" fill="#75C94A" opacity="0.22" />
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
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <SceneBackdrop scene={scene} />
      </View>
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
