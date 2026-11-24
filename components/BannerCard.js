// import React, { useEffect, useRef, useState } from 'react';
// import {
//   View, Text, Image, TouchableOpacity, StyleSheet,
//   FlatList, Linking, Platform, useWindowDimensions,
// } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import { BlurView } from 'expo-blur';
// import { Ionicons } from '@expo/vector-icons';
// import { COLORS, SHADOWS } from '../theme';
// import { UPLOAD_URL } from '../api/config';

// const SBER_GREEN = '#21A038';
// const SBER_GREEN_DARK = '#1E8E32';

// function img(path) {
//   if (!path) return null;
//   if (path.startsWith('http')) return path;
//   return `${UPLOAD_URL}${path}`;
// }

// export default function BannerCard({ banners = [], navigation }) {
//   const listRef = useRef(null);
//   const [index, setIndex] = useState(0);
//   const { width } = useWindowDimensions();

//   const CARD_W = Math.min(width, 720) - 32 - 24;
//   const CARD_GAP = 12;

//   useEffect(() => {
//     if (banners.length <= 1) return;
//     const t = setInterval(() => {
//       setIndex((prev) => {
//         const next = (prev + 1) % banners.length;
//         listRef.current?.scrollToIndex({ index: next, animated: true });
//         return next;
//       });
//     }, 5000);
//     return () => clearInterval(t);
//   }, [banners.length]);

//   if (!banners.length) return null;

//   const onPressBanner = (b) => {
//     if (!b || b.actionType === 'none') return;
//     if (b.actionType === 'screen' && b.actionValue) {
//       navigation?.navigate(b.actionValue);
//     } else if (b.actionType === 'phone' && b.actionValue) {
//       const url = Platform.OS === 'ios' ? `telprompt://${b.actionValue}` : `tel:${b.actionValue}`;
//       Linking.openURL(url).catch(() => {});
//     } else if (b.actionType === 'url' && b.actionValue) {
//       Linking.openURL(b.actionValue).catch(() => {});
//     }
//   };

//   return (
//     <View style={styles.wrap}>
//       <FlatList
//         ref={listRef}
//         data={banners}
//         keyExtractor={(i) => String(i.id)}
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         snapToInterval={CARD_W + CARD_GAP}
//         decelerationRate="fast"
//         contentContainerStyle={{ paddingHorizontal: 0 }}
//         getItemLayout={(_, i) => ({
//           length: CARD_W + CARD_GAP,
//           offset: (CARD_W + CARD_GAP) * i,
//           index: i,
//         })}
//         onMomentumScrollEnd={(e) => {
//           const i = Math.round(e.nativeEvent.contentOffset.x / (CARD_W + CARD_GAP));
//           setIndex(i);
//         }}
//         renderItem={({ item }) => {
//           const from = item.gradientFrom && item.gradientFrom !== '#FF6B6B' ? item.gradientFrom : SBER_GREEN;
//           const to = item.gradientTo && item.gradientTo !== '#EE5A24' ? item.gradientTo : SBER_GREEN_DARK;
//           const photo = img(item.imageUrl);

//           return (
//             <TouchableOpacity
//               activeOpacity={0.9}
//               onPress={() => onPressBanner(item)}
//               style={[styles.card, { width: CARD_W, marginRight: CARD_GAP }]}
//             >
//               <BlurView intensity={50} tint="light" style={styles.cardBlur}>
//                 {/* ФОТО СВЕРХУ + плавный переход в белый */}
//                 {photo ? (
//                   <View style={styles.imageWrap}>
//                     <Image source={{ uri: photo }} style={styles.bannerImage} resizeMode="cover" />
//                     <LinearGradient
//                       colors={['transparent', 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.9)']}
//                       locations={[0, 0.75, 1]}
//                       style={styles.imageFade}
//                     />
//                   </View>
//                 ) : null}

//                 {/* Цветная полоса-акцент под фото (или сверху, если фото нет) */}
//                 <LinearGradient
//                   colors={[from, to]}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={styles.accentBar}
//                 />

//                 <View style={styles.cardBody}>
//                   {item.badgeText ? (
//                     <View style={[styles.badge, { backgroundColor: from + '15' }]}>
//                       <Ionicons name="flash" size={11} color={from} />
//                       <Text style={[styles.badgeText, { color: from }]}>{item.badgeText}</Text>
//                     </View>
//                   ) : null}

//                   <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
//                   {item.subtitle ? (
//                     <Text style={styles.subtitle} numberOfLines={2}>{item.subtitle}</Text>
//                   ) : null}

//                   <View style={styles.bottomRow}>
//                     {item.priceText ? (
//                       <View style={[styles.pricePill, { backgroundColor: from + '12' }]}>
//                         <Text style={[styles.priceText, { color: from }]}>{item.priceText}</Text>
//                       </View>
//                     ) : <View />}
//                     {item.actionType !== 'none' ? (
//                       <View style={[styles.arrow, { backgroundColor: from }]}>
//                         <Ionicons name="arrow-forward" size={16} color="#FFF" />
//                       </View>
//                     ) : null}
//                   </View>
//                 </View>
//               </BlurView>
//             </TouchableOpacity>
//           );
//         }}
//       />

//       {banners.length > 1 ? (
//         <View style={styles.dots}>
//           {banners.map((_, i) => (
//             <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
//           ))}
//         </View>
//       ) : null}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   wrap: { marginTop: 14 },
//   card: { borderRadius: 20, overflow: 'hidden', ...SHADOWS.card },
//   cardBlur: {
//     borderRadius: 20,
//     overflow: 'hidden',
//     backgroundColor: '#FFFFFF',
//     borderWidth: 1,
//     borderColor: 'rgba(255,255,255,0.5)',
//   },

//   // Фото сверху с плавным переходом в белый
//   imageWrap: { position: 'relative', width: '100%' },
//   bannerImage: { width: '100%', height: 170 },
//   imageFade: {
//     position: 'absolute',
//     left: 0, right: 0, bottom: 0,
//     height: 50,
//   },

//   accentBar: { height: 4, width: '100%' },
//   cardBody: { padding: 16, paddingTop: 6 },
//   badge: {
//     flexDirection: 'row', alignItems: 'center', gap: 4,
//     alignSelf: 'flex-start',
//     paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10,
//     marginBottom: 8,
//   },
//   badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },
//   title: { fontSize: 18, fontWeight: '800', color: '#1A1A1A', letterSpacing: -0.2 },
//   subtitle: { fontSize: 12, color: '#6B7280', marginTop: 4, lineHeight: 16 },
//   bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
//   pricePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
//   priceText: { fontSize: 14, fontWeight: '800' },
//   arrow: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
//   dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
//   dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E0' },
//   dotActive: { backgroundColor: SBER_GREEN, width: 18 },
// });


import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  FlatList, Linking, Platform, useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme';
import { UPLOAD_URL } from '../api/config';

const SBER_GREEN = '#21A038';
const SBER_GREEN_DARK = '#1E8E32';
const PROMO_COLOR = '#F59E0B'; // Оранжевый для акций

// Безопасная функция для картинок (защита от двойных слешей //)
function img(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = UPLOAD_URL.endsWith('/') ? UPLOAD_URL.slice(0, -1) : UPLOAD_URL;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}

// Простая функция расчета времени
function getTimeLeft(expiresAt) {
  if (!expiresAt) return null;
  const end = new Date(expiresAt).getTime();
  const now = new Date().getTime();
  const diff = end - now;

  if (diff <= 0) return null; // Время вышло

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (days > 0) return `Осталось: ${days} дн. ${hours} ч.`;
  if (hours > 0) return `Осталось: ${hours} ч.`;
  return 'Скоро закончится';
}

export default function BannerCard({ banners = [], navigation }) {
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [now, setNow] = useState(Date.now()); // Для обновления таймера
  const { width } = useWindowDimensions();

  const CARD_W = Math.min(width, 720) - 32 - 24;
  const CARD_GAP = 12;

  // Обновляем таймер каждую минуту (не нагружает телефон)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % banners.length;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;

  const onPressBanner = (b) => {
    if (!b || b.actionType === 'none') return;
    if (b.actionType === 'screen' && b.actionValue) {
      navigation?.navigate(b.actionValue);
    } else if (b.actionType === 'phone' && b.actionValue) {
      const url = Platform.OS === 'ios' ? `telprompt://${b.actionValue}` : `tel:${b.actionValue}`;
      Linking.openURL(url).catch(() => {});
    } else if (b.actionType === 'url' && b.actionValue) {
      Linking.openURL(b.actionValue).catch(() => {});
    }
  };

  return (
    <View style={styles.wrap}>
      <FlatList
        ref={listRef}
        data={banners}
        keyExtractor={(i) => String(i.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + CARD_GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 0 }}
        getItemLayout={(_, i) => ({
          length: CARD_W + CARD_GAP,
          offset: (CARD_W + CARD_GAP) * i,
          index: i,
        })}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / (CARD_W + CARD_GAP));
          setIndex(i);
        }}
        renderItem={({ item }) => {
          const isPromo = !!item.isPromo;
          // Если промо, используем оранжевый градиент, иначе зеленый
          const from = item.gradientFrom && item.gradientFrom !== '#FF6B6B' 
            ? item.gradientFrom 
            : (isPromo ? PROMO_COLOR : SBER_GREEN);
          const to = item.gradientTo && item.gradientTo !== '#EE5A24' 
            ? item.gradientTo 
            : (isPromo ? '#D97706' : SBER_GREEN_DARK);
          
          const photo = img(item.imageUrl);
          const timeLeft = isPromo ? getTimeLeft(item.expiresAt) : null;

          return (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => onPressBanner(item)}
              style={[
                styles.card, 
                { width: CARD_W, marginRight: CARD_GAP },
                isPromo && styles.promoCard // Добавляем красивую тень только для промо
              ]}
            >
              <BlurView intensity={50} tint="light" style={styles.cardBlur}>
                {photo ? (
                  <View style={styles.imageWrap}>
                    <Image source={{ uri: photo }} style={styles.bannerImage} resizeMode="cover" />
                    <LinearGradient
                      colors={['transparent', 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.9)']}
                      locations={[0, 0.75, 1]}
                      style={styles.imageFade}
                    />
                  </View>
                ) : null}

                <LinearGradient
                  colors={[from, to]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.accentBar}
                />

                <View style={styles.cardBody}>
                  {/* Если это промо и есть время, показываем специальный бейдж */}
                  {timeLeft ? (
                    <View style={styles.promoBadge}>
                      <Ionicons name="time-outline" size={12} color="#FFF" />
                      <Text style={styles.promoBadgeText}>{timeLeft}</Text>
                    </View>
                  ) : item.badgeText ? (
                    <View style={[styles.badge, { backgroundColor: from + '15' }]}>
                      <Ionicons name="flash" size={11} color={from} />
                      <Text style={[styles.badgeText, { color: from }]}>{item.badgeText}</Text>
                    </View>
                  ) : null}

                  <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text style={styles.subtitle} numberOfLines={2}>{item.subtitle}</Text>
                  ) : null}

                  <View style={styles.bottomRow}>
                    {item.priceText ? (
                      <View style={[styles.pricePill, { backgroundColor: from + '12' }]}>
                        <Text style={[styles.priceText, { color: from }]}>{item.priceText}</Text>
                      </View>
                    ) : <View />}
                    {item.actionType !== 'none' ? (
                      <View style={[styles.arrow, { backgroundColor: from }]}>
                        <Ionicons name="arrow-forward" size={16} color="#FFF" />
                      </View>
                    ) : null}
                  </View>
                </View>
              </BlurView>
            </TouchableOpacity>
          );
        }}
      />

      {banners.length > 1 ? (
        <View style={styles.dots}>
          {banners.map((b, i) => (
            <View 
              key={i} 
              style={[
                styles.dot, 
                i === index && styles.dotActive,
                i === index && b.isPromo && { backgroundColor: PROMO_COLOR, width: 18 }
              ]} 
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 14 },
  card: { borderRadius: 20, overflow: 'hidden', ...SHADOWS.card },
  // Красивая тень только для промо-баннеров, чтобы они выделялись
  promoCard: {
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cardBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },

  imageWrap: { position: 'relative', width: '100%' },
  bannerImage: { width: '100%', height: 170 },
  imageFade: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 50,
  },

  accentBar: { height: 4, width: '100%' },
  cardBody: { padding: 16, paddingTop: 6 },
  
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10,
    marginBottom: 8,
  },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },

  // Стили для бейджа промо с таймером
  promoBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
    marginBottom: 8,
  },
  promoBadgeText: { fontSize: 11, fontWeight: '800', color: '#FFF', letterSpacing: 0.3 },

  title: { fontSize: 18, fontWeight: '800', color: '#1A1A1A', letterSpacing: -0.2 },
  subtitle: { fontSize: 12, color: '#6B7280', marginTop: 4, lineHeight: 16 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  pricePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  priceText: { fontSize: 14, fontWeight: '800' },
  arrow: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E0' },
  dotActive: { backgroundColor: SBER_GREEN, width: 18 },
});