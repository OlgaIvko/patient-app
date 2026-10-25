import React, { useEffect } from 'react';
import AppNavigator from './navigation/AppNavigator';
import { ping } from './api/requests';

export default function App() {
  useEffect(() => {
    // Проверка доступности API при старте (только в dev)
    if (__DEV__) {
      ping()
        .then(() => console.log('✅ API доступен'))
        .catch(() =>
          console.warn(
            '⚠️ API недоступен — проверьте Docker и IP в api/config.js'
          )
        );
    }
  }, []);

  return <AppNavigator />;
}