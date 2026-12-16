import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Lock, Mail, User } from 'lucide-react-native';
import Buddy from '../../components/buddy/Buddy';
import PrimaryButton from '../../components/buttons/PrimaryButton';
import ScreenWrapper from '../../components/common/ScreenWrapper';
import COLORS from '../../constants/colors';
import { RADIUS, SPACING } from '../../constants/spacing';
import TYPOGRAPHY from '../../constants/typography';
import { isSupabaseConfigured, supabase } from '../../services/supabase/client';
import useAppStore from '../../store/useAppStore';

export default function AuthScreen() {
  const signIn = useAppStore((s) => s.signIn);
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      Alert.alert('Check Email', 'Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      if (isSupabaseConfigured && supabase) {
        setLoading(true);
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
        setLoading(false);
        if (error) {
          Alert.alert('Reset Failed', error.message);
          return;
        }
      }
      Alert.alert('Reset Link Sent', `If an account exists for ${trimmedEmail}, check your inbox for recovery instructions.`);
      setMode('signin');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password Too Short', 'Please enter at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        if (mode === 'signup') {
          const { data, error } = await supabase.auth.signUp({
            email: trimmedEmail,
            password,
            options: { data: { full_name: name.trim() || 'Learner' } },
          });
          if (error) throw error;
          if (!data.session) {
            Alert.alert('Verify Email', 'Please check your email to confirm your account, then sign in.');
            setMode('signin');
            setLoading(false);
            return;
          }
        } else {
          const { error } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });
          if (error) throw error;
        }
      }

      await signIn({
        email: trimmedEmail,
        name: name.trim() || trimmedEmail.split('@')[0],
      });
    } catch (err) {
      Alert.alert('Authentication Error', err?.message || 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialAuth = async (provider) => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signInWithOAuth({ provider });
      } catch (err) {
        Alert.alert('Sign-In Notice', err?.message || `Unable to start ${provider} sign-in.`);
      }
      return;
    }
    // Local demo mode when Supabase env vars are not yet configured
    await signIn({
      email: `${provider}.learner@riseupbuddy.app`,
      name: 'Alex',
    });
  };

  return (
    <ScreenWrapper scrollable keyboardAware>
      <View style={styles.header}>
        <Buddy
          expression={mode === 'signup' ? 'excited' : 'happy'}
          animation="welcome"
          size="md"
          message={
            mode === 'forgot'
              ? 'No worries! Let’s recover your account.'
              : 'Hi! I’m Buddy. Ready to grow 1% better together?'
          }
        />
        <Text style={styles.brand}>
          RiseUp<Text style={styles.brandAccent}>Buddy</Text>
        </Text>
        <Text style={styles.tagline}>Learn something new. Grow a little every day.</Text>
      </View>

      <View style={styles.form}>
        {mode === 'signup' && (
          <View style={styles.inputRow}>
            <User size={18} color={COLORS.secondaryText} />
            <TextInput
              style={styles.input}
              placeholder="Your first name"
              placeholderTextColor={COLORS.mutedText}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>
        )}

        <View style={styles.inputRow}>
          <Mail size={18} color={COLORS.secondaryText} />
          <TextInput
            style={styles.input}
            placeholder="Email address"
            placeholderTextColor={COLORS.mutedText}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {mode !== 'forgot' && (
          <View style={styles.inputRow}>
            <Lock size={18} color={COLORS.secondaryText} />
            <TextInput
              style={styles.input}
              placeholder="Password (6+ characters)"
              placeholderTextColor={COLORS.mutedText}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
        )}

        <PrimaryButton
          title={
            mode === 'signin'
              ? 'Sign In'
              : mode === 'signup'
              ? 'Create Account'
              : 'Send Recovery Email'
          }
          onPress={handleEmailAuth}
          loading={loading}
          style={styles.submitBtn}
        />

        {mode === 'signin' && (
          <Pressable onPress={() => setMode('forgot')} style={styles.linkBtn}>
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>
        )}

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>or continue with</Text>
          <View style={styles.divider} />
        </View>

        <View style={styles.socialRow}>
          <PrimaryButton
            title="Google"
            variant="secondary"
            onPress={() => handleSocialAuth('google')}
            style={styles.socialBtn}
          />
          {Platform.OS === 'ios' && (
            <PrimaryButton
              title="Apple"
              variant="secondary"
              onPress={() => handleSocialAuth('apple')}
              style={styles.socialBtn}
            />
          )}
        </View>

        <PrimaryButton
          title="Quick Guest Start"
          variant="ghost"
          onPress={() => signIn({ email: 'guest@riseupbuddy.app', name: 'Alex' })}
          style={styles.guestBtn}
        />

        <Pressable
          onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          style={styles.switchBtn}
        >
          <Text style={styles.switchText}>
            {mode === 'signin'
              ? 'New to RiseUpBuddy? Create an account'
              : 'Already have an account? Sign in'}
          </Text>
        </Pressable>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
  brand: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
    fontFamily: Platform.select({ ios: 'AvenirNext-Heavy', android: 'sans-serif-black' }),
    letterSpacing: -0.6,
    color: COLORS.primaryText,
    marginTop: SPACING.sm,
  },
  brandAccent: {
    color: COLORS.darkGreen,
  },
  tagline: {
    ...TYPOGRAPHY.body,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  form: {
    gap: SPACING.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryBackground,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    height: 54,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.primaryText,
  },
  submitBtn: {
    marginTop: SPACING.xs,
  },
  linkBtn: {
    alignSelf: 'flex-end',
    paddingVertical: SPACING.xs,
  },
  linkText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.darkGreen,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.sm,
    gap: SPACING.md,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.mutedText,
  },
  socialRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  socialBtn: {
    flex: 1,
  },
  guestBtn: {
    marginTop: SPACING.xs,
  },
  switchBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  switchText: {
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.darkGreen,
  },
});
