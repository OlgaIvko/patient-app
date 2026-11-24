import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, ScrollView, SafeAreaView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { listArticles, listArticleCategories } from '../api/requests';

// Палитра Сбера
const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  muted: '#9CA3AF',
  border: '#E5E7EB',
  green: '#21A038',
};

// Перевод ключей из БД в русские названия
const CATEGORY_LABELS = {
  all: 'Все',
  call: 'Вызов врача',
  detox: 'Детоксикация',
  stationary: 'Стационар',
  coding: 'Кодирование',
  rehab: 'Реабилитация',
  general: 'Общее',
};

// Иконки и цвета для категорий (взяты ключи из вашей БД)
const CATEGORY_STYLE = {
  call: { icon: 'call-outline', color: '#5B8DEF' },           // синий
  detox: { icon: 'water-outline', color: '#5BC0BE' },         // бирюзовый
  stationary: { icon: 'business-outline', color: '#E8A33D' }, // оранжевый
  coding: { icon: 'shield-outline', color: '#9B7EDE' },       // фиолетовый
  rehab: { icon: 'fitness-outline', color: '#5BC0BE' },       // бирюзовый
  general: { icon: 'newspaper-outline', color: '#9CA3AF' },   // серый
};

export default function ArticlesAllScreen({ navigation }) {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(['all']);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (category = activeCategory) => {
    try {
      const data = await listArticles(category === 'all' ? {} : { category });
      setArticles(data);
    } catch (e) {
      console.log('articles error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    (async () => {
      try {
        const cats = await listArticleCategories();
        // Фильтруем пустые категории и оставляем только те, что есть в словаре
        const validCats = cats.filter(c => c && CATEGORY_LABELS[c]);
        setCategories(['all', ...validCats]);
      } catch (e) {}
      await load('all');
    })();
  }, []);

  useFocusEffect(useCallback(() => { load(activeCategory); }, [activeCategory, load]));

  const onSelectCategory = (cat) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    setLoading(true);
    load(cat);
  };

  const onRefresh = () => { setRefreshing(true); load(activeCategory); };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Фильтр */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => onSelectCategory(cat)}
                activeOpacity={0.7}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {CATEGORY_LABELS[cat] || cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Список */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={S.green} /></View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={S.green} />}
          renderItem={({ item }) => {
            const cs = CATEGORY_STYLE[item.category] || CATEGORY_STYLE.general;
            const hasLabel = item.category && item.category !== 'general';
            
            return (
              <TouchableOpacity
                style={styles.articleCard}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('ArticleDetail', { id: item.id, title: item.title })}
              >
                <View style={[styles.articleIcon, { backgroundColor: cs.color + '15' }]}>
                  <Ionicons name={cs.icon} size={24} color={cs.color} />
                </View>
                <View style={styles.articleContent}>
                  <Text style={styles.articleTitle} numberOfLines={2}>{item.title}</Text>
                  {item.preview ? (
                    <Text style={styles.articlePreview} numberOfLines={2}>{item.preview}</Text>
                  ) : null}
                  
                  {hasLabel ? (
                    <View style={[styles.categoryBadge, { backgroundColor: cs.color + '12' }]}>
                      <Text style={[styles.categoryBadgeText, { color: cs.color }]}>
                        {CATEGORY_LABELS[item.category] || item.category}
                      </Text>
                    </View>
                  ) : null}
                  
                </View>
                <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="newspaper-outline" size={40} color={S.muted} />
              <Text style={styles.empty}>В этой категории пока нет статей</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: S.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Фильтр
  filtersWrapper: { paddingTop: 12, paddingBottom: 8 },
  filtersRow: { paddingHorizontal: 16, alignItems: 'center' },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: S.card, borderWidth: 1, borderColor: S.border,
    marginRight: 8,
    ...Platform.select({
      web: { cursor: 'pointer' },
    })
  },
  chipActive: { backgroundColor: S.green, borderColor: S.green },
  chipText: { fontSize: 13, fontWeight: '600', color: S.secondary },
  chipTextActive: { color: '#FFF' },
  
  // Список карточек
  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  articleCard: {
    flexDirection: 'row', 
    alignItems: 'center',
    backgroundColor: S.card, 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 12,
    // Тени для красоты
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    ...Platform.select({
      web: { cursor: 'pointer' },
    })
  },
  articleIcon: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', 
    marginRight: 14,
  },
  articleContent: { flex: 1, paddingRight: 8 },
  articleTitle: { fontSize: 16, fontWeight: '700', color: S.text, marginBottom: 4, lineHeight: 22 },
  articlePreview: { fontSize: 13, color: S.secondary, lineHeight: 18 },
  categoryBadge: {
    alignSelf: 'flex-start', marginTop: 8,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  categoryBadgeText: { fontSize: 11, fontWeight: '700' },
  
  // Пустое состояние
  emptyWrap: { alignItems: 'center', marginTop: 60, paddingHorizontal: 32 },
  empty: { marginTop: 12, fontSize: 14, color: S.muted, textAlign: 'center', fontStyle: 'italic' },
});