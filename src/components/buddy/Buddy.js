import React from 'react';
import Buddy2D from './Buddy2D';
import BuddySceneCard from './BuddySceneCard';

const CASUAL_SCENES = new Set(['home', 'profile', 'social']);

export default function Buddy({ scene = null, cardStyle, ...props }) {
  const character = (
    <Buddy2D enableTapLines={CASUAL_SCENES.has(scene)} {...props} />
  );

  if (scene) {
    return (
      <BuddySceneCard scene={scene} style={cardStyle}>
        {character}
      </BuddySceneCard>
    );
  }

  return character;
}
