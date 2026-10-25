import React, { useState, useCallback, useEffect } from 'react';
import {
 Image, View, Text, TouchableOpacity, StyleSheet, FlatList,
  ActivityIndicator, RefreshControl, SafeAreaView, Linking, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useFocusEffect } from '@react-navigation/native';
import { listArticles, DISPATCHER_PHONE, createRequest } from '../api/requests';
import { getProfile, getRole, getUserId } from '../storage';
import { showAlert } from '../utils/showAlert';
import { COLORS, SHADOWS } from '../theme';
import apiClient from '../api/client';

function HeaderLogoTitle() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Image 
        source={logo} 
        style={{ width: 30, height: 30, marginRight: 8, borderRadius: 6 }} 
        resizeMode="contain"
      />
      <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B' }}>
        ДокРядом
      </Text>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState('patient');
  const [userId, setUserId] = useState(null);
  const [sending, setSending] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const logo = require('../assets/logo.png'); 

  const load = async () => {
    try {
      const [arts, prof, uid, r] = await Promise.all([
        listArticles({ limit: 3 }),
        getProfile(),
        getUserId(),
        getRole(),
      ]);
      setArticles(arts);
      setProfile(prof);
      setUserId(uid);
      setRole(r);

      if (uid) {
        const res = await apiClient.get('/requests/mine', {
          headers: { 'X-User-Id': String(uid) },
        });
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

  // Опрос статуса каждые 15 сек
  useEffect(() => {
    if (!userId) return;
    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get('/requests/mine', {
          headers: { 'X-User-Id': String(userId) },
        });
        setActiveRequest(res.data?.[0] || null);
      } catch (e) {}
    }, 15000);
    return () => clearInterval(interval);
  }, [userId]);

  const callDispatcher = () => {
    if (Platform.OS === 'web') {
      window.location.href = `tel:${DISPATCHER_PHONE}`;
    } else if (Platform.OS === 'ios') {
      Linking.openURL(`tel://${DISPATCHER_PHONE}`).catch(() => {
        Linking.openURL(`telprompt://${DISPATCHER_PHONE}`).catch(() => {});
      });
    } else {
      Linking.openURL(`tel:${DISPATCHER_PHONE}`);
    }
  };

  const sendRequest = async () => {
    if (!profile?.address || !profile?.phone) {
      showAlert(
        'Заполните профиль',
        'Нужен адрес и телефон, чтобы отправить заявку. Открыть кабинет?',
        [
          { text: 'Отмена', style: 'cancel' },
          { text: 'Открыть кабинет', onPress: () => navigation.navigate('Cabinet') },
        ]
      );
      return;
    }
    setSending(true);
    try {
      const res = await createRequest({
        address: profile.address,
        phone: profile.phone,
        comment: '',
        district: 'Москва',
        discount_code: 'APP10',
        user_id: userId,
      });
      console.log('✅ request created:', res);
      showAlert('✅ Заявка отправлена', 'Диспетчер видит ваш адрес и перезвонит.');
      await load();
    } catch (e) {
      console.log('❌ error:', e.message);
      showAlert('Ошибка', e.message || 'Позвоните диспетчеру');
    } finally {
      setSending(false);
    }
  };

  const header = (
    <View>
      {/* ==================== ШАПКА ==================== */}
      <LinearGradient colors={['#0070C2', '#005FA3']} style={styles.hero}>
        {/* <Text style={styles.heroTitle}>Помощь</Text> */}
        <Text style={styles.heroSubtitle}>
          {profile?.address || 'Работаем в Москве и Зеленограде'}
        </Text>

        {/* SOS — звонок */}
        <TouchableOpacity onPress={callDispatcher} activeOpacity={0.8}>
          <LinearGradient colors={COLORS.redGradient} style={styles.sosButton}>
            <Ionicons name="call" size={28} color="#FFF" />
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.sosText}>SOS — Вызвать врача</Text>
              <Text style={styles.sosPhone}>{DISPATCHER_PHONE}</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* ==================== КНОПКА «ОТПРАВИТЬ ЗАЯВКУ» (стекло) ==================== */}
        <TouchableOpacity
          onPress={sendRequest}
          disabled={sending}
          activeOpacity={0.85}
          style={styles.sendWrapper}
        >
          <BlurView intensity={60} tint="light" style={styles.sendBlur}>
            {sending ? (
              <ActivityIndicator color="#0A84FF" />
            ) : (
              <>
                <View style={styles.sendIconWrap}>
                  <Ionicons
                    name={profile?.address ? 'medkit-outline' : 'person-add-outline'}
                    size={20}
                    color="#0A84FF"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sendTitle}>
                    {profile?.address ? 'Отправить заявку' : 'Заполните профиль'}
                  </Text>
                  <Text style={styles.sendSub}>
                    {profile?.address
                      ? 'Один клик — диспетчер увидит адрес'
                      : 'Нужен адрес и телефон'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#0A84FF" />
              </>
            )}
          </BlurView>
        </TouchableOpacity>
      </LinearGradient>

      {/* ==================== КАРТОЧКА АКТИВНОЙ ЗАЯВКИ ==================== */}
      {activeRequest && <ActiveRequestCard request={activeRequest} />}

      {/* ==================== ПРОМПТ КАБИНЕТА ==================== */}
      {!profile && (
        <TouchableOpacity
          style={styles.promptCard}
          onPress={() => navigation.navigate('Cabinet')}
          activeOpacity={0.7}
        >
          <BlurView intensity={40} tint="light" style={styles.promptBlur}>
            <View style={styles.promptIcon}>
              <Ionicons name="person-add" size={22} color="#FFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.promptTitle}>Заполните личный кабинет</Text>
              <Text style={styles.promptText}>Сохраним адрес — врач приедет быстрее</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </BlurView>
        </TouchableOpacity>
      )}

      {/* ==================== СКИДКА ==================== */}
      <View style={styles.discountCard}>
        <BlurView intensity={40} tint="light" style={styles.discountBlur}>
          <View style={styles.discountIcon}>
            <Ionicons name="pricetag" size={22} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.discountTitle}>Скидка 10% через приложение</Text>
            <Text style={styles.discountSubtitle}>Код APP10 применяется автоматически</Text>
          </View>
          <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
        </BlurView>
      </View>

      {/* ==================== МЕНЮ ==================== */}
      <View style={styles.section}>
        <GlassMenu icon="medkit-outline" label="Врачи" onPress={() => navigation.navigate('Doctors')} />
        <GlassMenu icon="business-outline" label="Клиника" onPress={() => navigation.navigate('Clinic')} />
        <GlassMenu icon="star-outline" label="VIP-размещение" onPress={() => navigation.navigate('Vip')} />
        <GlassMenu icon="calendar-outline" label="Дни трезвости" onPress={() => navigation.navigate('Tracker')} />
        <GlassMenu icon="person-outline" label="Кабинет" onPress={() => navigation.navigate('Cabinet')} />
      </View>

      {/* ==================== КНОПКА АДМИНА ==================== */}
      {(role === 'admin' || role === 'superadmin') && (
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => navigation.navigate('Admin')}
          activeOpacity={0.8}
        >
          <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.adminGradient}>
            <Ionicons name="shield-checkmark" size={20} color="#FFF" />
            <Text style={styles.adminText}>Админ-панель</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      <Text style={styles.sectionTitle}>СТАТЬИ</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        contentContainerStyle={styles.list}
        data={articles}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(); }}
            tintColor={COLORS.accent}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.articleCard}
            onPress={() => navigation.navigate('ArticleDetail', { id: item.id, title: item.title })}
            activeOpacity={0.7}
          >
            <BlurView intensity={40} tint="light" style={styles.articleBlur}>
              <View style={styles.articleIcon}>
                <Ionicons name="newspaper-outline" size={22} color={COLORS.accentPurple} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.articleTitle}>{item.title}</Text>
                {item.preview ? (
                  <Text style={styles.articlePreview} numberOfLines={2}>{item.preview}</Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
            </BlurView>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Пока нет статей</Text>}
        ListFooterComponent={
          <View>
            <TouchableOpacity
              style={styles.allArticlesButton}
              onPress={() => navigation.navigate('ArticlesAll')}
              activeOpacity={0.7}
            >
              <LinearGradient colors={COLORS.purpleGradient} style={styles.allArticlesGradient}>
                <Text style={styles.allArticlesText}>Все статьи</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFF" />
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.disclaimer}>
              Не заменяет 103/112. Информационный сервис.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

// ==================== КАРТОЧКА АКТИВНОЙ ЗАЯВКИ ====================
function ActiveRequestCard({ request }) {
  const STATUS = {
    pending: { label: 'Заявка отправлена', color: '#F59E0B', icon: 'time-outline' },
    sent: { label: 'Диспетчер получил заявку', color: '#F59E0B', icon: 'checkmark-circle-outline' },
    accepted: { label: 'Бригада приняла вызов', color: '#0A84FF', icon: 'checkmark-circle' },
    en_route: { label: 'Бригада выехала', color: '#34C759', icon: 'car-outline' },
    arrived: { label: 'Бригада на месте', color: '#34C759', icon: 'location' },
    done: { label: 'Вызов завершён', color: '#8E8E93', icon: 'checkmark-done' },
  };
  const info = STATUS[request.status] || { label: request.status, color: '#8E8E93', icon: 'help-circle' };

  return (
    <View style={styles.activeWrapper}>
      <BlurView intensity={60} tint="light" style={styles.activeBlur}>
        <View style={[styles.activeIcon, { backgroundColor: info.color + '20' }]}>
          <Ionicons name={info.icon} size={26} color={info.color} />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.activeStatus, { color: info.color }]}>{info.label}</Text>

          {request.status === 'en_route' && request.etaMinutes ? (
            <Text style={styles.activeEta}>
              Будет через ~{request.etaMinutes} минут
            </Text>
          ) : null}

          <Text style={styles.activeAddress} numberOfLines={1}>
            {request.address}
          </Text>
        </View>

        <View style={styles.activePulse}>
          <View style={[styles.activeDot, { backgroundColor: info.color }]} />
        </View>
      </BlurView>
    </View>
  );
}

function GlassMenu({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <BlurView intensity={40} tint="light" style={styles.menuBlur}>
        <View style={styles.menuIcon}>
          <Ionicons name={icon} size={22} color={COLORS.accent} />
        </View>
        <Text style={styles.menuLabel}>{label}</Text>
        <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
      </BlurView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  list: { paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  hero: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 28,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroTitle: { fontSize: 28, fontWeight: '700', color: '#FFF', letterSpacing: -0.5 },
  heroSubtitle: { fontSize: 14, color: '#CBD5E1', marginTop: 4, marginBottom: 20 },

  sosButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, borderRadius: 20,
  },
  sosText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  sosPhone: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },

  // ==================== КНОПКА «ОТПРАВИТЬ ЗАЯВКУ» (стекло) ====================
  sendWrapper: {
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  sendBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: '#f4f4f4',
  },
  sendIconWrap: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(10,132,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  sendTitle: { fontSize: 15, fontWeight: '700', color: '#0A84FF' },
  sendSub: { fontSize: 12, color: '#0A84FF', marginTop: 2 },

  // ==================== КАРТОЧКА АКТИВНОЙ ЗАЯВКИ (стекло) ====================
  activeWrapper: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  activeBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  activeIcon: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
  },
  activeStatus: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
  activeEta: {
    fontSize: 14, fontWeight: '600', color: '#0A84FF', marginTop: 3,
  },
  activeAddress: { fontSize: 13, color: '#6C6C70', marginTop: 3 },
  activePulse: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  activeDot: { width: 10, height: 10, borderRadius: 5 },

  promptCard: { marginHorizontal: 16, marginTop: 16, borderRadius: 16, overflow: 'hidden' },
  promptBlur: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: 16,
  },
  promptIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  promptTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  promptText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  discountCard: { marginHorizontal: 16, marginTop: 12, borderRadius: 16, overflow: 'hidden' },
  discountBlur: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: 16,
  },
  discountIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  discountTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  discountSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: {
    fontSize: 13, fontWeight: '600', color: COLORS.textSecondary,
    letterSpacing: 0.5, paddingHorizontal: 20, marginTop: 28, marginBottom: 12,
  },

  menuItem: { marginBottom: 8, borderRadius: 16, overflow: 'hidden' },
  menuBlur: {
    flexDirection: 'row', alignItems: 'center',
    padding: 12, backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: 16,
  },
  menuIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(74,144,226,0.15)',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },

  adminButton: {
    marginHorizontal: 16, marginTop: 20, borderRadius: 16, overflow: 'hidden',
    backgroundColor: '#1E293B',
  },
  adminGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 8,
  },
  adminText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  articleCard: { marginHorizontal: 16, marginBottom: 10, borderRadius: 16, overflow: 'hidden' },
  articleBlur: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: 16,
  },
  articleIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(102,126,234,0.12)',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  articleTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginBottom: 2 },
  articlePreview: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 16 },

  empty: { textAlign: 'center', color: COLORS.textMuted, marginTop: 20, fontStyle: 'italic' },
  disclaimer: {
    textAlign: 'center', fontSize: 11, color: COLORS.textMuted,
    marginTop: 32, marginHorizontal: 20,
  },

  allArticlesButton: { marginHorizontal: 16, marginTop: 16, borderRadius: 30, overflow: 'hidden' },
  allArticlesGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, gap: 8,
  },
  allArticlesText: { color: '#FFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
});
