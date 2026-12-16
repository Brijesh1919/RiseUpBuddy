# RiseUpBuddy

**Learn something new. Grow a little every day.**

An interactive, gamified self-improvement mobile application built with **React Native + Expo (JavaScript)** for **Android** and **iOS**, featuring **Buddy**, your personal growth companion.

## Tech Stack
- **Mobile Framework:** React Native + Expo SDK 58 (JavaScript ES6+)
- **Navigation:** React Navigation (Bottom Tabs + Native Stacks)
- **Animations & Gestures:** React Native Reanimated, React Native Gesture Handler, React Native SVG
- **State & Storage:** Zustand + AsyncStorage (offline-first resilience)
- **Backend:** Supabase (Auth, PostgreSQL, Row Level Security, RPC)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your Supabase project URL and anon key (never add `service_role` keys):
   ```bash
   cp .env.example .env
   ```

3. **Run on Android / iOS**
   ```bash
   npx expo start
   ```
   Press `a` for Android emulator/device or `i` for iOS simulator.

4. **Database Setup (Supabase)**
   Run `src/database/supabase/migrations/001_initial_schema.sql` and `src/database/supabase/seed/seed_data.sql` in your Supabase SQL Editor.

## Verification Commands
```bash
npx expo lint
npx expo-doctor
npx expo export --platform android --output-dir dist-android
```
