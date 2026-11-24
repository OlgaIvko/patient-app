import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Linking,
  Platform,
  Modal,
  Image,
  
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { listArticles, listBanners, DISPATCHER_PHONE, createRequest } from '../api/requests';
import { getProfile, getRole, getUserId, saveProfile, saveUser } from '../storage';
import { showAlert } from '../utils/showAlert';
import BannerCard from '../components/BannerCard';
import RehabCarousel from '../components/RehabCarousel';
import apiClient from '../api/client';
import { registerForPushNotifications } from '../utils/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UPLOAD_URL } from '../api/config';

// Безопасное получение URL картинки
function getImageUrl(path) {
  if (!path || typeof path !== 'string' || path.trim() === '') return null;
  if (path.startsWith('http')) return path;
  const url = typeof UPLOAD_URL !== 'undefined' ? UPLOAD_URL : '';
  const base = url.endsWith('/') ? url.slice(0, -1) : url;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

// Расчет оставшегося времени для акции
function getTimeLeft(expiresAt) {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `Осталось: ${days} дн. ${hours} ч.`;
  if (hours > 0) return `Осталось: ${hours} ч.`;
  return 'Скоро закончится';
}

const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  muted: '#9CA3AF',
  border: '#E5E7EB',
  green: '#21A038',
  greenDark: '#1E8E32',
};

const ARTICLE_ICONS = {
  call: { icon: 'call-outline', color: '#5B8DEF' },
  detox: { icon: 'water-outline', color: '#5BC0BE' },
  stationary: { icon: 'business-outline', color: '#E8A33D' },
  coding: { icon: 'shield-outline', color: '#9B7EDE' },
  rehab: { icon: 'fitness-outline', color: '#5BC0BE' },
  general: { icon: 'newspaper-outline', color: '#9CA3AF' },
};

export default function HomeScreen({ navigation }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState('patient');
  const [userId, setUserId] = useState(null);
  const [sending, setSending] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const [banners, setBanners] = useState([]);
  const [rehabs, setRehabs] = useState([]);
  const [doctorType, setDoctorType] = useState('');
  const [sendingAmbulance, setSendingAmbulance] = useState(false);
  
  // Для модалки создания кабинета
  const [createProfileModal, setCreateProfileModal] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  // const navigation = useNavigation();

  const load = async () => {
    try {
      const [arts, prof, uid, r] = await Promise.all([
        listArticles({ limit: 3 }), getProfile(), getUserId(), getRole(),
      ]);
      setArticles(arts); setProfile(prof); setUserId(uid); setRole(r);

      try { const b = await listBanners(); setBanners(Array.isArray(b) ? b : []); } catch (e) {}
      try { const r2 = await apiClient.get('/clinics?rehab=true'); setRehabs(Array.isArray(r2.data) ? r2.data : []); } catch (e) {}

      if (uid) {
        const res = await apiClient.get('/requests/mine', { headers: { 'X-User-Id': String(uid) } });
        setActiveRequest(res.data?.[0] || null);
      }
    } catch (e) {
      console.log('home error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  useEffect(() => {
    if (!userId) return;
    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get('/requests/mine', { headers: { 'X-User-Id': String(userId) } });
        setActiveRequest(res.data?.[0] || null);
      } catch (e) {}
    }, 15000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    registerForPushNotifications(userId, role, { silent: true });
  }, [userId, role]);

    const createCabinet = async () => {
    if (!newPhone.trim()) {
      showAlert('Ошибка', 'Введите номер телефона');
      return;
    }
    const digits = newPhone.replace(/\D/g, '');
    if (digits.length !== 11) {
      showAlert('Ошибка', 'Введите номер полностью (11 цифр)');
      return;
    }
    try {
      const res = await apiClient.post('/auth/login', {
        phone: newPhone.trim(),
        name: newName.trim(),
      });
      const { userId, role, token } = res.data;
      
      if (token) {
        if (Platform.OS === 'web') localStorage.setItem('token', token);
        else await AsyncStorage.setItem('token', token);
      }
      
      // Сохраняем данные в profile
      await saveProfile({ phone: newPhone.trim(), name: newName.trim(), address: newAddress.trim() });
      await saveUser({ userId, role });
      
      // 🚀 ДОБАВЬТЕ ЭТУ СТРОКУ: регистрируем пуши сразу после создания пользователя
      await registerForPushNotifications(userId, role);
      
      // Запоминаем данные для заявки ДО очистки полей
      const requestData = {
        address: newAddress.trim(),
        phone: newPhone.trim(),
        comment: '',
        district: 'Москва',
        discount_code: 'APP10',
        user_id: userId
      };
      
      // Очищаем модалку
      setCreateProfileModal(false);
      setNewPhone('');
      setNewName('');
      setNewAddress('');
      
      // Сразу отправляем заявку после создания кабинета
      setSending(true);
      try {
        await createRequest(requestData);
        showAlert('✅ Заявка отправлена', 'Диспетчер перезвонит и уточнит адрес.');
        await load(); // Обновляем данные (userId теперь есть, сработает и useEffect тоже)
      } catch (e) {
        showAlert('Ошибка', e.message || 'Не удалось отправить заявку');
      } finally {
        setSending(false);
      }
    } catch (e) {
      showAlert('Ошибка', e?.response?.data?.error || e.message);
    }
  };

  // const createCabinet = async () => {
  //   if (!newPhone.trim()) {
  //     showAlert('Ошибка', 'Введите номер телефона');
  //     return;
  //   }
  //   const digits = newPhone.replace(/\D/g, '');
  //   if (digits.length !== 11) {
  //     showAlert('Ошибка', 'Введите номер полностью (11 цифр)');
  //     return;
  //   }
  //   try {
  //     const res = await apiClient.post('/auth/login', {
  //       phone: newPhone.trim(),
  //       name: newName.trim(),
  //     });
  //     const { userId, role, token } = res.data;
  //     if (token) {
  //       if (Platform.OS === 'web') localStorage.setItem('token', token);
  //       else await AsyncStorage.setItem('token', token);
  //     }
  //     // Сохраняем данные в profile
  //     await saveProfile({ phone: newPhone.trim(), name: newName.trim(), address: newAddress.trim() });
  //     await saveUser({ userId, role });
      
  //     // Запоминаем данные для заявки ДО очистки полей
  //     const requestData = {
  //       address: newAddress.trim(),
  //       phone: newPhone.trim(),
  //       comment: '',
  //       district: 'Москва',
  //       discount_code: 'APP10',
  //       user_id: userId
  //     };
      
  //     // Очищаем модалку
  //     setCreateProfileModal(false);
  //     setNewPhone('');
  //     setNewName('');
  //     setNewAddress('');
  //     await load();
      
  //     // Сразу отправляем заявку после создания кабинета
  //     setSending(true);
  //     try {
  //       await createRequest(requestData);
  //       showAlert('✅ Заявка отправлена', 'Диспетчер перезвонит и уточнит адрес.');
  //       await load();
  //     } catch (e) {
  //       showAlert('Ошибка', e.message || 'Не удалось отправить заявку');
  //     } finally {
  //       setSending(false);
  //     }
  //   } catch (e) {
  //     showAlert('Ошибка', e?.response?.data?.error || e.message);
  //   }
  // };

  const hasActive = activeRequest && activeRequest.status !== 'done' && activeRequest.status !== 'cancelled';

  const callDispatcher = () => {
    if (Platform.OS === 'web') window.location.href = `tel:${DISPATCHER_PHONE}`;
    else if (Platform.OS === 'ios') Linking.openURL(`tel://${DISPATCHER_PHONE}`).catch(() => Linking.openURL(`telprompt://${DISPATCHER_PHONE}`).catch(() => {}));
    else Linking.openURL(`tel:${DISPATCHER_PHONE}`);
  };

    const sendRequest = async () => {
    if (hasActive) { showAlert('Заявка уже активна', 'Дождитесь завершения или отмените текущую заявку.'); return; }
    
    if (!profile?.phone) {
      setCreateProfileModal(true);
      return;
    }
    
    
    
    setSending(true);
    try {
      await createRequest({ address: profile.address || '', phone: profile.phone, comment: '', district: 'Москва', discount_code: 'APP10', user_id: userId });
      showAlert('✅ Заявка отправлена', 'Диспетчер видит ваш адрес и перезвонит.');
      await load();
    } catch (e) { showAlert('Ошибка', e.message || 'Позвоните диспетчеру'); } finally { setSending(false); }
  };

  const sendAmbulance = async () => {
    if (hasActive) { showAlert('Заявка уже активна', 'Дождитесь завершения или отмените текущую заявку.'); return; }
    if (!doctorType.trim()) { showAlert('Укажите врача', 'Напишите, какой врач нужен: терапевт, кардиолог, онколог…'); return; }
    if (!profile?.address || !profile?.phone) {
      showAlert('Заполните профиль', 'Нужен адрес и телефон. Открыть кабинет?', [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Открыть кабинет', onPress: () => navigation.navigate('Cabinet', { requestType: 'ambulance', specialty: doctorType.trim() }) },
      ]);
      return;
    }
    setSendingAmbulance(true);
    try {
      await createRequest({ address: profile.address || '', phone: profile.phone, comment: '', district: 'Москва', discount_code: 'APP10', user_id: userId, type: 'ambulance', specialty: doctorType.trim() });
      showAlert('🚑 Вызов скорой отправлен', `Врач: ${doctorType.trim()}\nДиспетчер перезвонит.`);
      setDoctorType('');
      await load();
    } catch (e) { showAlert('Ошибка', e.message || 'Позвоните диспетчеру'); } finally { setSendingAmbulance(false); }
  };

  const header = (
    <View>
      {/* ШАПКА */}
      <View style={styles.hero}>
        <Text style={styles.heroSubtitle}>{profile?.address || 'Работаем в Москве и МО'}</Text>
        
       
                            {/* АКЦИОННЫЕ БАННЕРЫ (isPromo: true) */}
        {banners.filter(b => b.isPromo).map(b => {
          const promoImageUrl = getImageUrl(b.imageUrl);
          const timeLeft = getTimeLeft(b.expiresAt);

          return (
            <View key={b.id} style={styles.promoCard}>
              <LinearGradient 
                colors={[b.gradientFrom || '#F59E0B', b.gradientTo || '#D97706']} 
                style={styles.promoGradient}
              >
                {/* Картинка: cover заполняет пространство, но теперь высота 190px, так что обрезка минимальна */}
                {promoImageUrl && typeof promoImageUrl === 'string' && promoImageUrl.length > 0 ? (
                  <Image 
                    source={{ uri: promoImageUrl }} 
                    style={[styles.promoImage, { objectPosition: 'top' }]} 
                    resizeMode="cover" 
                  />
                ) : null}

                {(timeLeft || b.badgeText) ? (
                  <View style={styles.promoBadge}>
                    <Ionicons name={timeLeft ? "time-outline" : "flame"} size={14} color="#FFF" />
                    <Text style={styles.promoBadgeText}>{timeLeft || b.badgeText}</Text>
                  </View>
                ) : null}

                <Text style={styles.promoTitle}>{b.title}</Text>
                {b.subtitle ? <Text style={styles.promoSub}>{b.subtitle}</Text> : null}

                {/* <TouchableOpacity 
                 onPress={async () => {
  console.log("🔥 DEBUG: Нажата новая кнопка. userId:", userId, "role:", role);
  
  if (userId && role) {
    console.log("🔥 DEBUG: Пытаемся зарегистрировать пуш...");
    // Убрали { silent: true }, чтобы видеть ошибки или запрос разрешений
    await registerForPushNotifications(userId, role); 
  } else {
    console.log("❌ DEBUG: Нет userId или role, пуш не зарегистрирован!");
  }
  
  sendRequest();
}}
                  activeOpacity={0.85} 
                  style={styles.promoBtn}
                >
                  <Ionicons name="medkit-outline" size={18} color="#21A038" />
                  <Text style={styles.promoBtnText}>Оставить заявку</Text>
                </TouchableOpacity> */}

              <TouchableOpacity 
  onPress={async () => {
  console.log('🔥 КНОПКА НАЖАТА!');
  
  const uid = await getUserId();
  const profile = await getProfile();
  
  // 1. Если не авторизован или нет профиля — сразу в кабинет
  if (!uid || isNaN(Number(uid)) || !profile || !profile.phone) {
    navigation.navigate('Cabinet');
    return;
  }

  // 2. Если нет адреса — сразу в кабинет
  if (!profile.address || profile.address.trim() === '') {
    navigation.navigate('Cabinet');
    return;
  }

  // 3. Всё заполнено — регистрируем пуш и отправляем
  console.log('🔥 Все данные есть. Регистрируем пуш...');
  const role = await getRole();
  await registerForPushNotifications(uid, role, { silent: true });
  
  console.log('🔥 Вызываем sendRequest...');
  await sendRequest();
}}
  activeOpacity={0.85} 
  style={styles.promoBtn}
>
  <Ionicons name="medkit-outline" size={18} color="#21A038" />
  <Text style={styles.promoBtnText}>Оставить заявку</Text>
</TouchableOpacity>
              </LinearGradient>
            </View>
          );
        })}

        <BannerCard banners={banners.filter(b => !b.isPromo)} navigation={navigation} />

        {/* ==================== ДВЕ КАРТОЧКИ ==================== */}
        <View style={styles.cardsRow}>
          {/* 1. Нарколог (SOS) */}
          <TouchableOpacity onPress={callDispatcher} activeOpacity={0.85} style={styles.actionCard}>
            <View style={styles.actionIconGreen}><Ionicons name="medkit" size={24} color="#FFF" /></View>
            <Text style={styles.actionTitle}>Вызвать нарколога</Text>
            <Text style={styles.actionDesc}>Вывод из запоя, детоксикация 24/7</Text>
            <View style={styles.actionBtnsRow}>
              <TouchableOpacity style={styles.actionCallBtn} onPress={callDispatcher}>
                <Ionicons name="call" size={14} color="#FFF" />
                <Text style={styles.actionCallText}>Позвонить</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>

          {/* 2. Скорая помощь */}
          <View style={styles.actionCard}>
            <View style={styles.actionIconRed}><Ionicons name="pulse" size={24} color="#FFF" /></View>
            <Text style={styles.actionTitle}>Скорая помощь</Text>
            <Text style={styles.actionDesc}>Терапевт, кардиолог, онколог</Text>
            <View style={{ marginTop: 8 }}>
              <TextInput style={styles.ambInput} placeholder="Какой врач?" placeholderTextColor="#9CA3AF" value={doctorType} onChangeText={setDoctorType} />
              <TouchableOpacity onPress={sendAmbulance} disabled={sendingAmbulance} style={[styles.ambBtn, sendingAmbulance && { opacity: 0.6 }]}>
                {sendingAmbulance ? <ActivityIndicator color="#FFF" size="small" /> : <><Ionicons name="medkit-outline" size={16} color="#FFF" /><Text style={styles.ambBtnText}>Вызвать</Text></>}
              </TouchableOpacity>
              <TouchableOpacity style={styles.ambCallLink} onPress={callDispatcher}>
                <Ionicons name="call-outline" size={14} color="#21A038" />
                <Text style={styles.ambCallLinkText}>Позвонить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

       
      </View>

      {activeRequest && <ActiveRequestCard request={activeRequest} />}

      {!profile && (
        <TouchableOpacity style={styles.promptCard} onPress={() => navigation.navigate('Cabinet')} activeOpacity={0.7}>
          <View style={styles.promptIcon}><Ionicons name="person-add" size={22} color="#FFF" /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.promptTitle}>Заполните личный кабинет</Text>
            <Text style={styles.promptText}>Сохраним адрес — врач приедет быстрее</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={S.muted} />
        </TouchableOpacity>
      )}

      <View style={styles.discountCard}>
        <View style={styles.discountIcon}><Ionicons name="pricetag" size={22} color="#FFF" /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.discountTitle}>Скидка 10% через приложение</Text>
          <Text style={styles.discountSubtitle}>Код APP10 применяется автоматически</Text>
        </View>
        <Ionicons name="checkmark-circle" size={22} color={S.green} />
      </View>

      <View style={styles.section}>
        <GlassMenu icon="medkit-outline" label="Врачи" color="#5B8DEF" onPress={() => navigation.navigate('Doctors')} />
        <GlassMenu icon="business-outline" label="Клиника" color="#5BC0BE" onPress={() => navigation.navigate('Clinic')} />
        <GlassMenu icon="videocam-outline" label="Видео от экспертов" color="#5BC0BE" onPress={() => navigation.navigate('ExpertsVideo')} />
        <GlassMenu icon="star-outline" label="VIP-размещение" color="#E8A33D" onPress={() => navigation.navigate('Vip')} />
        <GlassMenu icon="calendar-outline" label="Дни трезвости" color="#9B7EDE" onPress={() => navigation.navigate('Tracker')} />
        <GlassMenu icon="person-outline" label="Кабинет" color="#9CA3AF" onPress={() => navigation.navigate('Cabinet')} />
      </View>

      {(role === 'admin' || role === 'superadmin') && (
        <TouchableOpacity style={styles.adminButton} onPress={() => navigation.navigate('Admin')} activeOpacity={0.8}>
          <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.adminGradient}>
            <Ionicons name="shield-checkmark" size={20} color="#FFF" />
            <Text style={styles.adminText}>Админ-панель</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      <RehabCarousel rehabs={rehabs} navigation={navigation} />
      <Text style={styles.sectionTitle}>СТАТЬИ</Text>
    </View>
  );

  if (loading) {
    return <SafeAreaView style={styles.safe}><View style={styles.center}><ActivityIndicator size="large" color={S.green} /></View></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        contentContainerStyle={styles.list}
        data={articles}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={S.green} />}
        renderItem={({ item }) => {
          const cs = ARTICLE_ICONS[item.category] || ARTICLE_ICONS.general;
          return (
            <TouchableOpacity style={styles.articleCard} onPress={() => navigation.navigate('ArticleDetail', { id: item.id, title: item.title })} activeOpacity={0.7}>
              <View style={[styles.articleIcon, { backgroundColor: cs.color + '15' }]}>
                <Ionicons name={cs.icon} size={24} color={cs.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.articleTitle} numberOfLines={2}>{item.title}</Text>
                {item.preview ? <Text style={styles.articlePreview} numberOfLines={2}>{item.preview}</Text> : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>Пока нет статей</Text>}
        ListFooterComponent={
          <View>
            <TouchableOpacity style={styles.allArticlesButton} onPress={() => navigation.navigate('ArticlesAll')} activeOpacity={0.7}>
              <LinearGradient colors={[S.green, S.greenDark]} style={styles.allArticlesGradient}>
                <Text style={styles.allArticlesText}>Все статьи</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFF" />
              </LinearGradient>
            </TouchableOpacity>
            
            <Text style={styles.disclaimer}>Не заменяет 103/112. Информационный сервис.</Text>
          </View>
        }
      />

      {/* МОДАЛКА СОЗДАНИЯ КАБИНЕТА — ВНЕ FLATLIST
      <Modal visible={createProfileModal} transparent animationType="fade" onRequestClose={() => setCreateProfileModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Создать заявку</Text>
            <Text style={styles.modalSub}>Введите данные — диспетчер перезвонит и уточнит детали</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ваше имя"
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="+7 (___) ___-__-__"
              value={newPhone}
              onChangeText={setNewPhone}
              keyboardType="phone-pad"
            />
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setCreateProfileModal(false)}>
                <Text style={styles.modalCancelText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={createCabinet}>
                <Text style={styles.modalConfirmText}>Отправить заявку</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal> */}
    </SafeAreaView>
  );
}

function ActiveRequestCard({ request }) {
  const STATUS = {
    pending: { label: 'Заявка отправлена', color: '#F59E0B', icon: 'time-outline' },
    sent: { label: 'Диспетчер получил заявку', color: '#F59E0B', icon: 'checkmark-circle-outline' },
    accepted: { label: 'Бригада приняла вызов', color: S.green, icon: 'checkmark-circle' },
    en_route: { label: 'Бригада выехала', color: S.green, icon: 'car-outline' },
    arrived: { label: 'Бригада на месте', color: S.green, icon: 'location' },
    done: { label: 'Вызов завершён', color: '#8E8E93', icon: 'checkmark-done' },
    cancelled: { label: 'Отменено', color: '#8E8E93', icon: 'close-circle' },
  };
  const info = STATUS[request.status] || { label: request.status, color: '#8E8E93', icon: 'help-circle' };

  return (
    <View style={styles.activeWrapper}>
      <View style={[styles.activeIcon, { backgroundColor: info.color + '15' }]}>
        <Ionicons name={info.icon} size={26} color={info.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.activeStatus, { color: info.color }]}>{info.label}</Text>
        {request.status === 'en_route' && request.etaMinutes ? <Text style={styles.activeEta}>Будет через ~{request.etaMinutes} минут</Text> : null}
        <Text style={styles.activeAddress} numberOfLines={1}>{request.address}</Text>
      </View>
      <View style={[styles.activeDot, { backgroundColor: info.color }]} />
    </View>
  );
}

function GlassMenu({ icon, label, onPress, color }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.menuIcon, { backgroundColor: (color || S.green) + '15' }]}>
        <Ionicons name={icon} size={22} color={color || S.green} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: S.bg },
  list: { paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  promoCard: { marginHorizontal: 6, marginBottom: 4, borderRadius: 20, overflow: 'hidden' },
  promoGradient: { padding: 20, borderRadius: 20 },
  promoBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginBottom: 10 },
  promoBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  promoTitle: { color: '#FFF', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  promoSub: { color: '#FFF', fontSize: 14, marginBottom: 16, opacity: 0.9 },
  promoBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFF', paddingVertical: 12, borderRadius: 12 },
  promoBtnText: { color: '#21A038', fontSize: 15, fontWeight: '700' },

  hero: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: 20 },
  heroSubtitle: { fontSize: 13, color: S.secondary, marginTop: 2, marginBottom: 4 },

  cardsRow: { flexDirection: 'row', gap: 12, marginTop: 14 },
  actionCard: {
    flex: 1, backgroundColor: S.card, borderRadius: 20, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6', justifyContent: 'space-between'
  },
  actionIconGreen: { width: 44, height: 44, borderRadius: 22, backgroundColor: S.green, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionIconRed: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 15, fontWeight: '700', color: S.text, marginBottom: 4 },
  actionDesc: { fontSize: 11, color: S.secondary, lineHeight: 15, marginBottom: 12 },
  actionCallBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: S.green, paddingVertical: 10, borderRadius: 12 },
  actionCallText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  ambInput: { backgroundColor: S.bg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 12, color: S.text, borderWidth: 1, borderColor: S.border, marginBottom: 8 },
  ambBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: S.green, paddingVertical: 10, borderRadius: 12 },
  ambBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },

  sendWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: S.card, borderRadius: 20, padding: 16, marginTop: 14, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  sendIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: S.green + '15', alignItems: 'center', justifyContent: 'center' },
  sendTitle: { fontSize: 15, fontWeight: '700', color: S.text },
  sendSub: { fontSize: 12, color: S.secondary, marginTop: 2 },

  activeWrapper: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 16,
    backgroundColor: S.card, borderRadius: 20, padding: 16, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  activeIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  activeStatus: { fontSize: 15, fontWeight: '700' },
  activeEta: { fontSize: 13, fontWeight: '600', color: S.green, marginTop: 2 },
  activeAddress: { fontSize: 12, color: S.secondary, marginTop: 2 },
  activeDot: { width: 8, height: 8, borderRadius: 4 },

  promptCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 14,
    backgroundColor: S.card, borderRadius: 20, padding: 16, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  promptIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center' },
  promptTitle: { fontSize: 15, fontWeight: '600', color: S.text },
  promptText: { fontSize: 12, color: S.secondary, marginTop: 2 },

  discountCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 14,
    backgroundColor: S.card, borderRadius: 20, padding: 16, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  discountIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: S.green, alignItems: 'center', justifyContent: 'center' },
  discountTitle: { fontSize: 15, fontWeight: '600', color: S.text },
  discountSubtitle: { fontSize: 12, color: S.secondary, marginTop: 2 },

  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: S.secondary, letterSpacing: 0.5, paddingHorizontal: 16, marginTop: 28, marginBottom: 14 },

  menuItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: S.card, borderRadius: 20, padding: 16, marginBottom: 12, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  menuIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: S.text },

  adminButton: { marginHorizontal: 16, marginTop: 24, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  adminGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
  adminText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  articleCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 12,
    backgroundColor: S.card, borderRadius: 20, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  articleIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  articleTitle: { fontSize: 15, fontWeight: '700', color: S.text, marginBottom: 4, lineHeight: 20 },
  articlePreview: { fontSize: 13, color: S.secondary, lineHeight: 18 },

  empty: { textAlign: 'center', color: S.muted, marginTop: 20, fontStyle: 'italic' },
  disclaimer: { textAlign: 'center', fontSize: 12, color: S.muted, marginTop: 24, marginHorizontal: 16 },

  allArticlesButton: { marginHorizontal: 16, marginTop: 16, borderRadius: 30, overflow: 'hidden', shadowColor: S.green, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  allArticlesGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
  allArticlesText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
  
  // Стили для кнопки "Позвонить диспетчеру" в Скорой
  ambCallLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  ambCallLinkText: {
    color: '#21A038',
    fontSize: 12,
    fontWeight: '600',
  },

   // Красивая карточка с мягким свечением
  promoCard: { 
    // marginHorizontal: 16, 
    // marginBottom: 16, 
    borderRadius: 24, 
    overflow: 'hidden', // Важно: обрезает всё, что выходит за границы скругления
    shadowColor: '#F59E0B', // Цвет свечения под градиент
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8, // Тень для Android
  },
  
  // Убрали верхний отступ, чтобы картинка прилегала к самому верху карточки
  promoGradient: { 
    padding: 0, 
    paddingTop: 0, 
  },
  
  // Изображение: увеличили высоту, убрали рамку (она создавала визуальный шум)
  promoImage: {
    width: '100%',
    height: 360, // Было 160. Увеличили, чтобы фото меньше обрезалось
    // resizeMode по умолчанию 'cover', но теперь высоты достаточно для красивого кадра
  },

  // Бейдж с эффектом "стекла" (полупрозрачный)
  promoBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    marginLeft: 20,
    alignSelf: 'flex-start', 
    backgroundColor: 'rgba(0, 0, 0, 0.35)', // Полупрозрачный черный
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20, 
    marginTop: 14, // Отступ от картинки
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)', // Тонкая светлая обводка для эффекта стекла
  },
  promoBadgeText: { 
    color: '#FFF', 
    fontSize: 12, 
    fontWeight: '700',
    letterSpacing: 0.3,
    
  },
  
  promoTitle: { 
    color: '#FFF', 
    fontSize: 22, // Чуть крупнее
    fontWeight: '800', 
    marginBottom: 6,
    letterSpacing: -0.3,
      marginLeft: 20,
  },
  promoSub: { 
    color: 'rgba(245, 245, 245, 0.85)', // Чуть мягче белого
    fontSize: 24, 
    marginBottom: 16, 
    lineHeight: 24, 
    marginLeft: 24,
  },
  
  // Кнопка с собственной мягкой тенью
  promoBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 8, 
    backgroundColor: '#FFFFFF', 
    paddingVertical: 14, 
    borderRadius: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    
  },
  promoBtnText: { 
    color: '#21A038', 
    fontSize: 15, 
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // Стили для модалки создания кабинета
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, width: '100%', maxWidth: 400 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#1A1A1A', marginBottom: 6 },
  modalSub: { fontSize: 13, color: '#6B7280', marginBottom: 14 },
  modalInput: { backgroundColor: '#F2F3F5', borderRadius: 12, padding: 12, fontSize: 15, color: '#1A1A1A', marginBottom: 10 },
  modalRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  modalCancel: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center' },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  modalConfirm: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#21A038', alignItems: 'center' },
  modalConfirmText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
  
});