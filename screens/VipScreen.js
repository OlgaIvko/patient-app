import React, { useRef, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const PHONE_DISPLAY = '+7 (499) 217-97-80';
const PHONE_TEL = 'tel:+74992179780';

const FEATURES = [
  {
    iconSet: 'ion',
    iconName: 'bed-outline',
    title: 'Одноместная палата повышенной комфортности',
    desc: 'Отдельная комната — без соседей, с личным пространством',
  },
  {
    iconSet: 'mci',
    iconName: 'silverware-fork-knife',
    title: 'Индивидуальное питание',
    desc: 'Меню с учётом предпочтений и состояния здоровья',
  },
  {
    iconSet: 'ion',
    iconName: 'medkit-outline',
    title: 'Круглосуточное наблюдение персонала',
    desc: 'Медик рядом 24/7 — без ожидания и дежурств по расписанию',
  },
  {
    iconSet: 'ion',
    iconName: 'tv-outline',
    title: 'Телевизор, Wi-Fi, кондиционер',
    desc: 'Всё для комфорта: связь, отдых, климат-контроль',
  },
  {
    iconSet: 'ion',
    iconName: 'volume-mute-outline',
    title: 'Тишина и приватность',
    desc: 'Личное пространство, куда не заходят без стука',
  },
];

export default function VipScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleCall = () => {
    Linking.openURL(PHONE_TEL);
  };

  const renderIcon = (feature, size = 22, color = '#5B5BD6') => {
    if (feature.iconSet === 'mci') {
      return (
        <MaterialCommunityIcons
          name={feature.iconName}
          size={size}
          color={color}
        />
      );
    }
    return <Ionicons name={feature.iconName} size={size} color={color} />;
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* HERO */}
<Animated.View
  style={[
    styles.heroCard,
    { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
  ]}
>
  <Text style={styles.title}>VIP-размещение</Text>
  <Text style={styles.subtitle}>
    Повышенный комфорт на время восстановления в клинике-партнёре
  </Text>
</Animated.View>

      {/* СПИСОК ФИЧ */}
      <View style={styles.list}>
        {FEATURES.map((f, i) => (
          <Animated.View
            key={i}
            style={[
              styles.card,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: Animated.multiply(
                      slideAnim,
                      new Animated.Value(1 + i * 0.1)
                    ),
                  },
                ],
              },
            ]}
          >
            <View style={styles.cardIconWrap}>{renderIcon(f)}</View>

            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{f.title}</Text>
              <Text style={styles.cardDesc}>{f.desc}</Text>
            </View>
          </Animated.View>
        ))}
      </View>

      {/* БОНУС — СКИДКА */}
      <View style={styles.discountBlock}>
        <View style={styles.discountIconWrap}>
          <Ionicons name="pricetag-outline" size={20} color="#0E9F6E" />
        </View>
        <View style={styles.discountBody}>
          <Text style={styles.discountTitle}>Скидка 10% через приложение</Text>
          <Text style={styles.discountText}>
            Действует и на VIP-размещение. Скажите менеджеру, что вы из
            приложения — применим сразу.
          </Text>
        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={styles.cta}
        onPress={handleCall}
        activeOpacity={0.85}
      >
        <View style={styles.ctaIconWrap}>
          <Ionicons name="call" size={20} color="#FFFFFF" />
        </View>
        <View style={styles.ctaBody}>
          <Text style={styles.ctaLabel}>Уточнить у специалиста</Text>
          <Text style={styles.ctaPhone}>{PHONE_DISPLAY}</Text>
        </View>
        <Ionicons
          name="arrow-forward"
          size={20}
          color="rgba(255,255,255,0.6)"
        />
      </TouchableOpacity>

      {/* NOTE */}
      <Text style={styles.note}>
        Стоимость и доступность уточняйте в клинике.{'\n'}
        Анонимно. Без осуждения.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  container: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 32 : 20,
    paddingBottom: 48,
  },

  /* HERO */
heroCard: {
  backgroundColor: '#FFFFFF',
  borderRadius: 18,
  padding: 20,
  marginBottom: 20,
  borderWidth: 1,
  borderColor: '#EBEDF2',
  shadowColor: '#1A1D29',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 3,
},
title: {
  fontSize: 24,
  fontWeight: '800',
  color: '#1A1D29',
  letterSpacing: -0.4,
  marginBottom: 8,
},
subtitle: {
  fontSize: 14,
  lineHeight: 21,
  color: '#6B6F7E',
},
  crownBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFF9EC',
    borderWidth: 2,
    borderColor: '#F0D68A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#D4A017',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1D29',
    letterSpacing: -0.5,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#6B6F7E',
    textAlign: 'center',
    maxWidth: 300,
  },

  /* СПИСОК */
  list: {
    gap: 12,
    marginBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: '#EBEDF2',
    shadowColor: '#1A1D29',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F0F0FE',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1D29',
    lineHeight: 21,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: '#6B6F7E',
  },

  /* БОНУС */
  discountBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    backgroundColor: '#EEF9F3',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C8EBD9',
    marginBottom: 20,
  },
  discountIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    borderWidth: 1,
    borderColor: '#C8EBD9',
  },
  discountBody: {
    flex: 1,
  },
  discountTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1D29',
    marginBottom: 3,
  },
  discountText: {
    fontSize: 12,
    lineHeight: 17,
    color: '#4F5566',
  },

  /* CTA */
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    backgroundColor: '#1A1D29',
    borderRadius: 18,
    marginBottom: 20,
    shadowColor: '#1A1D29',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  ctaIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  ctaBody: {
    flex: 1,
  },
  ctaLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 2,
  },
  ctaPhone: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  /* NOTE */
  note: {
    fontSize: 12,
    lineHeight: 18,
    color: '#9297A8',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 12,
  },
});