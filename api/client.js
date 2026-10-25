import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, API_TIMEOUT } from './config';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: { 'Content-Type': 'application/json' },
});

// ==================== ТОКЕН (на будущее) ====================
// Сейчас авторизации нет — токен не используется.
// Оставлено на случай, если появится серверная учётная запись.
apiClient.interceptors.request.use(
  async (config) => {
    try {
      let token;
      if (Platform.OS === 'web') {
        token = localStorage.getItem('token');
      } else {
        token = await AsyncStorage.getItem('token');
      }
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch (e) {
      // не блокируем запрос из-за ошибки чтения токена
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ==================== ЛОГИ + 401 ====================
apiClient.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url} — ${response.status}`);
    }
    return response;
  },
  async (error) => {
    if (__DEV__) {
      console.error(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url} — ${error.response?.status}`);
    }
    if (error.response?.status === 401) {
      if (Platform.OS === 'web') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } else {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;