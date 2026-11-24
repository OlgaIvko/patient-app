import React from 'react';
import { FlatList, Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  muted: '#9CA3AF',
  border: '#E5E7EB',
};

const ARTICLES = [
  { id: '1', icon: 'shield-checkmark-outline', color: '#5B8DEF', title: 'Почему мы', text: 'Работаем только с лицензированными клиниками Москвы. Врачи с сертификатами. Скидка 10% через приложение.' },
  { id: '2', icon: 'pulse-outline', color: '#E8A33D', title: 'Что такое абстинентный синдром', text: 'При отмене алкоголя организм перестраивается. Могут возникнуть дрожь, потливость, тревога. В тяжёлых случаях нужен врач — не «само пройдёт».' },
  { id: '3', icon: 'call-outline', color: '#E57373', title: 'Когда звонить 103', text: 'Судороги, спутанность сознания, сильная рвота, боль в груди, температура выше 38°C — немедленно 103/112.' },
  { id: '4', icon: 'car-outline', color: '#5BC0BE', title: 'Как проходит вызов', text: 'Вы оставляете адрес и телефон. Диспетчер связывается, уточняет ситуацию и направляет бригаду. Врач приезжает и оценивает состояние на месте.' },
];

export default function ArticlesScreen() {
  return (
    <FlatList
      style={{ backgroundColor: S.bg }}
      contentContainerStyle={styles.container}
      data={ARTICLES}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} activeOpacity={0.7}>
          <View style={[styles.icon, { backgroundColor: item.color + '15' }]}>
            <Ionicons name={item.icon} size={22} color={item.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.preview} numberOfLines={2}>{item.text}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
        </TouchableOpacity>
      )}
      ListFooterComponent={
        <Text style={styles.disclaimer}>
          Имеются противопоказания. Необходима консультация специалиста.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 32 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: S.card, padding: 14, borderRadius: 16, marginBottom: 10,
    borderWidth: 1, borderColor: S.border,
  },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  title: { fontSize: 15, fontWeight: '700', color: S.text, marginBottom: 2 },
  preview: { fontSize: 12, color: S.secondary, lineHeight: 16 },
  disclaimer: { marginTop: 16, fontSize: 11, color: S.muted, textAlign: 'center' },
});