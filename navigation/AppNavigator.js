import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Image, View, Text, StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';

import HomeScreen from '../screens/HomeScreen';
import SosScreen from '../screens/SosScreen';
import DoctorsScreen from '../screens/DoctorsScreen';
import DoctorDetailScreen from '../screens/DoctorDetailScreen';
import ClinicScreen from '../screens/ClinicScreen';
import ClinicDetailScreen from '../screens/ClinicDetailScreen';
import VipScreen from '../screens/VipScreen';
import TrackerScreen from '../screens/TrackerScreen';
import ArticlesScreen from '../screens/ArticlesScreen';
import ArticlesAllScreen from '../screens/ArticlesAllScreen';
import ArticleDetailScreen from '../screens/ArticleDetailScreen';
import CabinetScreen from '../screens/CabinetScreen';
import AdminScreen from '../screens/AdminScreen';
import PricesScreen from '../screens/PricesScreen';

const Stack = createNativeStackNavigator();

let logo = null;
try {
  logo = require('../assets/logo.png');
} catch (e) {}

function HeaderLogoTitle() {
  return (
    <View style={styles.headerWrap}>
      {/* Лого — абсолютно в левом углу */}
      <View style={styles.logoPlate}>
        {logo ? (
          <Image source={logo} style={styles.headerLogo} resizeMode="contain" />
        ) : null}
      </View>

      {/* Текст — по центру всей ширины */}
      <View style={styles.centerWrap} pointerEvents="none">
        <Text style={styles.headerTitle}>ДокРядом</Text>
        {/* <Text style={styles.headerTitle2}>АНТИДОЗА</Text> */}
      </View>
    </View>
  );
}

export default function AppNavigator() {
  const navigationRef = useRef(null);

  // Обработка нажатия на push (внутри компонента!)
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.type === 'status_update' && navigationRef.current) {
        navigationRef.current.navigate('Home');
      }
      if (data?.type === 'new_request' && navigationRef.current) {
        navigationRef.current.navigate('Admin');
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff', borderBottomWidth: 0 },
          headerTintColor: '#0A84FF',
          headerTitleStyle: { fontWeight: 'bold' },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerTitle: () => <HeaderLogoTitle />,
            headerTitleAlign: 'left',
          }}
        />
        <Stack.Screen name="Sos" component={SosScreen} options={{ title: 'Вызов врача' }} />
        <Stack.Screen name="Doctors" component={DoctorsScreen} options={{ title: 'Врачи' }} />
        <Stack.Screen name="DoctorDetail" component={DoctorDetailScreen} options={({ route }) => ({ title: route.params?.name || 'Врач' })} />
        <Stack.Screen name="Clinic" component={ClinicScreen} options={{ title: 'Клиники' }} />
        <Stack.Screen name="ClinicDetail" component={ClinicDetailScreen} options={({ route }) => ({ title: route.params?.name || 'Клиника' })} />
        <Stack.Screen name="Vip" component={VipScreen} options={{ title: 'VIP-размещение' }} />
        <Stack.Screen name="Tracker" component={TrackerScreen} options={{ title: 'Дни трезвости' }} />
        <Stack.Screen name="Articles" component={ArticlesScreen} options={{ title: 'Статьи' }} />
        <Stack.Screen name="ArticlesAll" component={ArticlesAllScreen} options={{ title: 'Все статьи' }} />
        <Stack.Screen name="ArticleDetail" component={ArticleDetailScreen} options={({ route }) => ({ title: route.params?.title || 'Статья' })} />
        <Stack.Screen name="Cabinet" component={CabinetScreen} options={{ title: 'Кабинет' }} />
        <Stack.Screen name="Admin" component={AdminScreen} options={{ title: 'Админ-панель' }} />
        <Stack.Screen name="Prices" component={PricesScreen} options={{ title: 'Цены' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    flex: 1,
    justifyContent: 'center',   // текст по центру по горизонтали
    alignItems: 'center',       // и по вертикали
    position: 'relative',       // чтобы лого можно было позиционировать абсолютно
  },

  // Лого — в левом углу, поверх/слева от центра
  logoPlate: {
    position: 'absolute',
    left: -16,                  // компенсирует системный отступ шапки
    top: '-8',
    transform: [{ translateY: -20 }], // половина высоты лого (48/2)
    // backgroundColor: '#FFFFFF',
    borderRadius: 12,
    // padding: 4,
  },
  headerLogo: {
    width: 80,
    height: 80,
    borderRadius: 6,
  },

  // Текст по центру
  centerWrap: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0070C2',
    letterSpacing: 1,
    textAlign: 'center',
  },
  headerTitle2: {
    fontSize: 8,
    fontWeight: '400',
    color: '#0070C2',
    letterSpacing: 1,
    marginTop: 1,
    textAlign: 'center',
  },
});