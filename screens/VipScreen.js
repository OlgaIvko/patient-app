import React, { useRef, useEffect } from 'react';
import {
  ScrollView, View, Text, StyleSheet, TouchableOpacity, Linking, Animated, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const PHONE_DISPLAY = '+7 (499) 217-97-80';
const PHONE_TEL = 'tel:+74992179780';

// Палитра Сбера
const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  border: '#F3F4F6',
  green: '#21A038',
  greenDark: '#1E8E32',
};

const FEATURES = [
  { iconSet: 'ion', iconName: 'bed-outline', title: 'Одноместная палата повышенной комфортности', desc: 'Отдельная комната — без соседей, с личным пространством' },
  { iconSet: 'mci', iconName: 'silverware-fork-knife', title: 'Индивидуальное питание', desc: 'Меню с учётом предпочтений и состояния здоровья' },
  { iconSet: 'ion', iconName: 'medkit-outline', title: 'Круглосуточное наблюдение персонала', desc: 'Медик рядом 24/7 — без ожидания и дежурств по расписанию' },
  { iconSet: 'ion', iconName: 'tv-outline', title: 'Телевизор, Wi-Fi, кондиционер', desc: 'Всё для комфорта: связь, отдых, климат-контроль' },
  { iconSet: 'ion', iconName: 'volume-mute-outline', title: 'Тишина и приватность', desc: 'Личное пространство, куда не заходят без стука' },
];

export default function VipScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleCall = () => Linking.openURL(PHONE_TEL);

  const renderIcon = (feature, size = 22) => {
    const color = S.green;
    if (feature.iconSet === 'mci') {
      return <MaterialCommunityIcons name={feature.iconName} size={size} color={color} />;
    }
    return <Ionicons name={feature.iconName} size={size} color={color} />;
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* HERO */}
      <Animated.View style={[styles.heroCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.title}>VIP-размещение</Text>
        <Text style={styles.subtitle}>Повышенный комфорт на время восстановления в клинике-партнёре</Text>
      </Animated.View>

      {/* СПИСОК ФИЧ */}
      <View style={styles.list}>
        {FEATURES.map((f, i) => (
          <Animated.View key={i} style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.cardIconWrap}>{renderIcon(f)}</View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{f.title}</Text>
              <Text style={styles.cardDesc}>{f.desc}</Text>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* БОНУС */}
      <View style={styles.discountBlock}>
        <View style={styles.discountIconWrap}>
          <Ionicons name="pricetag-outline" size={20} color={S.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.discountTitle}>Скидка 10% через приложение</Text>
          <Text style={styles.discountText}>Действует и на VIP-размещение. Скажите менеджеру, что вы из приложения.</Text>
        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity style={styles.cta} onPress={handleCall} activeOpacity={0.85}>
        <View style={styles.ctaIconWrap}>
          <Ionicons name="call" size={20} color="#FFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.ctaLabel}>Уточнить у специалиста</Text>
          <Text style={styles.ctaPhone}>{PHONE_DISPLAY}</Text>
        </View>
        <Ionicons name="arrow-forward" size={20} color="rgba(255,255,255,0.6)" />
      </TouchableOpacity>

      <Text style={styles.note}>
        Стоимость и доступность уточняйте в клинике.{'\n'}Анонимно. Без осуждения.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: S.bg },
  container: { padding: 16, paddingBottom: 40 },

  heroCard: {
    backgroundColor: S.card, borderRadius: 20, padding: 20, marginBottom: 20,
    borderWidth: 1, borderColor: S.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  title: { fontSize: 24, fontWeight: '800', color: S.text, letterSpacing: -0.4, marginBottom: 8 },
  subtitle: { fontSize: 14, lineHeight: 21, color: S.secondary },

  list: { gap: 12, marginBottom: 20 },
  card: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: S.card, borderRadius: 16, padding: 16, gap: 14,
    borderWidth: 1, borderColor: S.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: S.green + '15', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: S.text, lineHeight: 21, marginBottom: 4 },
  cardDesc: { fontSize: 13, lineHeight: 19, color: S.secondary },

  discountBlock: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, backgroundColor: S.card, borderRadius: 16,
    borderWidth: 1, borderColor: S.border, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  discountIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: S.green + '15', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  discountTitle: { fontSize: 14, fontWeight: '700', color: S.text, marginBottom: 3 },
  discountText: { fontSize: 12, lineHeight: 17, color: S.secondary },

  cta: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, backgroundColor: S.green, borderRadius: 20, marginBottom: 20,
    shadowColor: S.green, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  ctaIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  ctaLabel: { fontSize: 12, fontWeight: '500', color: 'rgba(255,255,255,0.8)', marginBottom: 2 },
  ctaPhone: { fontSize: 17, fontWeight: '800', color: '#FFF', letterSpacing: 0.3 },

  note: { fontSize: 12, lineHeight: 18, color: S.secondary, textAlign: 'center', fontStyle: 'italic', paddingHorizontal: 12 },
});
