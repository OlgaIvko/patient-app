import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { API_URL } from '../api/config';

// Как показывать уведомление, когда приложение открыто
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotifications(userId, role = 'patient') {
  if (!Device.isDevice) {
    console.log('Push: нужно реальное устройство (не эмулятор)');
    return null;
  }

  // Android: создать канал
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('requests', {
      name: 'Заявки',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0A84FF',
    });
  }

  // Разрешение
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    console.log('Push: разрешение не получено');
    return null;
  }

  // Токен
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  console.log('Expo push token:', token);

  // Отправить на сервер (сохранить в БД)
  try {
    await fetch(`${API_URL}/push/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': String(userId),
      },
      body: JSON.stringify({ token, role }),
    });
  } catch (e) {
    console.log('Push: не удалось сохранить токен', e.message);
  }

  return token;
}