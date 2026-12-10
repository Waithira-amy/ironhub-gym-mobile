import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, styles } from '../theme/styles';

export default function SplashView() {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2850,
        useNativeDriver: false,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['8%', '100%'],
  });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.SURFACE} />
      <View
        style={[
          styles.phoneFrame,
          {
            backgroundColor: COLORS.SURFACE,
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 44,
            paddingHorizontal: 28,
          },
        ]}
      >
        {/* Top Location / Club Pill */}
        <View
          style={{
            backgroundColor: COLORS.BG,
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#E5E7EB',
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: '800',
              color: COLORS.TEXT_MUTED,
              letterSpacing: 1,
            }}
          >
            NAIROBI • KILIMANI
          </Text>
        </View>

        {/* Center Brand Emblem & Typography */}
        <Animated.View
          style={{
            alignItems: 'center',
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          }}
        >
          {/* Outer Soft Halo Ring */}
          <View
            style={{
              width: 136,
              height: 136,
              borderRadius: 44,
              backgroundColor: '#EEF2FF',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 24,
            }}
          >
            {/* Inner Primary Icon Badge */}
            <View
              style={{
                width: 92,
                height: 92,
                borderRadius: 28,
                backgroundColor: COLORS.PRIMARY,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: COLORS.PRIMARY,
                shadowOpacity: 0.28,
                shadowRadius: 16,
                elevation: 8,
              }}
            >
              <Ionicons name="barbell" size={44} color="#FFFFFF" />
            </View>
          </View>

          <Text
            style={{
              fontSize: 28,
              fontWeight: '900',
              color: COLORS.TEXT_DARK,
              letterSpacing: 1.6,
              textAlign: 'center',
            }}
          >
            IRON GYM HUB
          </Text>

          <View
            style={{
              backgroundColor: COLORS.YELLOW_TAG,
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
              marginTop: 10,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                fontWeight: '800',
                color: COLORS.TEXT_DARK,
                letterSpacing: 1.1,
              }}
            >
              FITNESS • COMMUNITY • GEAR
            </Text>
          </View>
        </Animated.View>

        {/* Bottom Smooth 3-Second Progress Indicator */}
        <View style={{ width: '75%', alignItems: 'center' }}>
          <View
            style={{
              width: '100%',
              height: 5,
              borderRadius: 4,
              backgroundColor: COLORS.CARD_IMG_BG,
              overflow: 'hidden',
            }}
          >
            <Animated.View
              style={{
                width: progressWidth,
                height: '100%',
                borderRadius: 4,
                backgroundColor: COLORS.PRIMARY,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '600',
              color: COLORS.TEXT_MUTED,
              marginTop: 10,
            }}
          >
            Preparing your workout space...
          </Text>
        </View>
      </View>
    </View>
  );
}