import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, SafeAreaView, RefreshControl, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api/client';
import { COLORS, SHADOWS } from '../theme';

const CATEGORIES = [
  { key: 'all', label: 'Все' },
  { key: 'call', label: 'Вызов' },
  { key: 'detox', label: 'Детокс' },
  { key: 'consult', label: 'Консультация' },
  { key: 'coding', label: 'Кодирование' },
  { key: 'psychology', label: 'Психология' },
  { key: 'rehab', label: 'Реабилитация' },
  { key: 'stationary', label: 'Стационар' },
];

export default function PricesScreen() {
  const [services, setServices] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await apiClient.get('/services');
      setServices(res.data);
    } catch (e) {
      console.log('services error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const filtered = activeCat === 'all'
    ? services
    : services.filter((s) => s.category === activeCat);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Фильтр категорий */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.key}
            style={[styles.chip, activeCat === c.key && styles.chipActive]}
            onPress={() => setActiveCat(c.key)}
          >
            <Text style={[styles.chipText, activeCat === c.key && styles.chipTextActive]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Цены</Text>
            <Text style={styles.headerSub}>Круглосуточно · Анонимно · Москва и МО</Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.discountCard}>
            <Ionicons name="pricetag" size={22} color="#34C759" />
            <View style={{ flex: 1 }}>
              <Text style={styles.discountTitle}>Скидка 10% через приложение</Text>
              <Text style={styles.discountSub}>Код APP10 применяется автоматически</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.iconWrap}>
              <Ionicons name={item.icon || 'medkit-outline'} size={24} color={COLORS.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.title}</Text>
              {item.description ? (
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
              ) : null}
              <Text style={styles.price}>{item.price}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Нет услуг в этой категории</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  filtersRow: { paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFF' },

  list: { paddingHorizontal: 16, paddingBottom: 40 },
  header: { marginBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  headerSub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },

  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 16, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: '#E5E5EA',
  },
  iconWrap: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(10,132,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  description: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3, lineHeight: 18 },
  price: { fontSize: 18, fontWeight: '800', color: COLORS.accent, marginTop: 6 },
  empty: { textAlign: 'center', color: COLORS.textMuted, marginTop: 40, fontStyle: 'italic' },

  discountCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F0FDF4', borderRadius: 16, padding: 14,
    marginTop: 16, gap: 12,
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  discountTitle: { fontSize: 15, fontWeight: '700', color: '#166534' },
  discountSub: { fontSize: 12, color: '#15803D', marginTop: 2 },
});
