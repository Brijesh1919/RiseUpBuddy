import React from 'react';
import Buddy2D from './Buddy2D';
import Buddy3D from './Buddy3D';
import BuddyGLB from './BuddyGLB';

/**
 * Switch between:
 * - 'glb' : Real-time 3D .glb model with Mixamo bone animations & touch-to-rotate
 * - '3d'  : Cutout-rigged 3D PNGs + Lottie + Reanimated
 * - '2d'  : Real-time rigged SVG Buddy
 */
export const BUDDY_RENDER_MODE = 'glb';

export default function Buddy(props) {
  if (BUDDY_RENDER_MODE === '2d') {
    return <Buddy2D {...props} />;
  }
  if (BUDDY_RENDER_MODE === '3d') {
    return <Buddy3D {...props} />;
  }
  return <BuddyGLB {...props} />;
}
