import React from 'react';
import { View, Platform, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

export default function GlassView({ children, style, intensity = 40 }) {
  if (Platform.OS === 'web') {
    return (
      <View style={[style, { backgroundColor: 'rgba(255,255,255,0.85)' }]}>
        {children}
      </View>
    );
  }
  return (
    <BlurView intensity={intensity} tint="light" style={style}>
      {children}
    </BlurView>
  );
}