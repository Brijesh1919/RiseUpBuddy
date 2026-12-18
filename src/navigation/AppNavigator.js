import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Home, Target, Trophy, User } from 'lucide-react-native';
import COLORS from '../constants/colors';
import AuthScreen from '../features/authentication/AuthScreen';
import ChallengesScreen from '../features/challenges/ChallengesScreen';
import HomeScreen from '../features/home/HomeScreen';
import NotificationsScreen from '../features/home/NotificationsScreen';
import RanksScreen from '../features/leaderboard/RanksScreen';
import DailyDiscoveriesScreen from '../features/learning/discoveries/DailyDiscoveriesScreen';
import LearningHubScreen from '../features/learning/LearningHubScreen';
import MemoryChallengeScreen from '../features/learning/memory-games/MemoryChallengeScreen';
import BrainQuizScreen from '../features/learning/quizzes/BrainQuizScreen';
import RevisionArenaScreen from '../features/learning/revision/RevisionArenaScreen';
import WordOfDayScreen from '../features/learning/vocabulary/WordOfDayScreen';
import OnboardingScreen from '../features/onboarding/OnboardingScreen';
import CustomizeBuddyScreen from '../features/profile/CustomizeBuddyScreen';
import ProfileScreen from '../features/profile/ProfileScreen';
import StreakCalendarScreen from '../features/profile/StreakCalendarScreen';
import SettingsScreen from '../features/settings/SettingsScreen';
import useAppStore from '../store/useAppStore';

const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator();
const HomeStack = createNativeStackNavigator();
const LearnStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

const LIGHT_NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.background,
    card: COLORS.background,
    text: COLORS.primaryText,
    border: COLORS.border,
    primary: COLORS.primaryGreen,
  },
};

const STACK_HEADER_OPTS = {
  headerShadowVisible: false,
  headerStyle: { backgroundColor: COLORS.background },
  headerTintColor: COLORS.primaryText,
  headerTitleStyle: { fontWeight: '700' },
};

function renderMissionScreens(Stack) {
  return (
    <>
      <Stack.Screen
        name="WordOfDay"
        component={WordOfDayScreen}
        options={{ title: 'Word of the Day' }}
      />
      <Stack.Screen
        name="DailyDiscoveries"
        component={DailyDiscoveriesScreen}
        options={{ title: 'Daily Discoveries' }}
      />
      <Stack.Screen
        name="BrainQuiz"
        component={BrainQuizScreen}
        options={{ title: 'Brain Quiz' }}
      />
      <Stack.Screen
        name="MemoryChallenge"
        component={MemoryChallengeScreen}
        options={{ title: 'Memory Challenge' }}
      />
      <Stack.Screen
        name="RevisionArena"
        component={RevisionArenaScreen}
        options={{ title: 'Revision Arena' }}
      />
    </>
  );
}

function HomeNavigator() {
  return (
    <HomeStack.Navigator screenOptions={STACK_HEADER_OPTS}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
      <HomeStack.Screen
        name="NotificationsModal"
        component={NotificationsScreen}
        options={{ title: 'Notifications' }}
      />
      {renderMissionScreens(HomeStack)}
    </HomeStack.Navigator>
  );
}

function LearnNavigator() {
  return (
    <LearnStack.Navigator initialRouteName="LearningHub" screenOptions={STACK_HEADER_OPTS}>
      <LearnStack.Screen
        name="LearningHub"
        component={LearningHubScreen}
        options={{ headerShown: false }}
      />
      {renderMissionScreens(LearnStack)}
    </LearnStack.Navigator>
  );
}

function ProfileNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={STACK_HEADER_OPTS}>
      <ProfileStack.Screen
        name="ProfileMain"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <ProfileStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <ProfileStack.Screen
        name="StreakCalendar"
        component={StreakCalendarScreen}
        options={{ title: 'Streak Calendar' }}
      />
      <ProfileStack.Screen
        name="CustomizeBuddy"
        component={CustomizeBuddyScreen}
        options={{ title: 'Style Your Buddy' }}
      />
    </ProfileStack.Navigator>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primaryGreen,
        tabBarInactiveTintColor: COLORS.secondaryText,
        tabBarAllowFontScaling: false,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
        tabBarItemStyle: {
          paddingHorizontal: 0,
        },
        tabBarStyle: {
          backgroundColor: COLORS.background,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 60 + bottomPadding,
          paddingTop: 6,
          paddingBottom: bottomPadding,
        },
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'HomeTab') return <Home size={size} color={color} />;
          if (route.name === 'LearnTab') return <BookOpen size={size} color={color} />;
          if (route.name === 'ChallengesTab') return <Target size={size} color={color} />;
          if (route.name === 'RanksTab') return <Trophy size={size} color={color} />;
          return <User size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeNavigator} options={{ title: 'HOME' }} />
      <Tab.Screen
        name="LearnTab"
        component={LearnNavigator}
        options={{ title: 'LEARN' }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('LearnTab', { screen: 'LearningHub' });
          },
        })}
      />
      <Tab.Screen
        name="ChallengesTab"
        component={ChallengesScreen}
        options={{ title: 'CHALLENGES' }}
      />
      <Tab.Screen name="RanksTab" component={RanksScreen} options={{ title: 'RANKS' }} />
      <Tab.Screen name="ProfileTab" component={ProfileNavigator} options={{ title: 'PROFILE' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const hasCompletedOnboarding = useAppStore((s) => s.profile.hasCompletedOnboarding);

  return (
    <NavigationContainer theme={LIGHT_NAV_THEME}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <RootStack.Screen name="Auth" component={AuthScreen} />
        ) : !hasCompletedOnboarding ? (
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <RootStack.Screen name="Main" component={MainTabs} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
