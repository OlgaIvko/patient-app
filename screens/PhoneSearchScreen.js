import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { searchRequestsByPhone } from '../api/requests';
import { COLORS, SHADOWS } from '../theme';
import { showAlert } from '../utils/showAlert';

const STATUS_LABELS = {
  pending: 'Отправлена',
  sent: 'Передана клинике',
  accepted: 'Принята',
  en_route: 'В пути',
  arrived: 'На месте',
  done: 'Завершена',
};

export default function PhoneSearchScreen() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const search = async () => {
    if (!phone.trim()) {
      showAlert('Ошибка', 'Введите номер телефона');
      return;
    }
    setLoading(true);
    try {
      const data = await searchRequestsByPhone(phone.trim());
      setResult(data);
    } catch (e) {
      showAlert('Ошибка', e?.response?.data?.error || e.message || 'Не удалось выполнить поиск');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Поиск по телефону</Text>
        <Text style={styles.subtitle}>
          Введите номер — увидите, сколько раз человек обращался и все его заявки.
        </Text>

        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="+7 999 700-57-98"
          keyboardType="phone-pad"
          onSubmitEditing={search}
        />

        <TouchableOpacity style={styles.searchButton} onPress={search} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="search" size={20} color="#FFF" />
              <Text style={styles.searchButtonText}>Найти</Text>
            </>
          )}
        </TouchableOpacity>

        {result && (
          <View style={{ marginTop: 24 }}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Телефон</Text>
              <Text style={styles.summaryValue}>{result.phone}</Text>
              <Text style={styles.summaryLabel}>Всего обращений</Text>
              <Text style={styles.summaryTotal}>{result.total}</Text>
            </View>

            {result.requests.length === 0 ? (
              <Text style={styles.empty}>Заявок не найдено</Text>
            ) : (
              result.requests.map((r) => (
                <View key={r.id} style={styles.requestCard}>
                  <Text style={styles.requestDate}>
                    {new Date(r.createdAt).toLocaleString('ru-RU', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </Text>
                  <Text style={styles.requestAddress}>{r.address}</Text>
                  <Text style={styles.requestPhone}>{r.phone}</Text>
                  {r.comment ? <Text style={styles.requestComment}>{r.comment}</Text> : null}
                  <Text style={styles.requestStatus}>
                    {STATUS_LABELS[r.status] || r.status}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 16, lineHeight: 20 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 12, padding: 14, fontSize: 16, color: COLORS.text, marginBottom: 12,
  },
  searchButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.accent, paddingVertical: 14, borderRadius: 12,
  },
  searchButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 16, padding: 16, marginBottom: 16,
  },
  summaryLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  summaryValue: { fontSize: 18, fontWeight: '600', color: COLORS.text, marginTop: 2 },
  summaryTotal: { fontSize: 32, fontWeight: '700', color: COLORS.accent, marginTop: 2 },
  requestCard: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    borderRadius: 16, padding: 14, marginBottom: 10,
  },
  requestDate: { fontSize: 12, color: COLORS.textMuted },
  requestAddress: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginTop: 4 },
  requestPhone: { fontSize: 14, color: COLORS.accent, marginTop: 2 },
  requestComment: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, fontStyle: 'italic' },
  requestStatus: { fontSize: 12, color: COLORS.accent, marginTop: 6, fontWeight: '600' },
  empty: { textAlign: 'center', color: COLORS.textMuted, marginTop: 20, fontStyle: 'italic' },
});