import React from 'react';
import {
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

const ARTICLES = [
  {
    id: '1',
    title: 'Почему мы',
    text: 'Работаем только с лицензированными клиниками Москвы. Врачи с сертификатами. Скидка 10% через приложение.',
  },
  {
    id: '2',
    title: 'Что такое абстинентный синдром',
    text: 'При отмене алкоголя организм перестраивается. Могут возникнуть дрожь, потливость, тревога. В тяжёлых случаях нужен врач — не «само пройдёт».',
  },
  {
    id: '3',
    title: 'Когда звонить 103',
    text: 'Судороги, спутанность сознания, сильная рвота, боль в груди, температура выше 38°C — немедленно 103/112.',
  },
  {
    id: '4',
    title: 'Как проходит вызов',
    text: 'Вы оставляете адрес и телефон. Диспетчер связывается, уточняет ситуацию и направляет бригаду. Врач приезжает и оценивает состояние на месте.',
  },
];

export default function ArticlesScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={ARTICLES}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            Alert.alert(
              item.title,
              item.text +
                '\n\nИмеются противопоказания. Необходима консультация специалиста.'
            )
          }
        >
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.preview} numberOfLines={2}>
            {item.text}
          </Text>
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
  container: { padding: 16 },
  card: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  preview: { fontSize: 14, color: '#666' },
  disclaimer: {
    marginTop: 16,
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
  },
});