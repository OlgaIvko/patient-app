import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, SafeAreaView, Image,
  Linking, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import {
  getStats,
  listAllRequests,
  updateRequestStatus,
  createArticle,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  createClinic,
  updateClinic,
  deleteClinic,
  uploadPhoto,
  createService, 
  updateService, 
  deleteService
} from '../api/requests';
import { getUserId } from '../storage';
import { UPLOAD_URL } from '../api/config';
import { COLORS, SHADOWS } from '../theme';
import apiClient from '../api/client';

const TABS = [
  { key: 'stats', label: 'Статистика', icon: 'stats-chart-outline' },
  { key: 'calls', label: 'Вызовы', icon: 'call-outline' },
  { key: 'recovery', label: 'Заявки', icon: 'gift-outline' },
  { key: 'articles', label: 'Статьи', icon: 'newspaper-outline' },
  { key: 'doctors', label: 'Врачи', icon: 'medkit-outline' },
  { key: 'clinics', label: 'Клиники', icon: 'business-outline' },
  { key: 'services', label: 'Услуги', icon: 'pricetags-outline' },
];

const STATUS_LABELS = {
  pending: 'Отправлена',
  sent: 'Передана клинике',
  accepted: 'Принята',
  en_route: 'В пути',
  arrived: 'На месте',
  done: 'Завершена',
};

function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function AdminScreen() {
  const [tab, setTab] = useState('stats');
  const [userId, setUserId] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [calls, setCalls] = useState([]);
  const [recoveries, setRecoveries] = useState([]);

  const [title, setTitle] = useState('');
  const [preview, setPreview] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('general');
  const [saving, setSaving] = useState(false);

  const [doctors, setDoctors] = useState([]);
  const [doctorForm, setDoctorForm] = useState({
    name: '', title: '', experienceYears: '', phone: '',
    bio: '', certificates: '', cases: '', photoUrl: '',
  });
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [uploadingDoctorPhoto, setUploadingDoctorPhoto] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState(null);

  const [clinics, setClinics] = useState([]);

  const [savingClinic, setSavingClinic] = useState(false);
  const [uploadingClinicPhotos, setUploadingClinicPhotos] = useState(false);
  const [editingClinicId, setEditingClinicId] = useState(null);
  const [clinicForm, setClinicForm] = useState({
  name: '', description: '', siteUrl: '', phone: '',
  address: '', workingHours: '', photos: '', prices: '',
});
// Услуги
const [services, setServices] = useState([]);
const [serviceForm, setServiceForm] = useState({
  title: '', description: '', price: '', category: 'call',
  icon: 'medkit-outline', sortOrder: '', clinicId: '',
});
const [savingService, setSavingService] = useState(false);
const [editingServiceId, setEditingServiceId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const uid = await getUserId();
        setUserId(uid);
        try {
          const s = await getStats(uid);
          setStats(s);
        } catch (e) {
          console.log('stats error', e.message);
        } finally {
          setLoading(false);
        }
      })();
    }, [])
  );

  useEffect(() => {
    if (tab !== 'calls' || !userId) return;
    const load = async () => {
      try { setCalls(await listAllRequests(userId, 'call')); }
      catch (e) { console.log('calls error', e.message); }
    };
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [tab, userId]);

  useEffect(() => {
    if (tab !== 'recovery' || !userId) return;
    const load = async () => {
      try { setRecoveries(await listAllRequests(userId, 'recovery')); }
      catch (e) { console.log('recoveries error', e.message); }
    };
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [tab, userId]);

  useEffect(() => {
  if (tab !== 'services' || !userId) return;
  if (!serviceForm.clinicId) {
    setServices([]);
    return;
  }
  const load = async () => {
    try {
      const res = await apiClient.get(`/services?clinic_id=${serviceForm.clinicId}`);
      setServices(res.data);
    } catch (e) { console.log('services error', e.message); }
  };
  load();
}, [tab, userId, serviceForm.clinicId]);

  useEffect(() => {
    if (tab !== 'doctors' || !userId) return;
    apiClient.get('/doctors').then((r) => setDoctors(r.data)).catch(console.error);
  }, [tab, userId]);

useEffect(() => {
  if ((tab !== 'clinics' && tab !== 'services') || !userId) return;
  apiClient.get('/clinics').then((r) => {
    console.log('🏥 clinics loaded:', r.data.length);
    setClinics(r.data);
  }).catch(console.error);
}, [tab, userId]);

  // ==================== СТАТЬИ ====================
  const submitArticle = async () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Заполните заголовок и текст');
      return;
    }
    setSaving(true);
    try {
      await createArticle(userId, {
        title: title.trim(), preview: preview.trim(), body: body.trim(),
        category, is_published: true,
      });
      Alert.alert('✅', 'Статья опубликована');
      setTitle(''); setPreview(''); setBody('');
    } catch (e) {
      Alert.alert('Ошибка', e.message);
    } finally {
      setSaving(false);
    }
  };

  const submitService = async () => {
  if (!serviceForm.title.trim() || !serviceForm.price.trim() || !serviceForm.clinicId) {
    Alert.alert('Заполните название, цену и выберите клинику');
    return;
  }
  setSavingService(true);
  try {
    const payload = {
      title: serviceForm.title.trim(),
      description: serviceForm.description.trim(),
      price: serviceForm.price.trim(),
      category: serviceForm.category,
      icon: serviceForm.icon,
      sortOrder: Number(serviceForm.sortOrder) || 0,
      clinicId: Number(serviceForm.clinicId),
    };
    if (editingServiceId) {
      await updateService(userId, editingServiceId, payload);
      Alert.alert('✅', 'Услуга обновлена');
    } else {
      await createService(userId, payload);
      Alert.alert('✅', 'Услуга добавлена');
    }
    setServiceForm({ title: '', description: '', price: '', category: 'call', icon: 'medkit-outline', sortOrder: '', clinicId: serviceForm.clinicId });
    setEditingServiceId(null);
    const res = await apiClient.get(`/services?clinic_id=${serviceForm.clinicId}`);
    setServices(res.data);
  } catch (e) {
    Alert.alert('Ошибка', e.message);
  } finally {
    setSavingService(false);
  }
};

const openEditService = (s) => {
  setServiceForm({
    title: s.title || '',
    description: s.description || '',
    price: s.price || '',
    category: s.category || 'call',
    icon: s.icon || 'medkit-outline',
    sortOrder: String(s.sortOrder || ''),
    clinicId: String(s.clinicId || ''),
  });
  setEditingServiceId(s.id);
  setTab('services');
};

const confirmDeleteService = (s) => {
  Alert.alert('Удалить услугу?', s.title, [
    { text: 'Отмена', style: 'cancel' },
    {
      text: 'Удалить',
      style: 'destructive',
      onPress: async () => {
        try {
          await deleteService(userId, s.id);
          const res = await apiClient.get(`/services?clinic_id=${serviceForm.clinicId}`);
          setServices(res.data);
        } catch (e) {
          Alert.alert('Ошибка', e.message);
        }
      },
    },
  ]);
};

  // ==================== ВРАЧИ ====================
  const pickDoctorPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled) return;
    setUploadingDoctorPhoto(true);
    try {
      const data = await uploadPhoto(result.assets[0]);
      setDoctorForm((prev) => ({ ...prev, photoUrl: data.url }));
      Alert.alert('✅', 'Фото загружено');
    } catch (e) {
      Alert.alert('Ошибка загрузки', e.message);
    } finally {
      setUploadingDoctorPhoto(false);
    }
  };

  const submitDoctor = async () => {
    if (!doctorForm.name.trim()) { Alert.alert('Укажите имя врача'); return; }
    setSavingDoctor(true);
    try {
      const payload = {
        name: doctorForm.name.trim(),
        title: doctorForm.title.trim(),
        experienceYears: Number(doctorForm.experienceYears) || 0,
        phone: doctorForm.phone.trim(),
        bio: doctorForm.bio.trim(),
        certificates: doctorForm.certificates.trim(),
        cases: doctorForm.cases.trim(),
        photoUrl: doctorForm.photoUrl,
      };
      if (editingDoctorId) {
        await updateDoctor(userId, editingDoctorId, payload);
        Alert.alert('✅', 'Врач обновлён');
      } else {
        await createDoctor(userId, payload);
        Alert.alert('✅', 'Врач добавлен');
      }
      setDoctorForm({ name: '', title: '', experienceYears: '', phone: '', bio: '', certificates: '', cases: '', photoUrl: '' });
      setEditingDoctorId(null);
      const res = await apiClient.get('/doctors');
      setDoctors(res.data);
    } catch (e) {
      Alert.alert('Ошибка', e.message);
    } finally {
      setSavingDoctor(false);
    }
  };

  const openEditDoctor = (doctor) => {
    setDoctorForm({
      name: doctor.name || '',
      title: doctor.title || '',
      experienceYears: String(doctor.experienceYears || ''),
      phone: doctor.phone || '',
      bio: doctor.bio || '',
      certificates: doctor.certificates || '',
      cases: doctor.cases || '',
      photoUrl: doctor.photoUrl || '',
    });
    setEditingDoctorId(doctor.id);
    setTab('doctors');
  };

  const confirmDeleteDoctor = (doctor) => {
    Alert.alert(
      'Удалить врача?',
      `${doctor.name} будет скрыт из списка. История заявок сохранится.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoctor(userId, doctor.id);
              const res = await apiClient.get('/doctors');
              setDoctors(res.data);
              Alert.alert('✅', 'Врач удалён');
            } catch (e) {
              Alert.alert('Ошибка', e.message);
            }
          },
        },
      ]
    );
  };

  // ==================== КЛИНИКИ ====================
  const pickClinicPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsMultipleSelection: true,
      selectionLimit: 15,
    });
    if (result.canceled || !result.assets?.length) return;
    setUploadingClinicPhotos(true);
    try {
      const urls = [];
      for (const asset of result.assets) {
        const data = await uploadPhoto(asset);
        urls.push(data.url);
      }
      setClinicForm((prev) => {
        const existing = prev.photos ? prev.photos.split('\n').filter(Boolean) : [];
        return { ...prev, photos: [...existing, ...urls].join('\n') };
      });
      Alert.alert('✅', `Загружено ${urls.length} фото`);
    } catch (e) {
      Alert.alert('Ошибка загрузки', e.message);
    } finally {
      setUploadingClinicPhotos(false);
    }
  };

  const removeClinicPhoto = (index) => {
    setClinicForm((prev) => {
      const all = prev.photos.split('\n').filter(Boolean);
      all.splice(index, 1);
      return { ...prev, photos: all.join('\n') };
    });
  };

  const submitClinic = async () => {
    if (!clinicForm.name.trim()) { Alert.alert('Укажите название клиники'); return; }
    setSavingClinic(true);
    try {
      const payload = {
        name: clinicForm.name.trim(),
        description: clinicForm.description.trim(),
        siteUrl: clinicForm.siteUrl.trim(),
        phone: clinicForm.phone.trim(),
        address: clinicForm.address.trim(),
        workingHours: clinicForm.workingHours.trim(),
        photos: clinicForm.photos.trim(),
        prices: clinicForm.prices.trim(), 
      };
      if (editingClinicId) {
        await updateClinic(userId, editingClinicId, payload);
        Alert.alert('✅', 'Клиника обновлена');
      } else {
        await createClinic(userId, payload);
        Alert.alert('✅', 'Клиника добавлена');
      }
      setClinicForm({ name: '', description: '', siteUrl: '', phone: '', address: '', workingHours: '', photos: '' });
      setEditingClinicId(null);
      const res = await apiClient.get('/clinics');
      setClinics(res.data);
    } catch (e) {
      Alert.alert('Ошибка', e.message);
    } finally {
      setSavingClinic(false);
    }
  };

  const openEditClinic = (clinic) => {
    setClinicForm({
      name: clinic.name || '',
      description: clinic.description || '',
      siteUrl: clinic.siteUrl || '',
      phone: clinic.phone || '',
      address: clinic.address || '',
      workingHours: clinic.workingHours || '',
      photos: clinic.photos || '',
    });
    setEditingClinicId(clinic.id);
    setTab('clinics');
  };

  const confirmDeleteClinic = (clinic) => {
    Alert.alert(
      'Удалить клинику?',
      `${clinic.name} будет скрыта из списка. История заявок сохранится.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteClinic(userId, clinic.id);
              const res = await apiClient.get('/clinics');
              setClinics(res.data);
              Alert.alert('✅', 'Клиника удалена');
            } catch (e) {
              Alert.alert('Ошибка', e.message);
            }
          },
        },
      ]
    );
  };

  // ==================== СТАТУС ====================
  const handleStatus = async (requestId, status, etaMinutes, type = 'call') => {
    try {
      await updateRequestStatus(userId, requestId, status, etaMinutes);
      if (type === 'recovery') {
        setRecoveries(await listAllRequests(userId, 'recovery'));
      } else {
        setCalls(await listAllRequests(userId, 'call'));
      }
    } catch (e) {
      Alert.alert('Ошибка', e.message);
    }
  };

  const callPhone = (phone) => {
    if (!phone) return;
    if (Platform.OS === 'web') window.location.href = `tel:${phone}`;
    else Linking.openURL(`tel:${phone}`);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.tabsRow}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Ionicons name={t.icon} size={16} color={tab === t.key ? '#FFF' : COLORS.textSecondary} />
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'stats' && stats && (
          <View>
            <Text style={styles.sectionTitle}>ОБЩЕЕ</Text>
            <StatCard icon="people-outline" label="Пользователи" value={stats.totalUsers} color={COLORS.accent} />
            <StatCard icon="call-outline" label="Всего заявок" value={stats.totalRequests} color={COLORS.accentPurple} />
            <StatCard icon="medkit-outline" label="Врачи" value={stats.totalDoctors} color={COLORS.success} />
            <StatCard icon="business-outline" label="Клиники" value={stats.totalClinics} color={COLORS.gold} />

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>БАЛЛЫ</Text>
            <StatCard icon="star-outline" label="Всего начислено" value={stats.totalPoints ?? 0} color={COLORS.gold} />
            <StatCard icon="gift-outline" label="Списано" value={stats.redeemedPoints ?? 0} color={COLORS.success} />
            <StatCard icon="people-outline" label="Пользователей с баллами" value={stats.usersWithPoints ?? 0} color={COLORS.accent} />
          </View>
        )}

        {tab === 'calls' && (
          <View>
            <Text style={styles.sectionTitle}>ВЫЗОВЫ ({calls.length})</Text>
            {calls.length === 0 ? (
              <Text style={styles.empty}>Нет активных вызовов</Text>
            ) : (
              calls.map((r) => (
                <View key={r.id} style={styles.requestCard}>
                  <Text style={styles.requestTime}>
                    {new Date(r.createdAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <Text style={styles.requestAddress}>{r.address}</Text>
                  {r.phone ? (
                    <TouchableOpacity style={styles.phoneRow} onPress={() => callPhone(r.phone)}>
                      <Ionicons name="call" size={16} color="#34C759" />
                      <Text style={styles.phoneText}>{r.phone}</Text>
                    </TouchableOpacity>
                  ) : null}
                  {r.comment ? <Text style={styles.requestComment}>{r.comment}</Text> : null}
                  <Text style={styles.requestStatus}>{STATUS_LABELS[r.status] || r.status}</Text>
                  <View style={styles.requestActions}>
                    {r.status === 'pending' && <ActionButton label="Принять" color={COLORS.accent} onPress={() => handleStatus(r.id, 'accepted', null, 'call')} />}
                    {r.status === 'accepted' && <ActionButton label="Выехал (~20 мин)" color={COLORS.accentPurple} onPress={() => handleStatus(r.id, 'en_route', 20, 'call')} />}
                    {r.status === 'en_route' && <ActionButton label="На месте" color={COLORS.success} onPress={() => handleStatus(r.id, 'arrived', null, 'call')} />}
                    {r.status === 'arrived' && <ActionButton label="Завершить" color={COLORS.textMuted} onPress={() => handleStatus(r.id, 'done', null, 'call')} />}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'recovery' && (
          <View>
            <Text style={styles.sectionTitle}>КОНСУЛЬТАЦИИ ({recoveries.length})</Text>
            {recoveries.length === 0 ? (
              <Text style={styles.empty}>Нет заявок на консультацию</Text>
            ) : (
              recoveries.map((r) => (
                <View key={r.id} style={[styles.requestCard, { borderColor: '#8B5CF6', borderWidth: 2 }]}>
                  <View style={styles.requestHeader}>
                    <Text style={styles.requestTime}>
                      {new Date(r.createdAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </Text>
                    <View style={styles.badgeRecovery}>
                      <Ionicons name="gift-outline" size={12} color="#8B5CF6" />
                      <Text style={styles.badgeRecoveryText}>Восстановление</Text>
                    </View>
                  </View>
                  <Text style={styles.requestAddress}>{r.address.replace('Восстановление: ', '')}</Text>
                  {r.phone ? (
                    <TouchableOpacity style={styles.phoneRow} onPress={() => callPhone(r.phone)}>
                      <Ionicons name="call" size={16} color="#34C759" />
                      <Text style={styles.phoneText}>{r.phone}</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.noPhone}>⚠️ Телефон не указан</Text>
                  )}
                  <Text style={styles.requestComment}>{r.comment}</Text>
                  <Text style={styles.requestStatus}>{STATUS_LABELS[r.status] || r.status}</Text>
                  <View style={styles.requestActions}>
                    {r.status === 'pending' && <ActionButton label="Принять в работу" color="#8B5CF6" onPress={() => handleStatus(r.id, 'accepted', null, 'recovery')} />}
                    {r.status === 'accepted' && <ActionButton label="Завершить" color={COLORS.success} onPress={() => handleStatus(r.id, 'done', null, 'recovery')} />}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'articles' && (
          <View>
            <Text style={styles.sectionTitle}>НОВАЯ СТАТЬЯ</Text>
            <TextInput style={styles.input} placeholder="Заголовок" value={title} onChangeText={setTitle} />
            <TextInput style={styles.input} placeholder="Краткое описание" value={preview} onChangeText={setPreview} />
            <TextInput style={[styles.input, styles.multiline]} placeholder="Текст статьи" value={body} onChangeText={setBody} multiline />
            <Text style={styles.label}>Категория</Text>
            <View style={styles.categoriesRow}>
              {['general', 'health', 'psychology', 'stories', 'family'].map((c) => (
                <TouchableOpacity key={c} style={[styles.catChip, category === c && styles.catChipActive]} onPress={() => setCategory(c)}>
                  <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.saveButton} onPress={submitArticle} disabled={saving}>
              <LinearGradient colors={COLORS.purpleGradient} style={styles.saveGradient}>
                {saving ? <ActivityIndicator color="#FFF" /> : (
                  <>
                    <Ionicons name="checkmark" size={20} color="#FFF" />
                    <Text style={styles.saveText}>Опубликовать</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {tab === 'doctors' && (
          <View>
            <Text style={styles.sectionTitle}>{editingDoctorId ? 'РЕДАКТИРОВАНИЕ ВРАЧА' : 'НОВЫЙ ВРАЧ'}</Text>
            <TextInput style={styles.input} placeholder="Имя и отчество" value={doctorForm.name} onChangeText={(v) => setDoctorForm({ ...doctorForm, name: v })} />
            <TextInput style={styles.input} placeholder="Специализация" value={doctorForm.title} onChangeText={(v) => setDoctorForm({ ...doctorForm, title: v })} />
            <TextInput style={styles.input} placeholder="Стаж (лет)" value={doctorForm.experienceYears} onChangeText={(v) => setDoctorForm({ ...doctorForm, experienceYears: v })} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Телефон" value={doctorForm.phone} onChangeText={(v) => setDoctorForm({ ...doctorForm, phone: v })} keyboardType="phone-pad" />

            <Text style={styles.label}>Фото врача</Text>
            {doctorForm.photoUrl ? (
              <View style={styles.photoPreviewWrap}>
                <Image source={{ uri: getImageUrl(doctorForm.photoUrl) }} style={styles.photoPreview} />
                <TouchableOpacity style={styles.photoRemove} onPress={() => setDoctorForm({ ...doctorForm, photoUrl: '' })}>
                  <Ionicons name="close" size={16} color="#FFF" />
                </TouchableOpacity>
              </View>
            ) : null}

            <TouchableOpacity style={styles.uploadButton} onPress={pickDoctorPhoto} disabled={uploadingDoctorPhoto}>
              {uploadingDoctorPhoto ? <ActivityIndicator color={COLORS.accent} /> : (
                <>
                  <Ionicons name="camera-outline" size={20} color={COLORS.accent} />
                  <Text style={styles.uploadText}>{doctorForm.photoUrl ? 'Заменить фото' : 'Загрузить фото'}</Text>
                </>
              )}
            </TouchableOpacity>

            <TextInput style={[styles.input, styles.multiline]} placeholder="Описание" value={doctorForm.bio} onChangeText={(v) => setDoctorForm({ ...doctorForm, bio: v })} multiline />
            <TextInput style={[styles.input, styles.multiline]} placeholder="Сертификаты (каждый с новой строки)" value={doctorForm.certificates} onChangeText={(v) => setDoctorForm({ ...doctorForm, certificates: v })} multiline />
            <TextInput style={[styles.input, styles.multiline]} placeholder="Интересные случаи (каждый с новой строки)" value={doctorForm.cases} onChangeText={(v) => setDoctorForm({ ...doctorForm, cases: v })} multiline />

            {editingDoctorId ? (
              <TouchableOpacity
                style={styles.cancelEditButton}
                onPress={() => {
                  setEditingDoctorId(null);
                  setDoctorForm({ name: '', title: '', experienceYears: '', phone: '', bio: '', certificates: '', cases: '', photoUrl: '' });
                }}
              >
                <Text style={styles.cancelEditText}>Отменить редактирование</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.saveButton} onPress={submitDoctor} disabled={savingDoctor}>
              <LinearGradient colors={COLORS.purpleGradient} style={styles.saveGradient}>
                {savingDoctor ? <ActivityIndicator color="#FFF" /> : (
                  <>
                    <Ionicons name="checkmark" size={20} color="#FFF" />
                    <Text style={styles.saveText}>{editingDoctorId ? 'Сохранить изменения' : 'Добавить врача'}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>СУЩЕСТВУЮЩИЕ ({doctors.length})</Text>
            {doctors.map((d) => (
              <View key={d.id} style={styles.doctorCard}>
                {d.photoUrl ? (
                  <Image source={{ uri: getImageUrl(d.photoUrl) }} style={styles.doctorAvatarImage} />
                ) : (
                  <View style={styles.doctorAvatar}>
                    <Text style={styles.doctorAvatarText}>{d.name?.charAt(0).toUpperCase() || '?'}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.doctorName}>{d.name}</Text>
                  <Text style={styles.doctorTitle}>{d.title}</Text>
                  <Text style={styles.doctorExp}>Стаж: {d.experienceYears} лет</Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity style={styles.iconButton} onPress={() => openEditDoctor(d)}>
                    <Ionicons name="create-outline" size={20} color="#0A84FF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconButton} onPress={() => confirmDeleteDoctor(d)}>
                    <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {tab === 'clinics' && (
          <View>
            <Text style={styles.sectionTitle}>{editingClinicId ? 'РЕДАКТИРОВАНИЕ КЛИНИКИ' : 'НОВАЯ КЛИНИКА'}</Text>
            <TextInput style={styles.input} placeholder="Название" value={clinicForm.name} onChangeText={(v) => setClinicForm({ ...clinicForm, name: v })} />
            <TextInput style={[styles.input, styles.multiline]} placeholder="Описание" value={clinicForm.description} onChangeText={(v) => setClinicForm({ ...clinicForm, description: v })} multiline />
            <TextInput style={styles.input} placeholder="Сайт (URL)" value={clinicForm.siteUrl} onChangeText={(v) => setClinicForm({ ...clinicForm, siteUrl: v })} />
            <TextInput style={styles.input} placeholder="Телефон" value={clinicForm.phone} onChangeText={(v) => setClinicForm({ ...clinicForm, phone: v })} keyboardType="phone-pad" />
            <TextInput style={styles.input} placeholder="Адрес" value={clinicForm.address} onChangeText={(v) => setClinicForm({ ...clinicForm, address: v })} />
            <TextInput style={styles.input} placeholder="Часы работы" value={clinicForm.workingHours} onChangeText={(v) => setClinicForm({ ...clinicForm, workingHours: v })} />
    
            <Text style={styles.label}>Фотографии клиники (10-15)</Text>
            <View style={styles.clinicPhotosRow}>
              {clinicForm.photos.split('\n').filter(Boolean).map((p, i) => (
                <View key={i} style={styles.clinicPhotoWrap}>
                  <Image source={{ uri: getImageUrl(p) }} style={styles.clinicPhoto} />
                  <TouchableOpacity style={styles.photoRemove} onPress={() => removeClinicPhoto(i)}>
                    <Ionicons name="close" size={14} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.uploadButton} onPress={pickClinicPhotos} disabled={uploadingClinicPhotos}>
              {uploadingClinicPhotos ? <ActivityIndicator color={COLORS.accent} /> : (
                <>
                  <Ionicons name="images-outline" size={20} color={COLORS.accent} />
                  <Text style={styles.uploadText}>Добавить фото</Text>
                </>
              )}
            </TouchableOpacity>

            {editingClinicId ? (
              <TouchableOpacity
                style={styles.cancelEditButton}
                onPress={() => {
                  setEditingClinicId(null);
                  setClinicForm({ name: '', description: '', siteUrl: '', phone: '', address: '', workingHours: '', photos: '' });
                }}
              >
                <Text style={styles.cancelEditText}>Отменить редактирование</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.saveButton} onPress={submitClinic} disabled={savingClinic}>
              <LinearGradient colors={COLORS.purpleGradient} style={styles.saveGradient}>
                {savingClinic ? <ActivityIndicator color="#FFF" /> : (
                  <>
                    <Ionicons name="checkmark" size={20} color="#FFF" />
                    <Text style={styles.saveText}>{editingClinicId ? 'Сохранить изменения' : 'Добавить клинику'}</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>СУЩЕСТВУЮЩИЕ ({clinics.length})</Text>
            {clinics.map((c) => (
              <View key={c.id} style={styles.doctorCard}>
                <View style={[styles.doctorAvatar, { backgroundColor: '#34C759' }]}>
                  <Ionicons name="business" size={22} color="#FFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.doctorName}>{c.name}</Text>
                  <Text style={styles.doctorTitle}>{c.address}</Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity style={styles.iconButton} onPress={() => openEditClinic(c)}>
                    <Ionicons name="create-outline" size={20} color="#0A84FF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconButton} onPress={() => confirmDeleteClinic(c)}>
                    <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

     
          </View>
        )}


        {/* ==================== УСЛУГИ (ОТДЕЛЬНЫЙ БЛОК) ==================== */}
        {tab === 'services' && (
          <View>
            <Text style={styles.sectionTitle}>
              {editingServiceId ? 'РЕДАКТИРОВАНИЕ УСЛУГИ' : 'НОВАЯ УСЛУГА'}
            </Text>

            {/* Выбор клиники */}
            <Text style={styles.label}>Клиника</Text>
            <View style={styles.categoriesRow}>
              {clinics.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.catChip, String(serviceForm.clinicId) === String(c.id) && styles.catChipActive]}
                  onPress={() => {
                    setServiceForm({ ...serviceForm, clinicId: String(c.id) });
                    setEditingServiceId(null);
                  }}
                >
                  <Text style={[styles.catText, String(serviceForm.clinicId) === String(c.id) && styles.catTextActive]}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {!serviceForm.clinicId ? (
              <Text style={styles.empty}>Выберите клинику, чтобы добавить услуги</Text>
            ) : (
              <>
                {/* ... форма услуги ... */}
                <TextInput style={styles.input} placeholder="Название услуги" value={serviceForm.title} onChangeText={(v) => setServiceForm({ ...serviceForm, title: v })} />
                <TextInput style={[styles.input, styles.multiline]} placeholder="Описание" value={serviceForm.description} onChangeText={(v) => setServiceForm({ ...serviceForm, description: v })} multiline />
                <TextInput style={styles.input} placeholder="Цена" value={serviceForm.price} onChangeText={(v) => setServiceForm({ ...serviceForm, price: v })} />
                <TextInput style={styles.input} placeholder="Иконка" value={serviceForm.icon} onChangeText={(v) => setServiceForm({ ...serviceForm, icon: v })} />
                <TextInput style={styles.input} placeholder="Порядок" value={serviceForm.sortOrder} onChangeText={(v) => setServiceForm({ ...serviceForm, sortOrder: v })} keyboardType="numeric" />

                <Text style={styles.label}>Категория</Text>
                <View style={styles.categoriesRow}>
                  {['call', 'detox', 'consult', 'coding', 'psychology', 'rehab', 'stationary'].map((c) => (
                    <TouchableOpacity key={c} style={[styles.catChip, serviceForm.category === c && styles.catChipActive]} onPress={() => setServiceForm({ ...serviceForm, category: c })}>
                      <Text style={[styles.catText, serviceForm.category === c && styles.catTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {editingServiceId ? (
                  <TouchableOpacity style={styles.cancelEditButton} onPress={() => { setEditingServiceId(null); setServiceForm({ title: '', description: '', price: '', category: 'call', icon: 'medkit-outline', sortOrder: '', clinicId: serviceForm.clinicId }); }}>
                    <Text style={styles.cancelEditText}>Отменить редактирование</Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity style={styles.saveButton} onPress={submitService} disabled={savingService}>
                  <LinearGradient colors={COLORS.purpleGradient} style={styles.saveGradient}>
                    {savingService ? <ActivityIndicator color="#FFF" /> : (
                      <>
                        <Ionicons name="checkmark" size={20} color="#FFF" />
                        <Text style={styles.saveText}>{editingServiceId ? 'Сохранить изменения' : 'Добавить услугу'}</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                <Text style={[styles.sectionTitle, { marginTop: 24 }]}>УСЛУГИ ({services.length})</Text>
                {services.map((s) => (
                  <View key={s.id} style={styles.serviceCard}>
                    <View style={styles.serviceIcon}>
                      <Ionicons name={s.icon || 'medkit-outline'} size={20} color={COLORS.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.serviceTitle}>{s.title}</Text>
                      <Text style={styles.serviceDesc} numberOfLines={1}>{s.description || '—'}</Text>
                      <Text style={styles.servicePrice}>{s.price}</Text>
                    </View>
                    <View style={styles.cardActions}>
                      <TouchableOpacity style={styles.iconButton} onPress={() => openEditService(s)}>
                        <Ionicons name="create-outline" size={20} color="#0A84FF" />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.iconButton} onPress={() => confirmDeleteService(s)}>
                        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
      </View>
    </View>
  );
}

function ActionButton({ label, color, onPress }) {
  return (
    <TouchableOpacity style={[styles.actionButton, { backgroundColor: color }]} onPress={onPress}>
      <Text style={styles.actionButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  tabsRow: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 12, gap: 6, flexWrap: 'wrap' },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  tabActive: { backgroundColor: COLORS.accentPurple, borderColor: COLORS.accentPurple, ...SHADOWS.button },
  tabText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  tabTextActive: { color: '#FFF' },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: 12 },

  statCard: {
    flexDirection: 'row', alignItems: 'center', padding: 14,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 16, marginBottom: 10,
  },
  statIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  statLabel: { fontSize: 12, color: COLORS.textSecondary },
  statValue: { fontSize: 22, fontWeight: '700', marginTop: 2 },

  requestCard: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 16, padding: 14, marginBottom: 10,
  },
  requestHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  requestTime: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  requestAddress: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  requestComment: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, fontStyle: 'italic' },
  requestStatus: { fontSize: 12, color: COLORS.accent, marginTop: 4, fontWeight: '600' },
  requestActions: { flexDirection: 'row', marginTop: 10, gap: 8, flexWrap: 'wrap' },
  actionButton: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  actionButtonText: { color: '#FFF', fontSize: 13, fontWeight: '600' },

  badgeRecovery: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F3E8FF', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10,
  },
  badgeRecoveryText: { fontSize: 11, color: '#8B5CF6', fontWeight: '600' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, alignSelf: 'flex-start' },
  phoneText: { fontSize: 15, color: '#34C759', fontWeight: '600' },
  noPhone: { fontSize: 13, color: '#FF3B30', marginTop: 6, fontStyle: 'italic' },

  input: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 12, padding: 12, fontSize: 15, color: COLORS.text, marginBottom: 10,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  label: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 8 },
  categoriesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  catChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: COLORS.cardBorder },
  catChipActive: { backgroundColor: COLORS.accentPurple, borderColor: COLORS.accentPurple },
  catText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  catTextActive: { color: '#FFF' },

  uploadButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.accent, borderStyle: 'dashed',
    backgroundColor: 'rgba(10,132,255,0.05)', marginBottom: 10,
  },
  uploadText: { color: COLORS.accent, fontSize: 14, fontWeight: '600' },

  photoPreviewWrap: { width: 100, height: 100, borderRadius: 12, marginBottom: 10, position: 'relative', overflow: 'hidden' },
  photoPreview: { width: '100%', height: '100%' },
  photoRemove: {
    position: 'absolute', top: 4, right: 4,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },

  clinicPhotosRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  clinicPhotoWrap: { width: 80, height: 80, borderRadius: 8, position: 'relative', overflow: 'hidden' },
  clinicPhoto: { width: '100%', height: '100%' },

  cancelEditButton: { padding: 12, alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: '#FF3B30', marginBottom: 10 },
  cancelEditText: { color: '#FF3B30', fontSize: 14, fontWeight: '600' },

  saveButton: { borderRadius: 30, overflow: 'hidden', ...SHADOWS.button, marginTop: 8 },
  saveGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  empty: { textAlign: 'center', color: COLORS.textMuted, marginTop: 40, fontStyle: 'italic' },

  doctorCard: {
    flexDirection: 'row', alignItems: 'center', padding: 12,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 16, marginBottom: 8,
  },
  doctorAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#0A84FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  doctorAvatarImage: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  doctorAvatarText: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  doctorName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  doctorTitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  doctorExp: { fontSize: 11, color: COLORS.accent, marginTop: 2, fontWeight: '600' },

  cardActions: { flexDirection: 'row', gap: 8, marginLeft: 8 },
  iconButton: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#E5E5EA',
  },
  serviceCard: {
  flexDirection: 'row', alignItems: 'center', padding: 12,
  backgroundColor: 'rgba(255,255,255,0.7)',
  borderWidth: 1, borderColor: COLORS.cardBorder,
  borderRadius: 16, marginBottom: 8,
},
serviceIcon: {
  width: 40, height: 40, borderRadius: 20,
  backgroundColor: 'rgba(10,132,255,0.1)',
  alignItems: 'center', justifyContent: 'center',
  marginRight: 10,
},
serviceTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
serviceDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
servicePrice: { fontSize: 14, fontWeight: '700', color: COLORS.accent, marginTop: 2 },
});