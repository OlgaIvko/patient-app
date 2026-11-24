import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function IconTestScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🔍 ДИАГНОСТИКА ИКОНОК</Text>

      {/* ТЕСТ 1: Обычный Ionicons */}
      <Text style={styles.label}>Тест 1: Обычный Ionicons</Text>
      <View style={styles.testBox}>
        <Ionicons name="heart" size={40} color="red" />
        <Text>Должно быть красное сердце ❤️</Text>
      </View>

      {/* ТЕСТ 2: Ionicons с явным fontFamily */}
      <Text style={styles.label}>Тест 2: Ionicons с явным шрифтом</Text>
      <View style={styles.testBox}>
        <Ionicons name="star" size={40} color="gold" />
        <Text>Должна быть золотая звезда ⭐</Text>
      </View>

      {/* ТЕСТ 3: Очень большая иконка */}
      <Text style={styles.label}>Тест 3: Огромная иконка (100px)</Text>
      <View style={styles.testBox}>
        <Ionicons name="checkmark-circle" size={100} color="green" />
        <Text>Должна быть огромная зелёная галочка ✅</Text>
      </View>

      {/* ТЕСТ 4: Иконка на белом фоне */}
      <Text style={styles.label}>Тест 4: Иконка на белом фоне</Text>
      <View style={[styles.testBox, { backgroundColor: 'white' }]}>
        <Ionicons name="alert-circle" size={50} color="black" />
        <Text>Должен быть чёрный восклицательный знак</Text>
      </View>

      {/* ТЕСТ 5: Эмодзи для сравнения */}
      <Text style={styles.label}>Тест 5: Эмодзи (для сравнения)</Text>
      <View style={styles.testBox}>
        <Text style={{ fontSize: 40 }}>🏥 ⚕️ 📞 💊</Text>
        <Text>Это эмодзи — они должны быть видны</Text>
      </View>

      {/* ТЕСТ 6: Проверка имени шрифта */}
      <Text style={styles.label}>Тест 6: Текст шрифтом Ionicons</Text>
      <View style={styles.testBox}>
        <Text style={{ fontFamily: 'Ionicons', fontSize: 40, color: 'blue' }}>
          
        </Text>
        <Text>Если видите квадрат — шрифт не загружен</Text>
      </View>

      <Text style={styles.info}>
        📸 Сделайте скриншот этого экрана и пришлите мне.{'\n'}
        Я увижу, какие иконки отрисовываются, а какие — нет, и пойму реальную причину.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, backgroundColor: '#f0f0f0' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 4 },
  testBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: 8,
  },
  info: {
    marginTop: 30,
    padding: 16,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    fontSize: 14,
  },
});