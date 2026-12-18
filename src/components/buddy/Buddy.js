import React from 'react';
import useAppStore from '../../store/useAppStore';
import Buddy2D from './Buddy2D';
import BuddySceneCard from './BuddySceneCard';

const CASUAL_SCENES = new Set(['home', 'profile', 'social', 'park', 'beach', 'night']);

export default function Buddy({ scene = null, cardStyle, ...props }) {
  const equippedScarf = useAppStore((s) => s.progress.equippedScarf);
  const equippedHat = useAppStore((s) => s.progress.equippedHat);
  const equippedGlasses = useAppStore((s) => s.progress.equippedGlasses);
  const equippedOutfit = useAppStore((s) => s.progress.equippedOutfit);
  const equippedHomeScene = useAppStore((s) => s.progress.equippedHomeScene);

  const resolvedScene = scene === 'home' && equippedHomeScene ? equippedHomeScene : scene;

  const character = (
    <Buddy2D
      enableTapLines={CASUAL_SCENES.has(resolvedScene)}
      equippedScarf={equippedScarf}
      equippedHat={equippedHat}
      equippedGlasses={equippedGlasses}
      equippedOutfit={equippedOutfit}
      {...props}
    />
  );

  if (resolvedScene) {
    return (
      <BuddySceneCard scene={resolvedScene} style={cardStyle}>
        {character}
      </BuddySceneCard>
    );
  }

  return character;
}
