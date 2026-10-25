import AsyncStorage from '@react-native-async-storage/async-storage';

// ==================== ПРОФИЛЬ ====================
export async function getProfile() {
  try {
    const raw = await AsyncStorage.getItem('user_profile');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveProfile(profile) {
  await AsyncStorage.setItem('user_profile', JSON.stringify(profile));  // ← тот же ключ
}

export async function deleteProfile() {
  await AsyncStorage.multiRemove([
    'user_profile', 'user_id', 'user_role', 'user_points', 'user_history',
  ]);
}

// ==================== ПОЛЬЗОВАТЕЛЬ И РОЛЬ ====================
export async function saveUser({ userId, role }) {
  await AsyncStorage.setItem('user_id', String(userId));
  await AsyncStorage.setItem('user_role', role);
}

export async function getUserId() {
  const id = await AsyncStorage.getItem('user_id');
  return id ? Number(id) : null;
}

export async function getRole() {
  return (await AsyncStorage.getItem('user_role')) || 'patient';
}

export async function clearUser() {
  await AsyncStorage.removeItem('user_id');
  await AsyncStorage.removeItem('user_role');
}

// ==================== БАЛЛЫ (локальный кэш) ====================
export async function getPoints() {
  const raw = await AsyncStorage.getItem('user_points');
  return raw ? parseInt(raw, 10) : 0;
}

export async function savePoints(points) {
  await AsyncStorage.setItem('user_points', String(points));
}

// ==================== ИСТОРИЯ (локальный кэш) ====================
export async function getHistory() {
  try {
    const raw = await AsyncStorage.getItem('user_history');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function addToHistory(entry) {
  const history = await getHistory();
  history.unshift({ ...entry, date: new Date().toISOString() });
  await AsyncStorage.setItem('user_history', JSON.stringify(history.slice(0, 50)));
}

// ==================== ТРЕКЕР ТРЕЗВОСТИ ====================
export async function getSobrietyStart() {
  const raw = await AsyncStorage.getItem('sobriety_start');
  return raw ? new Date(raw) : null;
}

export async function setSobrietyStart(date = new Date()) {
  await AsyncStorage.setItem('sobriety_start', date.toISOString());
}

export async function resetSobriety() {
  await setSobrietyStart(new Date());
}

export async function getSoberDays() {
  const start = await getSobrietyStart();
  if (!start) return 0;
  return Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
}
