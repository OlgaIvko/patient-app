import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getProfile, saveProfile, saveUser, getUserId } from '../storage';
import apiClient from '../api/client';
import { COLORS, SHADOWS } from '../theme';
import { showAlert } from '../utils/showAlert';

const REWARDS = [
  { id: 'group', title: 'Группа поддержки', cost: 1000, icon: 'chatbubbles-outline' },
  { id: 'doctor', title: 'Повторная консультация нарколога', cost: 1500, icon: 'person-outline' },
  { id: 'psychologist', title: 'Консультация психолога', cost: 2000, icon: 'people-outline' },
  { id: 'rehab', title: 'Курс реабилитации (скидка 15%)', cost: 5000, icon: 'medkit-outline' },
];

export default function CabinetScreen() {
  const [profile, setProfile] = useState(null);
  const [points, setPoints] = useState(0);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [agree, setAgree] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const p = await getProfile();
      setProfile(p);
      setPhone(p?.phone || '');
      setAddress(p?.address || '');

      const uid = await getUserId();
      if (uid) {
        try {
          const bal = await apiClient.get('/points/balance', {
            headers: { 'X-User-Id': String(uid) },
          });
          setPoints(bal.data.balance);
        } catch (e) {
          console.log('points balance error', e.message);
          setPoints(0);
        }

        try {
          const reqs = await apiClient.get('/requests/mine', {
            headers: { 'X-User-Id': String(uid) },
          });
          setRequests(reqs.data);
        } catch (e) {
          console.log('requests history error', e.message);
        }
      } else {
        setPoints(0);
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const createProfile = async () => {
    if (!phone.trim()) {
      showAlert('Ошибка', 'Укажите телефон');
      return;
    }
    if (!agree) {
    showAlert('Согласие', 'Поставьте галочку согласия на обработку персональных данных.');
    return;
  }
    try {
      const res = await apiClient.post('/auth/login', { phone: phone.trim() });
      const { userId, role } = res.data;

      await saveProfile({
        phone: phone.trim(),
        address: address.trim(),
        createdAt: new Date().toISOString(),
      });
      await saveUser({ userId, role });

      setEditing(false);
      await load();
      showAlert('✅', `Кабинет создан. Роль: ${role}`);
    } catch (e) {
      showAlert('Ошибка', e.message || 'Не удалось войти');
    }
  };

  const removeProfile = () => {
    showAlert(
      'Удалить кабинет?',
      'Адрес, телефон, история и баллы будут удалены с телефона.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await saveProfile(null);
            await saveUser({ userId: null, role: 'patient' });
            setProfile(null);
            setPoints(0);
            setRequests([]);
          },
        },
      ]
    );
  };

  const redeem = (reward) => {
    if (points < reward.cost) {
      showAlert(
        'Недостаточно баллов',
        `Нужно ${reward.cost}, у вас ${points}. Копите: +500 за обращение, +10 за трезвый день.`
      );
      return;
    }
    showAlert(
      'Списать баллы?',
      `${reward.title} — ${reward.cost} баллов`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Списать',
          onPress: async () => {
            setRedeeming(true);
            try {
              const uid = await getUserId();
             const res = await apiClient.post(
  '/points/redeem',
  { amount: reward.cost, reason: reward.title },
  { headers: { 'X-User-Id': String(uid) } }
);

setPoints(res.data.balance);
await load();   // ← обновить историю заявок

showAlert(
  '✅ Заявка создана',
  `«${reward.title}» — ${reward.cost} баллов. Админ свяжется с вами.`
);
              setPoints(res.data.balance);
              showAlert('✅ Заявка отправлена', `«${reward.title}» — ${reward.cost} баллов.`);
            } catch (e) {
              showAlert('Ошибка', e.message || 'Не удалось списать');
            } finally {
              setRedeeming(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (!profile && !editing) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Личный кабинет</Text>
        <Text style={styles.subtitle}>
          Создайте кабинет, чтобы не вводить адрес и телефон каждый раз,
          а также копить баллы на восстановление.
        </Text>
        <Text style={styles.note}>
          Это необязательно. Можно вызывать врача анонимно.
        </Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => setEditing(true)}>
          <Text style={styles.primaryButtonText}>Создать кабинет</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (editing || !profile) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>
          {profile ? 'Изменить данные' : 'Создание кабинета'}
        </Text>
        <Text style={styles.label}>Телефон</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="+7..."
          keyboardType="phone-pad"
        />
        <Text style={styles.label}>Адрес в Москве</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="Улица, дом, квартира"
        />
        {/* ЧЕКБОКС СОГЛАСИЯ */}
<TouchableOpacity
  style={styles.checkboxRow}
  onPress={() => setAgree(!agree)}
  activeOpacity={0.7}
>
  <View style={[styles.checkbox, agree && styles.checkboxChecked]}>
    {agree && <Ionicons name="checkmark" size={16} color="#FFF" />}
  </View>
  <Text style={styles.checkboxText}>
    Я согласен на обработку персональных данных (телефон, адрес) 
    ООО «Цифровая Земля» для передачи заявки клиникам-партнёрам. 
    Я ознакомлен с{' '}
    <Text 
      style={styles.linkText} 
      onPress={() => Linking.openURL('https://antidoza.ru/privacy-policy.html')}
    >
      Политикой конфиденциальности
    </Text>.
  </Text>
</TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={createProfile}>
          <Text style={styles.primaryButtonText}>Сохранить</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => { setEditing(false); load(); }}
        >
          <Text style={styles.linkText}>Отмена</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Личный кабинет</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Телефон</Text>
        <Text style={styles.cardValue}>{profile.phone}</Text>
        <Text style={styles.cardLabel}>Адрес</Text>
        <Text style={styles.cardValue}>{profile.address || '—'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Баллы на восстановление</Text>
        <Text style={styles.points}>{points}</Text>
        <Text style={styles.cardHint}>+500 за обращение · +10 за трезвый день</Text>
      </View>

      <Text style={styles.sectionTitle}>НА ЧТО ПОТРАТИТЬ</Text>
      {REWARDS.map((r) => (
        <TouchableOpacity
          key={r.id}
          style={[styles.rewardCard, redeeming && { opacity: 0.5 }]}
          onPress={() => redeem(r)}
          disabled={redeeming}
          activeOpacity={0.7}
        >
          <View style={styles.rewardIcon}>
            <Ionicons name={r.icon} size={22} color={COLORS.accentPurple} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rewardTitle}>{r.title}</Text>
            <Text style={styles.rewardCost}>{r.cost} баллов</Text>
          </View>
          <Ionicons
            name={points >= r.cost ? 'chevron-forward' : 'lock-closed'}
            size={20}
            color="#CBD5E0"
          />
        </TouchableOpacity>
      ))}

      <Text style={styles.sectionTitle}>МОИ ВЫЗОВЫ</Text>
      {requests.length === 0 ? (
        <Text style={styles.empty}>Пока нет вызовов</Text>
      ) : (
        requests.map((r) => (
          <View key={r.id} style={styles.historyCard}>
            <Text style={styles.historyDate}>
              {new Date(r.createdAt).toLocaleString('ru-RU', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
              })}
            </Text>
            <Text style={styles.historyAddress}>{r.address}</Text>
            <Text style={styles.historyStatus}>{r.status}</Text>
          </View>
        ))
      )}

      <TouchableOpacity style={styles.secondaryButton} onPress={() => setEditing(true)}>
        <Text style={styles.secondaryButtonText}>Изменить данные</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.dangerButton} onPress={removeProfile}>
        <Text style={styles.dangerButtonText}>Удалить кабинет</Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Данные хранятся на сервере. Баллы не сгорают.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, color: COLORS.text },
  subtitle: { fontSize: 16, color: COLORS.text, marginBottom: 12, lineHeight: 22 },
  note: { fontSize: 13, color: COLORS.textMuted, marginBottom: 24, fontStyle: 'italic' },
  label: { fontSize: 14, color: COLORS.textSecondary, marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1, borderColor: COLORS.cardBorder, borderRadius: 12,
    padding: 12, fontSize: 16, backgroundColor: '#fff',
  },
  primaryButton: {
    backgroundColor: COLORS.accent, padding: 16, borderRadius: 12,
    marginTop: 24, alignItems: 'center',
  },
  primaryButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  linkButton: { marginTop: 12, alignItems: 'center', padding: 8 },
  linkText: { color: COLORS.accent, fontSize: 14 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    padding: 16, borderRadius: 16, marginBottom: 12,
  },
  cardLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 8 },
  cardValue: { fontSize: 16, color: COLORS.text, marginBottom: 4 },
  cardHint: { fontSize: 12, color: COLORS.textMuted, marginTop: 8 },
  points: { fontSize: 40, fontWeight: 'bold', color: COLORS.accentPurple },
  sectionTitle: {
    fontSize: 13, fontWeight: '600', color: COLORS.textSecondary,
    letterSpacing: 0.5, marginTop: 24, marginBottom: 8,
  },
  rewardCard: {
    flexDirection: 'row', alignItems: 'center', padding: 14,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 16, marginBottom: 8,
  },
  rewardIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(102,126,234,0.12)',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  rewardTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  rewardCost: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  historyCard: {
    padding: 12, backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 12, marginBottom: 8,
  },
  historyDate: { fontSize: 12, color: COLORS.textMuted },
  historyAddress: { fontSize: 14, color: COLORS.text, marginTop: 2, fontWeight: '600' },
  historyStatus: { fontSize: 12, color: COLORS.accent, marginTop: 4 },
  empty: { color: COLORS.textMuted, fontStyle: 'italic' },
  secondaryButton: {
    borderWidth: 1, borderColor: COLORS.accent, padding: 14,
    borderRadius: 12, marginTop: 24, alignItems: 'center',
  },
  secondaryButtonText: { color: COLORS.accent, fontSize: 16 },
  dangerButton: { padding: 14, marginTop: 12, alignItems: 'center' },
  dangerButtonText: { color: 'red', fontSize: 14 },
  disclaimer: {
    marginTop: 32, fontSize: 11, color: COLORS.textMuted, textAlign: 'center',
  },
  checkboxRow: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  marginTop: 16,
  marginBottom: 16,
  paddingRight: 10,
},
checkbox: {
  width: 22,
  height: 22,
  borderRadius: 4,
  borderWidth: 2,
  borderColor: COLORS.accent,
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 10,
  marginTop: 2,
},
checkboxChecked: {
  backgroundColor: COLORS.accent,
  borderColor: COLORS.accent,
},
checkboxText: {
  flex: 1,
  fontSize: 13,
  color: COLORS.textSecondary,
  lineHeight: 18,
},
linkText: {
  color: COLORS.accent,
  textDecorationLine: 'underline',
},
});