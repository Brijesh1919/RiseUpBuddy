import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@one_percent_better:';

export const STORAGE_KEYS = {
  AUTH_USER: `${PREFIX}auth_user`,
  PROFILE: `${PREFIX}profile`,
  LEARNING_PROGRESS: `${PREFIX}learning_progress`,
  CHALLENGES_PROGRESS: `${PREFIX}challenges_progress`,
  SOCIAL_DATA: `${PREFIX}social_data`,
  SETTINGS: `${PREFIX}settings`,
};

export async function getStoredItem(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[localStorage] Failed reading ${key}:`, err?.message);
    return fallback;
  }
}

export async function setStoredItem(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[localStorage] Failed writing ${key}:`, err?.message);
    return false;
  }
}

export async function removeStoredItem(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (err) {
    console.warn(`[localStorage] Failed removing ${key}:`, err?.message);
    return false;
  }
}

export async function clearAllAppStorage() {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (err) {
    console.warn('[localStorage] Failed clearing storage:', err?.message);
    return false;
  }
}
