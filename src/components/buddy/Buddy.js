import React from 'react';
import Buddy2D from './Buddy2D';
import Buddy3D from './Buddy3D';
import BuddySceneCard from './BuddySceneCard';

/**
 * Switch between:
 * - '2d' : Real-time rigged SVG Buddy (full facial expressions, blinking,
 *          tail wag, seated breathing, squats, pushups, shoulder rolls, march)
 * - '3d' : Cutout-rigged 3D PNGs + Lottie + Reanimated
 */
export const BUDDY_RENDER_MODE = '2d';

export default function Buddy({ scene = null, cardStyle, ...props }) {
  const character =
    BUDDY_RENDER_MODE === '3d' ? <Buddy3D {...props} /> : <Buddy2D {...props} />;

  if (scene) {
    return (
      <BuddySceneCard scene={scene} style={cardStyle}>
        {character}
      </BuddySceneCard>
    );
  }

  return character;
}
