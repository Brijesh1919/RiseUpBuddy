import { createAudioPlayer } from 'expo-audio';

const SOUND_SOURCES = {
  correct: require('../../../assets/sounds/correct.wav'),
  wrong: require('../../../assets/sounds/wrong.wav'),
  xp: require('../../../assets/sounds/xp.wav'),
  levelup: require('../../../assets/sounds/levelup.wav'),
  giggle: require('../../../assets/sounds/giggle.wav'),
};

const playerCache = {};
let soundEffectsEnabled = true;

export function setSoundEffectsEnabled(enabled) {
  soundEffectsEnabled = Boolean(enabled);
}

/**
 * Play a subtle, non-intrusive UI chime if soundEnabled is true in Settings.
 * @param {'correct' | 'wrong' | 'xp' | 'levelup'} name
 */
export async function playSound(name) {
  try {
    if (!soundEffectsEnabled) return;

    const source = SOUND_SOURCES[name];
    if (!source) return;

    if (!playerCache[name]) {
      playerCache[name] = createAudioPlayer(source);
    }

    const player = playerCache[name];
    await player.seekTo(0);
    player.play();
  } catch {
    // Non-fatal: ignore audio errors on devices/emulators without audio output
  }
}

export default { playSound };
