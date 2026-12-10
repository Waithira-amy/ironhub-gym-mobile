import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../models/api';
import { notify } from '../controllers/useIronHubController';
import { COLORS, styles } from '../theme/styles';

export default function AuthView({ onAuthSuccess, backendError, onRetryBackend }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('MEMBER');
  const [goal, setGoal] = useState('Weight Loss');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return notify('Missing Fields', 'Please enter your email address and password.');
    }
    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      await onAuthSuccess(res.user, res.token);
      notify('Logged In', `Welcome back, ${res.user.name}!`);
    } catch (err) {
      notify('Login Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      return notify('Missing Fields', 'Enter your full name, email, and password.');
    }
    if (password.length < 6) {
      return notify('Weak Password', 'Password must be at least 6 characters long.');
    }
    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: {
          name: fullName.trim(),
          email: email.trim(),
          password,
          role,
          fitness_goal: goal,
        },
      });
      await onAuthSuccess(res.user, res.token);
      notify('Account Created', `Welcome to Iron Gym Hub, ${res.user.name}!`);
    } catch (err) {
      notify('Sign Up Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      return notify('Enter Email', 'Type your registered email address first to reset your password.');
    }
    notify(
      'Password Reset Sent',
      `If an account exists for ${email.trim()}, password reset instructions have been sent.`
    );
  };

  const switchToRegister = () => {
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setAuthMode('register');
  };

  const switchToLogin = () => {
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setAuthMode('login');
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.BG} />
      <View style={styles.phoneFrame}>
        <ScrollView contentContainerStyle={styles.authScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.authHero}>
            <View style={styles.authLogoBadge}>
              <Ionicons name="barbell" size={28} color="#FFFFFF" />
            </View>
            <Text style={styles.authBrand}>IRON GYM HUB</Text>
            <Text style={styles.authTagline}>
              Physical-to-Digital Gym • Classes, Fitness CGs & Gear
            </Text>
          </View>

          {backendError && (
            <View style={[styles.errorBanner, { marginHorizontal: 0 }]}>
              <Text style={styles.errorBannerText}>{backendError}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={onRetryBackend}>
                <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.authCard}>
            <Text style={[styles.pageHeading, { marginBottom: 4 }]}>
              {authMode === 'login' ? 'Login' : 'Create Account'}
            </Text>
            <Text style={[styles.mutedSmall, { marginBottom: 8 }]}>
              {authMode === 'login'
                ? 'Sign in with your registered email and password.'
                : 'Create your Iron Gym Hub account to book classes, join CGs & shop gear.'}
            </Text>

            {authMode === 'register' && (
              <>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.TEXT_MUTED}
                />

                <Text style={styles.fieldLabel}>Account Role</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                  {['MEMBER', 'TRAINER'].map((r) => (
                    <TouchableOpacity
                      key={r}
                      style={[
                        styles.filterChip,
                        { backgroundColor: role === r ? COLORS.PRIMARY : COLORS.BG },
                      ]}
                      onPress={() => setRole(r)}
                    >
                      <Text style={[styles.filterChipText, role === r && styles.filterChipTextActive]}>
                        {r === 'MEMBER' ? 'Gym Member' : 'Floor Trainer'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.fieldLabel}>Primary Fitness Goal</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                  {['Weight Loss', 'Muscle Gain', 'Calisthenics', 'Conditioning'].map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={[
                        styles.filterChip,
                        { backgroundColor: goal === g ? COLORS.PRIMARY : COLORS.BG },
                      ]}
                      onPress={() => setGoal(g)}
                    >
                      <Text style={[styles.filterChipText, goal === g && styles.filterChipTextActive]}>
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor={COLORS.TEXT_MUTED}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.fieldLabel}>Password</Text>
            <View
              style={[
                styles.input,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 4,
                  paddingRight: 12,
                },
              ]}
            >
              <TextInput
                style={{
                  flex: 1,
                  color: COLORS.TEXT_DARK,
                  paddingVertical: 9,
                  fontSize: 14,
                }}
                value={password}
                onChangeText={setPassword}
                placeholder={authMode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                placeholderTextColor={COLORS.TEXT_MUTED}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.TEXT_MUTED}
                />
              </TouchableOpacity>
            </View>

            {authMode === 'login' && (
              <TouchableOpacity
                style={{ alignSelf: 'flex-end', marginTop: 8 }}
                onPress={handleForgotPassword}
              >
                <Text style={{ color: COLORS.PRIMARY, fontSize: 12, fontWeight: '700' }}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              disabled={submitting}
              style={styles.fullCtaBtn}
              onPress={authMode === 'login' ? handleLogin : handleRegister}
            >
              <Ionicons
                name={authMode === 'login' ? 'log-in-outline' : 'person-add-outline'}
                size={18}
                color="#FFFFFF"
              />
              <Text style={styles.fullCtaText}>
                {submitting
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Login'
                  : 'Create Account'}
              </Text>
            </TouchableOpacity>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 16,
                gap: 4,
              }}
            >
              <Text style={styles.mutedSmall}>
                {authMode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              </Text>
              <TouchableOpacity
                onPress={authMode === 'login' ? switchToRegister : switchToLogin}
              >
                <Text style={{ color: COLORS.PRIMARY, fontWeight: '800', fontSize: 13 }}>
                  {authMode === 'login' ? 'Sign in' : 'Login'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}