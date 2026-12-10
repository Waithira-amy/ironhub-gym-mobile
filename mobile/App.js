import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIronHubController } from './src/controllers/useIronHubController';
import { COLORS, styles } from './src/theme/styles';
import SplashView from './src/views/SplashView';
import AuthView from './src/views/AuthView';
import GymView from './src/views/GymView';
import GroupsView from './src/views/GroupsView';
import StoreView from './src/views/StoreView';
import CartView from './src/views/CartView';
import HubView from './src/views/HubView';

export default function App() {
  const ctrl = useIronHubController();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashView />;
  }

  if (!ctrl.user) {
    return (
      <AuthView
        backendError={ctrl.backendError}
        onRetryBackend={() => ctrl.refreshAll()}
        onAuthSuccess={ctrl.handleAuthSuccess}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.BG} />
      <View style={styles.phoneFrame}>
        {/* Top Bar with IRON GYM HUB Brand Emblem */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => ctrl.setTab('gym')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                backgroundColor: COLORS.PRIMARY,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: COLORS.PRIMARY,
                shadowOpacity: 0.25,
                shadowRadius: 6,
                elevation: 3,
              }}
            >
              <Ionicons name="barbell" size={18} color="#FFFFFF" />
            </View>
            <View>
              <Text style={[styles.brandLogo, { fontSize: 17, letterSpacing: 0.8 }]}>
                IRON GYM HUB
              </Text>
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: '700',
                  color: COLORS.TEXT_MUTED,
                  letterSpacing: 0.5,
                }}
              >
                FITNESS • COMMUNITY • GEAR
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconCircle} onPress={() => ctrl.setTab('cart')}>
              <Ionicons name="bag-handle-outline" size={19} color={COLORS.TEXT_DARK} />
              {ctrl.cartCount > 0 && (
                <View style={styles.cartDot}>
                  <Text style={styles.cartDotText}>{ctrl.cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.profilePill} onPress={ctrl.handleLogout}>
              <Text style={styles.profilePillText}>
                {ctrl.user.name.split(' ')[0]} • Out
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {ctrl.backendError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{ctrl.backendError}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => ctrl.refreshAll()}>
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {ctrl.loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {ctrl.tab === 'gym' && <GymView ctrl={ctrl} />}
            {ctrl.tab === 'groups' && <GroupsView ctrl={ctrl} />}
            {ctrl.tab === 'store' && <StoreView ctrl={ctrl} />}
            {ctrl.tab === 'cart' && <CartView ctrl={ctrl} />}
            {ctrl.tab === 'hub' && <HubView ctrl={ctrl} />}
          </ScrollView>
        )}

        {/* Floating Pill Bottom Navigation */}
        <View style={styles.floatingNavWrap}>
          <View style={styles.floatingNav}>
            {[
              { key: 'gym', icon: 'barbell-outline', label: 'Gym' },
              { key: 'groups', icon: 'people-outline', label: 'CGs' },
              { key: 'store', icon: 'storefront-outline', label: 'Store' },
              { key: 'cart', icon: 'bag-outline', label: 'Cart' },
              { key: 'hub', icon: 'person-outline', label: 'Hub' },
            ].map((item) => {
              const active = ctrl.tab === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.navItem, active && styles.navItemActive]}
                  onPress={() => ctrl.setTab(item.key)}
                >
                  <Ionicons
                    name={item.icon}
                    size={19}
                    color={active ? '#FFFFFF' : COLORS.TEXT_MUTED}
                  />
                  {active && <Text style={styles.navLabelActive}>{item.label}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}