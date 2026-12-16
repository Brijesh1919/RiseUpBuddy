export const APP_CONFIG = {
  appName: 'RiseUpBuddy',
  tagline: 'Learn something new. Grow a little every day.',
  mascotName: 'Buddy',
  dailyGoalActivities: 3,
  xpPerLevelBase: 100,
  xpLevelMultiplier: 1.25,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  googleClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
};

export const ATTRIBUTES = [
  { key: 'knowledge', label: 'Knowledge', color: '#2563EB', bg: '#E6F3FF', icon: 'BookOpen' },
  { key: 'strength', label: 'Strength', color: '#EA580C', bg: '#FFECE2', icon: 'Dumbbell' },
  { key: 'focus', label: 'Focus', color: '#7C3AED', bg: '#F0EBFF', icon: 'Target' },
  { key: 'discipline', label: 'Discipline', color: '#3D8736', bg: '#EAF7E3', icon: 'ShieldCheck' },
  { key: 'wellness', label: 'Wellness', color: '#D97706', bg: '#FFF3CC', icon: 'Heart' },
];

export const INTEREST_OPTIONS = [
  'Vocabulary & Language',
  'Science & Nature',
  'Technology & AI',
  'History & Culture',
  'Psychology & Mindset',
  'Business & Finance',
  'Memory & Brain Games',
  'Fitness & Wellness',
];

export const AGE_RANGES = ['13–17', '18–24', '25–34', '35–44', '45+'];
export const DAILY_TIME_OPTIONS = ['5 mins', '10 mins', '15 mins', '25+ mins'];
export const DIFFICULTY_OPTIONS = ['Gentle', 'Balanced', 'Challenge Me'];

export default APP_CONFIG;
