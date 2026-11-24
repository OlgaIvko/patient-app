import { Platform } from 'react-native';

// Для локальной разработки (Mac + телефон в одной Wi-Fi)
// const LOCAL_IP = '192.168.0.100';

// Для VK Cloud (внешний IP виртуальной машины)
// const LOCAL_IP = '90.156.215.197';

// Продакшен: HTTPS через Nginx + Let's Encrypt
const API_HOST = 'api.antidoza.ru';

export const API_URL = `https://${API_HOST}`;

export const API_TIMEOUT = 15000;
export const UPLOAD_URL = API_URL;