import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Linking, ActivityIndicator, ScrollView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { createRequest, DISPATCHER_PHONE } from '../api/requests';
import { getProfile, getUserId } from '../storage';
import { showAlert } from '../utils/showAlert';
import { COLORS } from '../theme';

export default function SosScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [sending, setSending] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const p = await getProfile();
        console.log('🆔 profile in SOS:', p);
        setProfile(p);
      })();
    }, [])
  );

  const call = () => {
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

  const handleMainButton = async () => {
    // Если профиля нет — ведём в кабинет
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

    // Профиль есть — создаём заявку одним нажатием
    setSending(true);
    try {
      const userId = await getUserId();
      const res = await createRequest({
        address: profile.address,
        phone: profile.phone,
        comment: '',
        district: 'Москва',
        discount_code: 'APP10',
        user_id: userId,
      });
      console.log('✅ request created:', res);
      showAlert(
        '✅ Заявка отправлена',
        'Диспетчер видит ваш адрес и перезвонит.',
        [{ text: 'OK' }]
      );
    } catch (e) {
      console.log('❌ error:', e.message);
      showAlert(
        'Ошибка отправки',
        'Не удалось отправить. Позвонить диспетчеру?',
        [
          { text: 'Позвонить', onPress: call },
          { text: 'Отмена', style: 'cancel' },
        ]
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.warning}>При угрозе жизни звоните 103/112</Text>

      {/* ==================== ГЛАВНАЯ КНОПКА ==================== */}
      <TouchableOpacity
        onPress={handleMainButton}
        activeOpacity={0.85}
        disabled={sending}
      >
        <LinearGradient
          colors={profile?.address ? COLORS.purpleGradient : COLORS.redGradient}
          style={styles.mainButton}
        >
          {sending ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <>
              <Ionicons
                name={profile?.address ? 'paper-plane' : 'person-add'}
                size={40}
                color="#fff"
              />
              <Text style={styles.mainButtonText}>
                {profile?.address ? 'Отправить заявку' : 'Заполните профиль'}
              </Text>
              <Text style={styles.mainButtonSub}>
                {profile?.address
                  ? 'Один клик — диспетчер увидит адрес'
                  : 'Нужен адрес и телефон для заявки'}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>

      {/* ==================== РЕЗЕРВНЫЙ ЗВОНОК ==================== */}
      <TouchableOpacity onPress={call} activeOpacity={0.7} style={styles.callButton}>
        <Ionicons name="call-outline" size={22} color={COLORS.danger} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.callTitle}>Или позвонить диспетчеру</Text>
          <Text style={styles.callPhone}>{DISPATCHER_PHONE}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#c7c7cc" />
      </TouchableOpacity>

      {/* ==================== АДРЕС (если есть) ==================== */}
      {profile?.address ? (
        <View style={styles.infoCard}>
          <Ionicons name="location" size={20} color={COLORS.accent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>Врач приедет по адресу</Text>
            <Text style={styles.infoValue}>{profile.address}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Cabinet')}>
            <Text style={styles.infoLink}>Изменить</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.promptCard}
          onPress={() => navigation.navigate('Cabinet')}
          activeOpacity={0.7}
        >
          <Ionicons name="person-add" size={22} color="#ff9500" />
          <View style={{ flex: 1 }}>
            <Text style={styles.promptTitle}>Кабинет не заполнен</Text>
            <Text style={styles.promptText}>Заполните адрес — врач приедет быстрее</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#c7c7cc" />
        </TouchableOpacity>
      )}

      <View style={styles.disclaimerBox}>
        <Ionicons name="information-circle-outline" size={18} color={COLORS.textMuted} />
        <Text style={styles.disclaimerText}>
          Приложение не заменяет скорую помощь. Данные хранятся на сервере.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 32 },
  warning: {
    color: COLORS.danger, fontWeight: '600', fontSize: 13,
    textAlign: 'center', marginBottom: 20,
  },

  mainButton: {
    borderRadius: 24, paddingVertical: 32, paddingHorizontal: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  mainButtonText: {
    color: '#fff', fontSize: 22, fontWeight: '700',
    marginTop: 10, letterSpacing: 0.3,
  },
  mainButtonSub: {
    color: 'rgba(255,255,255,0.85)', fontSize: 13,
    marginTop: 4, textAlign: 'center',
  },

  callButton: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: '#fecaca',
  },
  callTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  callPhone: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },

  infoCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 16, padding: 14, marginBottom: 12, gap: 10,
  },
  infoLabel: { fontSize: 12, color: COLORS.textSecondary },
  infoValue: { fontSize: 15, color: COLORS.text, marginTop: 2 },
  infoLink: { color: COLORS.accent, fontSize: 14 },

  promptCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff3e0',
    borderRadius: 16, padding: 14, marginBottom: 12, gap: 10,
  },
  promptTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  promptText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },

  disclaimerBox: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12,
    padding: 14, marginTop: 12, gap: 8,
  },
  disclaimerText: { flex: 1, fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
});
