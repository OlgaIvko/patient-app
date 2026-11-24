// import apiClient from './client';
// import { API_URL } from './config';

// export const DISPATCHER_PHONE = '+74992179780';

// // ==================== HEALTHCHECK ====================
// export async function ping() {
//   const res = await apiClient.get('/');
//   return res.data;
// }

// // ==================== АВТОРИЗАЦИЯ ====================
// export async function login(phone) {
//   const res = await apiClient.post('/auth/login', { phone });
//   return res.data;
// }

// // ==================== ЗАЯВКИ ====================
// export async function createRequest({ address, phone, comment, district, discount_code, user_id }) {
//   const res = await apiClient.post('/requests', {
//     address,
//     phone,
//     comment: comment || '',
//     district: district || 'Москва',
//     discount_code: discount_code || 'APP10',
//     user_id: user_id || null,
//   });
//   return res.data;
// }

// export async function listMyRequests(userId) {
//   const res = await apiClient.get('/requests/mine', {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function listAllRequests(userId) {
//   const res = await apiClient.get('/requests', {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function updateRequestStatus(userId, requestId, status, etaMinutes) {
//   const res = await apiClient.post(
//     `/requests/${requestId}/status`,
//     { status, eta_minutes: etaMinutes },
//     { headers: { 'X-User-Id': String(userId) } }
//   );
//   return res.data;
// }

// // ==================== СТАТЬИ ====================
// export async function listArticles({ category, limit } = {}) {
//   const params = {};
//   if (category) params.category = category;
//   if (limit) params.limit = limit;
//   const res = await apiClient.get('/articles', { params });
//   return res.data;
// }

// export async function listArticleCategories() {
//   const res = await apiClient.get('/articles/categories');
//   return res.data;
// }

// export async function createArticle(userId, data) {
//   const res = await apiClient.post('/articles', data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// // ==================== БАЛЛЫ ====================
// export async function getPointsBalance(userId) {
//   const res = await apiClient.get('/points/balance', {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function getPointsHistory(userId) {
//   const res = await apiClient.get('/points/history', {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// // ==================== АДМИН ====================
// export async function getStats(userId) {
//   const res = await apiClient.get('/admin/stats', {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// // ==================== ПАРТНЁРЫ ====================
// export async function registerPartner({ clinicId, clinicName, expoPushToken, districts }) {
//   const res = await apiClient.post('/register-partner', {
//     clinicId, clinicName, expoPushToken, districts,
//   });
//   return res.data;
// }
// export async function getDoctor(id) {
//   const res = await apiClient.get(`/doctors/${id}`);
//   return res.data;
// }
// export async function createDoctor(userId, data) {
//   const res = await apiClient.post('/doctors', data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function uploadPhoto(file) {
//   const formData = new FormData();
//   formData.append('photo', {
//     uri: file.uri,
//     type: file.type || 'image/jpeg',
//     name: file.name || 'photo.jpg',
//   });

//   const res = await fetch(`${API_URL}/upload`, {
//     method: 'POST',
//     body: formData,
//     headers: { 'Content-Type': 'multipart/form-data' },
//   });

//   if (!res.ok) {
//     const err = await res.text();
//     throw new Error(err || 'Ошибка загрузки');
//   }
//   return res.json(); // { url: '/uploads/123-456.jpg' }
// }

// export async function createClinic(userId, data) {
//   const res = await apiClient.post('/clinics', data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function getSoberProgress(userId) {
//   const res = await apiClient.get('/sober', {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function startSobriety(userId) {
//   const res = await apiClient.post('/sober/start', {}, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function checkSoberDay(userId) {
//   const res = await apiClient.post('/sober/check', {}, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function updateDoctor(userId, id, data) {
//   const res = await apiClient.patch(`/doctors/${id}`, data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function deleteDoctor(userId, id) {
//   const res = await apiClient.delete(`/doctors/${id}`, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function updateClinic(userId, id, data) {
//   const res = await apiClient.patch(`/clinics/${id}`, data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function deleteClinic(userId, id) {
//   const res = await apiClient.delete(`/clinics/${id}`, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function createService(userId, data) {
//   const res = await apiClient.post('/services', data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function updateService(userId, id, data) {
//   const res = await apiClient.patch(`/services/${id}`, data, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }

// export async function deleteService(userId, id) {
//   const res = await apiClient.delete(`/services/${id}`, {
//     headers: { 'X-User-Id': String(userId) },
//   });
//   return res.data;
// }


import apiClient from './client';
import { API_URL } from './config';
import { Platform } from 'react-native';

export const DISPATCHER_PHONE = '+74992179780';

// ==================== HEALTHCHECK ====================
export async function ping() {
  const res = await apiClient.get('/');
  return res.data;
}

// ==================== АВТОРИЗАЦИЯ ====================
export async function login(phone, adminAddress) {
  const res = await apiClient.post('/auth/login', { phone, adminAddress });
  return res.data;
}

// ==================== ЗАЯВКИ ====================
export async function createRequest({ address, phone, comment, district, discount_code, user_id, type, specialty }) {
  const res = await apiClient.post('/requests', {
    address,
    phone,
    comment: comment || '',
    district: district || 'Москва',
    discount_code: discount_code || 'APP10',
    user_id: user_id || null,
    type: type || 'call',
    specialty: specialty || null,
  });
  return res.data;
}

export async function listMyRequests(userId) {
  const res = await apiClient.get('/requests/mine', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function listAllRequests(userId, type) {
  const params = type ? { type } : {};
  const res = await apiClient.get('/requests', {
    params,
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

// ==================== ЗАГРУЗКА ФОТО ====================
export async function uploadPhoto(file) {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    // На вебе file.uri — это blob: URL (expo-image-picker 17+)
    // либо data:image/...;base64,... в старых версиях.
    let blob;
    if (file.uri.startsWith('data:')) {
      // base64 → Blob
      const byteString = atob(file.uri.split(',')[1]);
      const mimeString = file.uri.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      blob = new Blob([ab], { type: mimeString });
    } else {
      // blob: URL → Blob
      const response = await fetch(file.uri);
      blob = await response.blob();
    }
    formData.append('photo', blob, file.name || 'photo.jpg');
  } else {
    // Нативный код (Android/iOS) — как было
    formData.append('photo', {
      uri: file.uri,
      type: file.type || 'image/jpeg',
      name: file.name || 'photo.jpg',
    });
  }

  const res = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: formData,
    // ВАЖНО: Content-Type НЕ указываем вручную —
    // fetch сам добавит multipart/form-data с boundary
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

export async function searchRequestsByPhone(phone) {
  const res = await apiClient.get('/requests/search', { params: { phone } });
  return res.data; // { phone, total, requests }
}

// ==================== БАННЕРЫ (главный экран) ====================
export async function listBanners() {
  const res = await apiClient.get('/banners');
  return res.data;
}

export async function listAllBanners(userId) {
  const res = await apiClient.get('/banners/all', {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function createBanner(userId, data) {
  const res = await apiClient.post('/banners', data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function updateBanner(userId, id, data) {
  const res = await apiClient.patch(`/banners/${id}`, data, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

export async function deleteBanner(userId, id) {
  const res = await apiClient.delete(`/banners/${id}`, {
    headers: { 'X-User-Id': String(userId) },
  });
  return res.data;
}

// ==================== ЗАГРУЗКА ВИДЕО ====================
export async function uploadVideo(file) {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    let blob;
    if (file.uri.startsWith('data:')) {
      const byteString = atob(file.uri.split(',')[1]);
      const mimeString = file.uri.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      blob = new Blob([ab], { type: mimeString });
    } else {
      const response = await fetch(file.uri);
      blob = await response.blob();
    }
    formData.append('video', blob, file.name || 'video.mp4');
  } else {
    formData.append('video', {
      uri: file.uri,
      type: file.type || 'video/mp4',
      name: file.name || 'video.mp4',
    });
  }

  const res = await fetch(`${API_URL}/upload-video`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Ошибка загрузки видео');
  }
  return res.json(); // { url: '/uploads/xxx.mp4' }
}
