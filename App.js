import React, { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import AppNavigator from './navigation/AppNavigator';
import SplashScreen from './components/SplashScreen';

export default function App() {
  const [isSplashFinished, setIsSplashFinished] = useState(false);

  useEffect(() => {
    // Инициализируем AppMetrica только на телефоне (не на вебе)
    if (Platform.OS !== 'web') {
      try {
        const AppMetrica = require('@appmetrica/react-native-analytics').default;
        AppMetrica.activate({
          apiKey: 'd7b13c83-a860-42b9-bf21-3bdecf957413', // ваш SDK ключ
          sessionTimeout: 120,
          logs: true, // на проде лучше false
        });
      } catch (e) {
        console.log('AppMetrica init error:', e.message);
      }
    }
  }, []);

  if (!isSplashFinished) {
    return <SplashScreen onFinish={() => setIsSplashFinished(true)} />;
  }

  return <AppNavigator />;
}