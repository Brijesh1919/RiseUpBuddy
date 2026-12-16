import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { GLView } from 'expo-gl';
import { loadTextureAsync } from 'expo-three';
import LottieView from 'lottie-react-native';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BookOpen, Heart, Sparkles } from 'lucide-react-native';
import COLORS from '../../constants/colors';
import { RADIUS, SHADOWS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';

const BUDDY_MESH_GLB = require('../../../assets/models/buddy-mesh.glb');
const BUDDY_COLOR_JPG = require('../../../assets/models/buddy-color.jpg');
const CELEBRATION_LOTTIE = require('../../../assets/animations/buddy/celebration-sparkles.json');

const SIZE_MAP = {
  sm: 96,
  md: 148,
  lg: 192,
  xl: 240,
};

/**
 * Real-time 3D .glb Buddy renderer using expo-gl + three + expo-three.
 * Drives Buddy's 65 Mixamo bones in real time (wave, jump, head-tilt, breathing)
 * and supports interactive touch-to-rotate.
 */
export default function BuddyGLB({
  expression = 'happy',
  animation = 'idle',
  size = 'md',
  message = '',
  reducedMotionOverride = false,
  onAnimationComplete,
  style,
}) {
  const [loading, setLoading] = useState(true);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  const stateRef = useRef({ expression, animation, reduceMotion: false });
  const userYawRef = useRef(0);
  const rafRef = useRef(null);
  const mountedRef = useRef(true);
  const animStartRef = useRef(0);
  const notifiedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mountedRef.current) setSystemReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setSystemReduceMotion(enabled);
    });
    return () => {
      mountedRef.current = false;
      sub?.remove?.();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const reduceMotion = systemReduceMotion || reducedMotionOverride || animation === 'none';

  useEffect(() => {
    stateRef.current = { expression, animation, reduceMotion };
    animStartRef.current = Date.now();
    notifiedRef.current = false;
  }, [expression, animation, reduceMotion]);

  const lastTouchXRef = useRef(null);

  const handleTouchStart = (e) => {
    lastTouchXRef.current = e.nativeEvent.pageX;
  };

  const handleTouchMove = (e) => {
    const x = e.nativeEvent.pageX;
    if (lastTouchXRef.current !== null) {
      userYawRef.current += (x - lastTouchXRef.current) * 0.012;
    }
    lastTouchXRef.current = x;
  };

  const handleTouchEnd = () => {
    lastTouchXRef.current = null;
  };

  const onContextCreate = async (gl) => {
    let step = 'init';
    try {
      step = 'renderer';
      if (!gl) throw new Error('GLView context is null');
      // Prevent EXGL from spamming unsupported pixelStorei warnings every frame
      const origPixelStorei = gl.pixelStorei?.bind(gl);
      if (origPixelStorei) {
        gl.pixelStorei = (pname, param) => {
          if (pname === gl.UNPACK_ALIGNMENT || pname === gl.PACK_ALIGNMENT) {
            origPixelStorei(pname, param);
          }
        };
      }

      const width = gl.drawingBufferWidth || 300;
      const height = gl.drawingBufferHeight || 300;
      const canvasShim = {
        width,
        height,
        clientWidth: width,
        clientHeight: height,
        style: {},
        addEventListener: () => { },
        removeEventListener: () => { },
      };

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasShim,
        context: gl,
      });
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        38,
        gl.drawingBufferWidth / gl.drawingBufferHeight,
        0.1,
        100
      );
      camera.position.set(0, 0.95, 3.15);
      camera.lookAt(0, 0.85, 0);

      // Balanced studio lighting so golden-orange & cream fur colors stay rich
      const ambient = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfffaf0, 0.55);
      keyLight.position.set(2.2, 3.5, 3.5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xeaf7e3, 0.25);
      rimLight.position.set(-2.5, 1.5, -1.5);
      scene.add(rimLight);

      step = 'downloadAsset';
      const meshAsset = Asset.fromModule(BUDDY_MESH_GLB);
      await meshAsset.downloadAsync();
      const uri = meshAsset.localUri || meshAsset.uri;

      step = 'readArrayBuffer';
      let arrayBuffer;
      try {
        arrayBuffer = await new File(uri).arrayBuffer();
      } catch {
        const res = await fetch(uri);
        arrayBuffer = await res.arrayBuffer();
      }

      step = 'gltfParse';
      const gltf = await new Promise((resolve, reject) => {
        const loader = new GLTFLoader();
        loader.parse(arrayBuffer, '', resolve, reject);
      });
      if (!mountedRef.current) return;

      step = 'loadTexture';
      const colorTexture = await loadTextureAsync({ asset: BUDDY_COLOR_JPG });
      colorTexture.flipY = false;
      colorTexture.minFilter = THREE.LinearFilter;
      colorTexture.magFilter = THREE.LinearFilter;
      colorTexture.generateMipmaps = false;

      step = 'setupScene';
      const model = gltf.scene;
      model.traverse((child) => {
        if (child.isMesh) {
          child.material = new THREE.MeshLambertMaterial({
            map: colorTexture,
          });
        }
      });

      // Normalize scale & center at origin
      const box = new THREE.Box3().setFromObject(model);
      const sizeVec = new THREE.Vector3();
      const centerVec = new THREE.Vector3();
      box.getSize(sizeVec);
      box.getCenter(centerVec);

      const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z) || 1;
      const targetScale = 1.65 / maxDim;
      model.scale.setScalar(targetScale);
      model.position.set(
        -centerVec.x * targetScale,
        -box.min.y * targetScale,
        -centerVec.z * targetScale
      );

      // Collect Mixamo bones & store rest rotations (supports both mixamorig:X and mixamorigX)
      const bones = {};
      const restRot = {};
      model.traverse((obj) => {
        if (obj.isBone && obj.name) {
          const shortName = obj.name.replace(/^mixamorig[:_]?/i, '');
          bones[shortName] = obj;
          restRot[shortName] = {
            x: obj.rotation.x,
            y: obj.rotation.y,
            z: obj.rotation.z,
          };
        }
      });

      const rootGroup = new THREE.Group();
      model.rotation.y = -Math.PI / 2;
      rootGroup.add(model);
      scene.add(rootGroup);
      setLoading(false);

      const setBoneOffset = (shortName, rx = 0, ry = 0, rz = 0) => {
        const b = bones[shortName];
        const r = restRot[shortName];
        if (!b || !r) return;
        b.rotation.x = r.x + rx;
        b.rotation.y = r.y + ry;
        b.rotation.z = r.z + rz;
      };

      const renderLoop = () => {
        if (!mountedRef.current) return;
        try {
          const { expression: expr, animation: anim, reduceMotion: rm } = stateRef.current;
          const elapsed = (Date.now() - animStartRef.current) / 1000;
          const t = Date.now() * 0.001;

          rootGroup.rotation.y = userYawRef.current + (rm ? 0 : Math.sin(t * 0.9) * 0.1);

          if (rm) {
            Object.keys(bones).forEach((name) => setBoneOffset(name, 0, 0, 0));
            rootGroup.position.y = 0;
          } else if (expr === 'sleeping') {
            rootGroup.position.y = 0;
            setBoneOffset('Head', 0.28, 0, 0.12);
            setBoneOffset('Spine1', Math.sin(t * 1.4) * 0.04, 0, 0);
            setBoneOffset('LeftArm', 0, 0, 0.25);
            setBoneOffset('RightArm', 0, 0, -0.25);
          } else if (anim === 'welcome') {
            rootGroup.position.y = Math.abs(Math.sin(t * 3.5)) * 0.06;
            setBoneOffset('Head', Math.sin(t * 3) * 0.08, Math.sin(t * 2) * 0.12, 0);
            setBoneOffset('Spine1', Math.sin(t * 2.5) * 0.04, 0, 0);
            setBoneOffset('RightArm', -0.15, 0, -0.22 + Math.sin(t * 7) * 0.2);
            setBoneOffset('RightForeArm', 0, 0, -0.15 + Math.sin(t * 7) * 0.25);
            setBoneOffset('LeftArm', -0.2, 0, -0.45 - Math.sin(t * 7) * 0.15);
            setBoneOffset('LeftForeArm', 0, 0, 0.35);
            if (elapsed > 2.0 && !notifiedRef.current) {
              notifiedRef.current = true;
              onAnimationComplete?.();
            }
          } else if (anim === 'celebrate' || anim === 'levelUp' || expr === 'excited') {
            const jumpHeight = anim === 'levelUp' ? 0.2 : 0.14;
            rootGroup.position.y = Math.abs(Math.sin(t * 5.2)) * jumpHeight;
            setBoneOffset('Spine1', -0.06 + Math.sin(t * 5.2) * 0.06, 0, 0);
            setBoneOffset('Head', -0.08, Math.sin(t * 4) * 0.12, 0);
            setBoneOffset('RightArm', -0.2, 0, -0.35 + Math.sin(t * 7) * 0.22);
            setBoneOffset('RightForeArm', 0, 0, -0.15);
            setBoneOffset('LeftArm', -0.35, 0, -0.85 - Math.sin(t * 7) * 0.22);
            setBoneOffset('LeftForeArm', 0, 0, 0.45);
            if ((anim === 'celebrate' || anim === 'levelUp') && elapsed > 1.8 && !notifiedRef.current) {
              notifiedRef.current = true;
              onAnimationComplete?.();
            }
          } else if (expr === 'thinking' || anim === 'loading') {
            // Subtle head tilt & gentle breathing (keeps arms natural without twisting)
            rootGroup.position.y = Math.sin(t * 2.0) * 0.02;
            setBoneOffset('Spine1', Math.sin(t * 2.0) * 0.03, 0, 0);
            setBoneOffset('Head', -0.05 + Math.sin(t * 1.6) * 0.04, Math.sin(t * 1.2) * 0.08, 0.18);
            setBoneOffset('RightArm', 0.15, 0, 0.25);
            setBoneOffset('RightForeArm', 0.2, 0, 0.35);
            setBoneOffset('LeftArm', 0, 0, 0);
            setBoneOffset('LeftForeArm', 0, 0, 0);
          } else {
            // Lively idle breathing + head look + gentle dual-arm sway
            rootGroup.position.y = Math.sin(t * 2.4) * 0.035;
            setBoneOffset('Spine1', Math.sin(t * 2.4) * 0.05, 0, 0);
            setBoneOffset('Head', Math.sin(t * 1.7) * 0.06, Math.sin(t * 1.2) * 0.12, 0);
            setBoneOffset('RightArm', 0, 0, -0.08 + Math.sin(t * 3.0) * 0.12);
            setBoneOffset('RightForeArm', 0, 0, Math.sin(t * 3.0) * 0.14);
            setBoneOffset('LeftArm', -0.1, 0, -0.25 - Math.sin(t * 3.0) * 0.12);
            setBoneOffset('LeftForeArm', 0, 0, 0.18);
          }

          renderer.render(scene, camera);
          gl.endFrameEXP();
          rafRef.current = requestAnimationFrame(renderLoop);
        } catch (renderErr) {
          console.warn(
            `[BuddyGLB] Render error: ${renderErr?.name || ''} | ${renderErr?.message || String(renderErr)} | ${String(renderErr?.stack || '').slice(0, 400)}`
          );
        }
      };

      step = 'firstRender';
      renderLoop();
    } catch (err) {
      const msg = `[BuddyGLB] Failed at ${step} | name=${err?.name} | msg=${err?.message} | raw=${String(err)}`;
      console.warn(msg);
      if (mountedRef.current) setLoading(false);
    }
  };

  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size] || SIZE_MAP.md;

  const showLottieOverlay =
    !reduceMotion &&
    (expression === 'excited' ||
      animation === 'celebrate' ||
      animation === 'levelUp' ||
      animation === 'xp');

  const renderBadge = () => {
    if (expression === 'excited' || animation === 'celebrate' || animation === 'levelUp') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softYellow }]}>
          <Sparkles size={14} color={COLORS.yellowAccent} />
        </View>
      );
    }
    if (expression === 'teaching') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softBlue }]}>
          <BookOpen size={14} color={COLORS.blueAccent} />
        </View>
      );
    }
    if (expression === 'encouraging') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softPeach }]}>
          <Heart size={14} color={COLORS.peachAccent} fill={COLORS.peachAccent} />
        </View>
      );
    }
    if (expression === 'thinking') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softPurple }]}>
          <Text style={[styles.badgeText, { color: COLORS.purpleAccent }]}>•••</Text>
        </View>
      );
    }
    if (expression === 'sleeping') {
      return (
        <View style={[styles.badge, { backgroundColor: COLORS.softBlue }]}>
          <Text style={[styles.badgeText, { color: COLORS.blueAccent }]}>Zzz</Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={[styles.wrapper, style]}>
      {Boolean(message) && (
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{message}</Text>
        </View>
      )}
      <View
        style={[styles.stage, { width: pixelSize, height: pixelSize }]}
        onStartShouldSetResponder={() => true}
        onResponderGrant={handleTouchStart}
        onResponderMove={handleTouchMove}
        onResponderRelease={handleTouchEnd}
      >
        {showLottieOverlay && (
          <LottieView
            source={CELEBRATION_LOTTIE}
            autoPlay
            loop={expression === 'excited'}
            style={[styles.lottieOverlay, { width: pixelSize * 1.25, height: pixelSize * 1.25 }]}
            pointerEvents="none"
          />
        )}
        <GLView
          style={{ width: pixelSize, height: pixelSize }}
          onContextCreate={onContextCreate}
        />
        {loading && (
          <View style={styles.loaderOverlay} pointerEvents="none">
            <ActivityIndicator size="small" color={COLORS.primaryGreen} />
          </View>
        )}
        {renderBadge()}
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
  lottieOverlay: {
    position: 'absolute',
    zIndex: 2,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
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
    fontSize: 11,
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
