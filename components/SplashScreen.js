import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function SplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(0.8)).current;
  const pulseOffset = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();

    Animated.spring(heartScale, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.timing(pulseOffset, {
        toValue: 100,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: false, // для SVG пульса нужно false
      })
    ).start();

    setTimeout(() => {
      Animated.timing(textFade, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    }, 600);

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => {
        if (onFinish) onFinish();
      });
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  // Контур сердца
  const heartPath = "M 50 88 C 50 88 12 60 12 35 C 12 15 25 8 35 8 C 43 8 50 15 50 22 C 50 15 57 8 65 8 C 75 8 88 15 88 35 C 88 60 50 88 50 88 Z";

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#F2F3F5', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        
        <Animated.View style={{ transform: [{ scale: heartScale }], marginBottom: 30 }}>
          <View style={styles.heartWrap}>
            <Svg width={180} height={180} viewBox="0 0 100 100">
              <Defs>
                <SvgLinearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#FF5252" />
                  <Stop offset="1" stopColor="#D32F2F" />
                </SvgLinearGradient>
              </Defs>

              {/* Залитое сердце с градиентом */}
              <Path d={heartPath} fill="url(#heartGrad)" />

              {/* Линия пульса (ЭКГ) поверх сердца */}
              <AnimatedPath
                d="M 25 50 L 40 50 L 45 35 L 50 65 L 55 45 L 60 50 L 75 50"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="10, 10"
                strokeDashoffset={pulseOffset}
                opacity={0.9}
              />
            </Svg>
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: textFade, alignItems: 'center' }}>
          <Text style={styles.title}>
            <Text style={{ color: '#E53935' }}>Док</Text>
            <Text style={{ color: '#21A038' }}>Рядом</Text>
          </Text>
          <Text style={styles.subtitle}>Медицинская помощь</Text>
        </Animated.View>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F2F3F5' },
  content: { alignItems: 'center' },
  heartWrap: {
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    backgroundColor: 'transparent',
  },
  title: { fontSize: 34, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: '#6B7280', marginTop: 6, fontWeight: '500', letterSpacing: 0.5 },
});
