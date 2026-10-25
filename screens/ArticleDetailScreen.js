import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  SafeAreaView, Platform, TouchableOpacity, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';

const C = {
  bg: '#ffffff',
  text: '#000000',
  secondary: '#8e8e93',
  accent: '#007aff',
};

export default function ArticleDetailScreen({ route, navigation }) {
  const { id, title } = route.params;
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (e) {
        console.log('article error', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const share = async () => {
    if (!article) return;
    await Share.share({ message: `${article.title}\n\n${article.body}` });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} color={C.secondary} />
      </SafeAreaView>
    );
  }

  if (!article) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Статья не найдена</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{article.title}</Text>

        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={14} color={C.secondary} />
          <Text style={styles.meta}>
            {new Date(article.createdAt).toLocaleDateString('ru-RU', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </Text>
          <TouchableOpacity onPress={share} style={styles.shareBtn}>
            <Ionicons name="share-outline" size={18} color={C.accent} />
          </TouchableOpacity>
        </View>

        {article.preview ? (
          <Text style={styles.preview}>{article.preview}</Text>
        ) : null}

        <View style={styles.divider} />

        <Text style={styles.body}>{article.body}</Text>

        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle-outline" size={20} color={C.secondary} />
          <Text style={styles.disclaimerText}>
            Имеются противопоказания. Необходима консультация специалиста.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.sosButton}
          onPress={() => navigation.navigate('Sos')}
          activeOpacity={0.8}
        >
          <Ionicons name="call" size={20} color="#fff" />
          <Text style={styles.sosText}>Вызвать врача</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { padding: 20, paddingBottom: 40 },

  title: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    fontSize: 30, fontWeight: '700', letterSpacing: 0.35,
    color: C.text, marginBottom: 12, lineHeight: 36,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  meta: { fontSize: 13, color: C.secondary, marginLeft: 6, flex: 1 },
  shareBtn: { padding: 4 },

  preview: {
    fontSize: 18, lineHeight: 26, color: '#3c3c43',
    fontWeight: '500', marginBottom: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth, backgroundColor: '#e5e5ea', marginBottom: 16,
  },
  body: { fontSize: 17, lineHeight: 26, color: C.text, letterSpacing: -0.2 },

  disclaimerBox: {
    flexDirection: 'row', backgroundColor: '#f2f2f7',
    borderRadius: 12, padding: 14, marginTop: 28, gap: 10,
  },
  disclaimerText: { flex: 1, fontSize: 13, color: C.secondary, lineHeight: 19 },

  sosButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#ff3b30', borderRadius: 16, paddingVertical: 16,
    marginTop: 28, gap: 8,
  },
  sosText: { color: '#fff', fontSize: 17, fontWeight: '600', marginLeft: 8 },

  error: { textAlign: 'center', color: C.secondary, marginTop: 40 },
});