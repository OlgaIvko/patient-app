import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
  SafeAreaView, Alert, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getSoberProgress, startSobriety, checkSoberDay } from '../api/requests';
import { getUserId } from '../storage';
import { COLORS, SHADOWS } from '../theme';

const MILESTONES = [
  { days: 1, title: 'Первый день', icon: 'sunny-outline', color: '#F59E0B' },
  { days: 7, title: 'Неделя', icon: 'calendar-outline', color: '#0A84FF' },
  { days: 30, title: 'Месяц', icon: 'star-outline', color: '#8B5CF6' },
  { days: 90, title: '90 дней', icon: 'trophy-outline', color: '#34C759' },
  { days: 365, title: 'Год', icon: 'ribbon-outline', color: '#FFD700' },
];

export default function TrackerScreen() {
  const [days, setDays] = useState(0);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [checking, setChecking] = useState(false);

  const load = async () => {
    try {
      const uid = await getUserId();
      setUserId(uid);
      if (!uid) {
        setStarted(false);
        setLoading(false);
        return;
      }
      const res = await getSoberProgress(uid);
      setDays(res.days || 0);
      setStarted(!!res.startDate);
    } catch (e) {
      console.log('sober error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const handleStart = () => {
    if (!userId) {
      Alert.alert('Заполните кабинет', 'Нужен профиль, чтобы вести трекер.');
      return;
    }
    Alert.alert(
      'Начать отсчёт?',
      'Счётчик сбросится на 0. Это ваш личный прогресс.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Начать',
          onPress: async () => {
            try {
              await startSobriety(userId);
              await load();
            } catch (e) {
              Alert.alert('Ошибка', e.message);
            }
          },
        },
      ]
    );
  };

const handleCheck = async () => {
  if (!userId) return;
  setChecking(true);
  try {
    await checkSoberDay(userId);
    await load();   // ← ЭТА СТРОКА
    Alert.alert('✅ +10 баллов', 'Отметка за трезвый день добавлена.');
  } catch (e) {
    Alert.alert('Ошибка', e.message);
  } finally {
    setChecking(false);
  }
};
  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  if (!userId) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Ionicons name="person-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>Сначала заполните кабинет</Text>
        </View>
      </SafeAreaView>
    );
  }

  const nextMilestone = MILESTONES.find((m) => m.days > days);
  const progress = nextMilestone ? Math.min(days / nextMilestone.days, 1) : 1;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* ==================== СЧЁТЧИК ==================== */}
        <LinearGradient colors={COLORS.darkGradient} style={styles.hero}>
          <Text style={styles.heroLabel}>Трезвых дней</Text>
          <Text style={styles.heroDays}>{days}</Text>

          {nextMilestone ? (
            <>
              <Text style={styles.heroNext}>
                До «{nextMilestone.title}» — {nextMilestone.days - days} дн.
              </Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
              </View>
            </>
          ) : (
            <Text style={styles.heroNext}>Вы прошли все рубежи! 🏆</Text>
          )}
        </LinearGradient>

        {/* ==================== КНОПКИ ==================== */}
        {started ? (
          <>
            <TouchableOpacity
              style={styles.checkButton}
              onPress={handleCheck}
              disabled={checking}
              activeOpacity={0.8}
            >
              <LinearGradient colors={['#34C759', '#28A745']} style={styles.buttonGradient}>
                {checking ? <ActivityIndicator color="#FFF" /> : (
                  <>
                    <Ionicons name="checkmark-circle" size={22} color="#FFF" />
                    <Text style={styles.buttonText}>Отметить трезвый день (+10)</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resetButton} onPress={handleStart}>
              <Text style={styles.resetText}>Начать заново</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.startButton} onPress={handleStart} activeOpacity={0.8}>
            <LinearGradient colors={COLORS.purpleGradient} style={styles.buttonGradient}>
              <Ionicons name="play" size={22} color="#FFF" />
              <Text style={styles.buttonText}>Начать трезвую жизнь</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* ==================== ДОСТИЖЕНИЯ ==================== */}
        <Text style={styles.sectionTitle}>ДОСТИЖЕНИЯ</Text>
        {MILESTONES.map((m) => {
          const achieved = days >= m.days;
          return (
            <View key={m.days} style={[styles.milestone, achieved && styles.milestoneDone]}>
              <View style={[styles.milestoneIcon, { backgroundColor: achieved ? m.color : '#E5E5EA' }]}>
                <Ionicons name={m.icon} size={22} color={achieved ? '#FFF' : '#8E8E93'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.milestoneTitle, achieved && { color: m.color }]}>
                  {m.title}
                </Text>
                <Text style={styles.milestoneSub}>
                  {achieved ? 'Достигнуто' : `Ещё ${m.days - days} дн.`}
                </Text>
              </View>
              {achieved && <Ionicons name="checkmark-circle" size={24} color={m.color} />}
            </View>
          );
        })}

        <Text style={styles.disclaimer}>
          Прогресс сохраняется на сервере. +10 баллов за каждый отмеченный день.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16, color: COLORS.textMuted, marginTop: 12 },

  hero: {
    marginHorizontal: 16, marginTop: 16,
    borderRadius: 24, padding: 24,
    alignItems: 'center', ...SHADOWS.card,
  },
  heroLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)', letterSpacing: 0.5 },
  heroDays: {
    fontSize: 72, fontWeight: '800', color: '#FFF',
    letterSpacing: -2, marginVertical: 8,
  },
  heroNext: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  progressTrack: {
    width: '100%', height: 6, borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginTop: 12, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: '#34C759' },

  startButton: { marginHorizontal: 16, marginTop: 16, borderRadius: 16, overflow: 'hidden' },
  checkButton: { marginHorizontal: 16, marginTop: 16, borderRadius: 16, overflow: 'hidden' },
  buttonGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 10,
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  resetButton: { marginHorizontal: 16, marginTop: 10, alignItems: 'center', padding: 10 },
  resetText: { color: '#FF3B30', fontSize: 14, fontWeight: '600' },

  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: '#8E8E93',
    letterSpacing: 0.5, marginHorizontal: 20, marginTop: 28, marginBottom: 12,
  },
  milestone: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 8,
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#E5E5EA', gap: 12,
  },
  milestoneDone: { borderColor: '#34C759' },
  milestoneIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  milestoneTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  milestoneSub: { fontSize: 12, color: '#8E8E93', marginTop: 2 },

  disclaimer: {
    textAlign: 'center', fontSize: 11, color: '#8E8E93',
    marginTop: 24, marginHorizontal: 16,
  },
});
