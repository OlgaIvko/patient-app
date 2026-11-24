import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  SafeAreaView, TouchableOpacity, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import apiClient from '../api/client';

const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  muted: '#9CA3AF',
  border: '#E5E7EB',
  green: '#21A038',
  greenDark: '#1E8E32',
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
        <ActivityIndicator style={{ flex: 1 }} color={S.green} size="large" />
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
          <Ionicons name="calendar-outline" size={14} color={S.secondary} />
          <Text style={styles.meta}>
            {new Date(article.createdAt).toLocaleDateString('ru-RU', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </Text>
          <TouchableOpacity onPress={share} style={styles.shareBtn} activeOpacity={0.7}>
            <Ionicons name="share-outline" size={18} color={S.secondary} />
          </TouchableOpacity>
        </View>

        {article.preview ? (
          <View style={styles.previewCard}>
            <Text style={styles.preview}>{article.preview}</Text>
          </View>
        ) : null}

        <Text style={styles.body}>{article.body}</Text>

        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle-outline" size={20} color={S.secondary} />
          <Text style={styles.disclaimerText}>
            Имеются противопоказания. Необходима консультация специалиста.
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Sos')}
          activeOpacity={0.85}
          style={styles.sosWrapper}
        >
          <LinearGradient colors={[S.green, S.greenDark]} style={styles.sosButton}>
            <Ionicons name="call" size={20} color="#FFF" />
            <Text style={styles.sosText}>Вызвать врача</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: S.bg },
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', color: S.text, letterSpacing: -0.3, lineHeight: 32, marginBottom: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  meta: { fontSize: 13, color: S.secondary, marginLeft: 6, flex: 1 },
  shareBtn: { padding: 6 },
  previewCard: { backgroundColor: S.card, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: S.border },
  preview: { fontSize: 16, lineHeight: 24, color: '#374151', fontWeight: '500' },
  body: { fontSize: 16, lineHeight: 26, color: S.text, letterSpacing: -0.1, marginBottom: 20 },
  disclaimerBox: { flexDirection: 'row', backgroundColor: S.card, borderRadius: 12, padding: 14, marginTop: 8, marginBottom: 20, gap: 10, borderWidth: 1, borderColor: S.border },
  disclaimerText: { flex: 1, fontSize: 12, color: S.secondary, lineHeight: 18 },
  sosWrapper: { borderRadius: 30, overflow: 'hidden' },
  sosButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
  sosText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  error: { textAlign: 'center', color: S.secondary, marginTop: 40 },
});