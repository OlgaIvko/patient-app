// import * as Notifications from 'expo-notifications';
// import * as Device from 'expo-device';
// import Constants from 'expo-constants';
// import { Platform, Linking } from 'react-native';
// import { API_URL } from '../api/config';
// import { showAlert } from './showAlert';

// // ==================== ОТКРЫТЬ НАСТРОЙКИ ====================
// const openSettings = () => {
//   if (Platform.OS === 'ios') {
//     Linking.openURL('app-settings:');
//   } else {
//     Linking.openSettings();
//   }
// };

// // ==================== ОБРАБОТЧИК УВЕДОМЛЕНИЙ ====================
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowBanner: true,
//     shouldShowList: true,
//     shouldPlaySound: true,
//     shouldSetBadge: false,
//   }),
// });

// // ==================== РЕГИСТРАЦИЯ ====================
// export async function registerForPushNotifications(userId, role = 'patient') {
//   if (!Device.isDevice) {
//     console.log('Push: нужно реальное устройство (не эмулятор)');
//     return null;
//   }

//   // Android: канал уведомлений
//   if (Platform.OS === 'android') {
//     await Notifications.setNotificationChannelAsync('requests', {
//       name: 'Заявки',
//       importance: Notifications.AndroidImportance.MAX,
//       vibrationPattern: [0, 250, 250, 250],
//       lightColor: '#0A84FF',
//     });
//   }

//   // ==================== РАЗРЕШЕНИЕ ====================
//   const { status: existing } = await Notifications.getPermissionsAsync();
//   let finalStatus = existing;
//   if (existing !== 'granted') {
//     const { status } = await Notifications.requestPermissionsAsync();
//     finalStatus = status;
//   }

//   if (finalStatus !== 'granted') {
//     console.log('Push: разрешение не получено');
//     showAlert(
//       'Уведомления отключены',
//       'Разрешите уведомления в настройках телефона, чтобы получать статус вызова.',
//       [
//         { text: 'Отмена', style: 'cancel' },
//         { text: 'Открыть настройки', onPress: openSettings },
//       ]
//     );
//     return null;
//   }

//   // ==================== ТОКЕН ====================
//   const projectId = Constants.expoConfig?.extra?.eas?.projectId;
//   const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
//   console.log('Expo push token:', token);

//   // ==================== СОХРАНЕНИЕ В БАЗЕ ====================
//   try {
//     const res = await fetch(`${API_URL}/push/register`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'X-User-Id': String(userId),
//       },
//       body: JSON.stringify({ token, role }),
//     });
//     if (!res.ok) {
//       console.log('Push: сервер ответил', res.status);
//     }
//   } catch (e) {
//     console.log('Push: не удалось сохранить токен', e.message);
//   }

//   return token;
// }

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform, Linking } from 'react-native';
import { API_URL } from '../api/config';
import { showAlert } from './showAlert';

// ==================== ОТКРЫТЬ НАСТРОЙКИ ====================
const openSettings = () => {
  if (Platform.OS === 'ios') {
    Linking.openURL('app-settings:');
  } else {
    Linking.openSettings();
  }
};

// ==================== ОБРАБОТЧИК УВЕДОМЛЕНИЙ ====================
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ==================== РЕГИСТРАЦИЯ ====================
export async function registerForPushNotifications(
  userId,
  role = 'patient',
  { silent = false } = {}
) {
  if (!Device.isDevice) {
    console.log('Push: нужно реальное устройство (не эмулятор)');
    return null;
  }

  // Android: канал уведомлений (создаём до запроса разрешения)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('requests', {
      name: 'Заявки',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0A84FF',
    });
  }

  // ==================== РАЗРЕШЕНИЕ ====================
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  // Спрашиваем только если ещё не спрашивали (undetermined)
  if (existing !== 'granted' && existing !== 'denied') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    // Alert только при первом отказе и если не silent
    if (!silent && existing !== 'denied') {
      showAlert(
        'Уведомления отключены',
        'Разрешите уведомления в настройках телефона, чтобы получать статус вызова.',
        [
          { text: 'Отмена', style: 'cancel' },
          { text: 'Открыть настройки', onPress: openSettings },
        ]
      );
    }
    console.log('Push: разрешение не получено, статус:', finalStatus);
    return null;
  }

  // ==================== ТОКЕН ====================
  let token;
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    console.log('Expo push token:', token);
  } catch (e) {
    console.log('Push: не удалось получить токен', e.message);
    return null;
  }

  // ==================== СОХРАНЕНИЕ В БАЗЕ ====================
  try {
    const res = await fetch(`${API_URL}/push/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': String(userId),
      },
      body: JSON.stringify({ token, role }),
    });
    if (!res.ok) {
      console.log('Push: сервер ответил', res.status);
    }
  } catch (e) {
    console.log('Push: не удалось сохранить токен', e.message);
  }

  return token;
}