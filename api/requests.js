import apiClient from './client';
import { API_URL } from './config';

export const DISPATCHER_PHONE = '+74992179780';

// ==================== HEALTHCHECK ====================
export async function ping() {
  const res = await apiClient.get('/');
  return res.data;
}

// ==================== АВТОРИЗАЦИЯ ====================
export async function login(phone) {
  const res = await apiClient.post('/auth/login', { phone });
  return res.data;
}

// ==================== ЗАЯВКИ ====================
export async function createRequest({ address, phone, comment, district, discount_code, user_id }) {
  const res = await apiClient.post('/requests', {
    address,
    phone,
    comment: comment || '',
    district: district || 'Москва',
    discount_code: discount_code || 'APP10',
    user_id: user_id || null,
  });
  return res.data;
}

export async function listMyRequests(userId) {
  const res = await apiClient.get('/requests/mine', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function listAllRequests(userId) {
  const res = await apiClient.get('/requests', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function updateRequestStatus(userId, requestId, status, etaMinutes) {
  const res = await apiClient.post(
    `/requests/${requestId}/status`,
    { status, eta_minutes: etaMinutes },
    { headers: { 'X-User-Id': String(userId) } }
  );
  return res.data;
}

// ==================== СТАТЬИ ====================
export async function listArticles({ category, limit } = {}) {
  const params = {};
  if (category) params.category = category;
  if (limit) params.limit = limit;
  const res = await apiClient.get('/articles', { params });
  return res.data;
}

export async function listArticleCategories() {
  const res = await apiClient.get('/articles/categories');
  return res.data;
}

export async function createArticle(userId, data) {
  const res = await apiClient.post('/articles', data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

// ==================== БАЛЛЫ ====================
export async function getPointsBalance(userId) {
  const res = await apiClient.get('/points/balance', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function getPointsHistory(userId) {
  const res = await apiClient.get('/points/history', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

// ==================== АДМИН ====================
export async function getStats(userId) {
  const res = await apiClient.get('/admin/stats', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

// ==================== ПАРТНЁРЫ ====================
export async function registerPartner({ clinicId, clinicName, expoPushToken, districts }) {
  const res = await apiClient.post('/register-partner', {
    clinicId, clinicName, expoPushToken, districts,
  });
  return res.data;
}
export async function getDoctor(id) {
  const res = await apiClient.get(`/doctors/${id}`);
  return res.data;
}
export async function createDoctor(userId, data) {
  const res = await apiClient.post('/doctors', data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function uploadPhoto(file) {
  const formData = new FormData();
  formData.append('photo', {
    uri: file.uri,
    type: file.type || 'image/jpeg',
    name: file.name || 'photo.jpg',
  });

  const res = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: formData,
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Ошибка загрузки');
  }
  return res.json(); // { url: '/uploads/123-456.jpg' }
}

export async function createClinic(userId, data) {
  const res = await apiClient.post('/clinics', data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function getSoberProgress(userId) {
  const res = await apiClient.get('/sober', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function startSobriety(userId) {
  const res = await apiClient.post('/sober/start', {}, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function checkSoberDay(userId) {
  const res = await apiClient.post('/sober/check', {}, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function updateDoctor(userId, id, data) {
  const res = await apiClient.patch(`/doctors/${id}`, data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function deleteDoctor(userId, id) {
  const res = await apiClient.delete(`/doctors/${id}`, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function updateClinic(userId, id, data) {
  const res = await apiClient.patch(`/clinics/${id}`, data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function deleteClinic(userId, id) {
  const res = await apiClient.delete(`/clinics/${id}`, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function createService(userId, data) {
  const res = await apiClient.post('/services', data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function updateService(userId, id, data) {
  const res = await apiClient.patch(`/services/${id}`, data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function deleteService(userId, id) {
  const res = await apiClient.delete(`/services/${id}`, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}