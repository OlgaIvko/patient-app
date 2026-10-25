import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Image, ActivityIndicator, SafeAreaView, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api/client';
import { UPLOAD_URL } from '../api/config';
import { COLORS } from '../theme';

function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function ClinicScreen({ navigation }) {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await apiClient.get('/clinics');
      console.log('🏥 clinics from API:', res.data.length);
      setClinics(res.data);
    } catch (e) {
      console.log('clinics error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={clinics}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />
        }
        ListEmptyComponent={<Text style={styles.empty}>Пока нет клиник</Text>}
        renderItem={({ item }) => {
          const firstPhoto = (item.photos || '').split('\n').filter(Boolean)[0];
          const photoUri = getImageUrl(firstPhoto);

           console.log('🖼 photo:', item.name, '| firstPhoto:', firstPhoto, '| uri:', photoUri);

          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('ClinicDetail', { id: item.id, name: item.name })}
              activeOpacity={0.7}
            >
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.cover}
                  resizeMode="cover"
                  onError={(e) => console.log('❌ image error:', photoUri, e.nativeEvent?.error)}
                />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <Ionicons name="business" size={40} color="#FFF" />
                </View>
              )}

              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                {item.address ? (
                  <Text style={styles.meta} numberOfLines={1}>📍 {item.address}</Text>
                ) : null}
                {item.workingHours ? (
                  <Text style={styles.meta} numberOfLines={1}>🕐 {item.workingHours}</Text>
                ) : null}

                <TouchableOpacity
                  style={styles.moreButton}
                  onPress={() => navigation.navigate('ClinicDetail', { id: item.id, name: item.name })}
                >
                  <Text style={styles.moreText}>Подробнее</Text>
                  <Ionicons name="chevron-forward" size={16} color="#0A84FF" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  list: { padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  cover: { width: '100%', height: 200, backgroundColor: '#F2F2F7' },
  coverPlaceholder: {
    width: '100%', height: 200,
    backgroundColor: '#0A84FF',
    alignItems: 'center', justifyContent: 'center',
  },
  info: { padding: 14 },
  name: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
  moreButton: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 10, alignSelf: 'flex-start', gap: 4,
  },
  moreText: { color: '#0A84FF', fontSize: 14, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#8E8E93', marginTop: 40, fontStyle: 'italic' },
});
