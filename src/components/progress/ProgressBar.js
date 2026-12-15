import React from 'react';
import { StyleSheet, View } from 'react-native';
import COLORS from '../../constants/colors';
import { RADIUS } from '../../constants/spacing';

export default function ProgressBar({
  progress = 0,
  height = 10,
  color = COLORS.primaryGreen,
  trackColor = COLORS.softGreen,
  style,
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }, style]}>
      <View
        style={[
          styles.fill,
          {
            width: `${Math.round(clamped * 100)}%`,
            backgroundColor: color,
            height,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: RADIUS.full,
  },
});
