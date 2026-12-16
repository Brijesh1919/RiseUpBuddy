import React from 'react';
import Buddy2D from './Buddy2D';
import BuddySceneCard from './BuddySceneCard';

export default function Buddy({ scene = null, cardStyle, ...props }) {
  const character = <Buddy2D {...props} />;

  if (scene) {
    return (
      <BuddySceneCard scene={scene} style={cardStyle}>
        {character}
      </BuddySceneCard>
    );
  }

  return character;
}
