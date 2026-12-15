import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { APP_CONFIG } from '../../constants/configuration';

const hasValidConfig =
  Boolean(APP_CONFIG.supabaseUrl) &&
  Boolean(APP_CONFIG.supabaseAnonKey) &&
  !APP_CONFIG.supabaseUrl.includes('your-project-id') &&
  !APP_CONFIG.supabaseAnonKey.includes('your-supabase-anon-key');

export const isSupabaseConfigured = hasValidConfig;

export const supabase = hasValidConfig
  ? createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export default supabase;
