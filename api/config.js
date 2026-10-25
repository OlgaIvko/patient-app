import { Platform } from 'react-native';

// ⚠️ Меняется ТОЛЬКО здесь при переносе на VK Cloud
// Локально (Docker на Mac):
const LOCAL_IP = '192.168.0.100'; // ваш IP из ipconfig
export const DISPATCHER_PHONE = '+74992179780';
// Когда перенесёте на VK Cloud — раскомментируйте и закомментируйте локальный:
// export const API_URL = 'https://api.terracodelite.online';

export const API_URL = Platform.select({
  // Android-эмулятор видит хост через 10.0.2.2
  android: `http://10.0.2.2:3000`,
  // iOS-симулятор и реальный iPhone (в одной Wi-Fi с Mac)
  ios: `http://${LOCAL_IP}:3000`,
  default: `http://${LOCAL_IP}:3000`,
});

export const API_TIMEOUT = 15000;
export const UPLOAD_URL = API_URL;