import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useFocusEffect } from '@react-navigation/native';
import { listArticles, listArticleCategories } from '../api/requests';
import { COLORS, SHADOWS } from '../theme';

const CATEGORY_LABELS = {
  all: 'Все',
  health: 'Здоровье',
  psychology: 'Психология',
  stories: 'Истории',
  family: 'Семье',
  general: 'Общее',
};

export default function ArticlesAllScreen({ navigation }) {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(['all']);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (category = activeCategory) => {
    try {
      const data = await listArticles(
        category === 'all' ? {} : { category }
      );
      setArticles(data);
    } catch (e) {
      console.log('articles error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory]);

  // Первая загрузка: категории + статьи
  useEffect(() => {
    (async () => {
      try {
        const cats = await listArticleCategories();
        setCategories(['all', ...cats]);
      } catch (e) {
        // если категории не пришли — остаётся только «Все»
      }
      await load('all');
    })();
  }, []);

  // Перезагрузка при возврате на экран (например, после чтения статьи)
  useFocusEffect(
    useCallback(() => {
      load(activeCategory);
    }, [activeCategory, load])
  );

  const onSelectCategory = (cat) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    setLoading(true);
    load(cat);
  };

  const onRefresh = () => {
    setRefreshing(true);
    load(activeCategory);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* ==================== ФИЛЬТР ==================== */}
      <View style={styles.filtersWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
        >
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

      {/* ==================== СПИСОК ==================== */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.articleCard}
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate('ArticleDetail', {
                  id: item.id,
                  title: item.title,
                })
              }
            >
              <BlurView intensity={40} tint="light" style={styles.articleBlur}>
                <View style={styles.articleIcon}>
                  <Ionicons
                    name="newspaper-outline"
                    size={22}
                    color={COLORS.accentPurple}
                  />
                </View>

                <View style={styles.articleContent}>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {item.preview ? (
                    <Text style={styles.articlePreview} numberOfLines={2}>
                      {item.preview}
                    </Text>
                  ) : null}
                  {item.category && item.category !== 'general' ? (
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryBadgeText}>
                        {CATEGORY_LABELS[item.category] || item.category}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
              </BlurView>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="newspaper-outline" size={40} color={COLORS.textMuted} />
              <Text style={styles.empty}>
                В этой категории пока нет статей
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // ==================== ФИЛЬТР ====================
  // Обёртка БЕЗ flex: 1 — занимает только высоту контента
  filtersWrapper: {
    paddingTop: 8,
    paddingBottom: 4,
  },
  filtersRow: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: 8,
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  chipActive: {
    backgroundColor: COLORS.accentPurple,
    borderColor: COLORS.accentPurple,
    ...SHADOWS.button,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    flexShrink: 0,
  },
  chipTextActive: { color: '#FFF' },

  // ==================== СПИСОК ====================
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 32,
  },
  articleCard: {
    marginBottom: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  articleBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 16,
  },
  articleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(102,126,234,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  articleContent: { flex: 1, paddingRight: 8 },
  articleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  articlePreview: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(102,126,234,0.1)',
  },
  categoryBadgeText: {
    fontSize: 10,
    color: COLORS.accentPurple,
    fontWeight: '600',
  },

  // ==================== ПУСТО ====================
  emptyWrap: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 32,
  },
  empty: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});