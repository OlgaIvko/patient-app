import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Image, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
import PhoneSearchScreen from '../screens/PhoneSearchScreen';
import RehabDetailScreen from '../screens/RehabDetailScreen';
import ExpertsVideoScreen from '../screens/ExpertsVideoScreen';
import AllRehabsScreen from '../screens/AllRehabsScreen';
import IconTestScreen from '../screens/IconTestScreen';
const Stack = createNativeStackNavigator();

let logo = null;
try {
  logo = require('../assets/logo-final-v3.png');
} catch (e) {}

function HeaderLogoTitle() {
  return (
    <View style={styles.headerWrap}>
      {logo ? (
        <Image source={logo} style={styles.headerLogo} resizeMode="contain" />
      ) : (
        <View style={styles.logoPlaceholder}>
          <Ionicons name="medical" size={26} color="#FFF" />
        </View>
      )}
      <Text style={styles.headerTitle}>
        <Text style={styles.headerTitleRed}>Док</Text>
        <Text style={styles.headerTitleGreen}>Рядом</Text>
      </Text>
    </View>
  );
}

export default function AppNavigator() {
  const navigationRef = useRef(null);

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
          headerStyle: { backgroundColor: '#F2F3F5', borderBottomWidth: 0 },
          headerTintColor: '#21A038',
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
        <Stack.Screen name="PhoneSearch" component={PhoneSearchScreen} options={{ title: 'Поиск по телефону' }} />
        <Stack.Screen name="RehabDetail" component={RehabDetailScreen} options={({ route }) => ({ title: route.params?.clinic?.name || 'Центр' })} />
          <Stack.Screen name="ExpertsVideo" component={ExpertsVideoScreen} options={{ title: 'Видео от экспертов' }} />
          <Stack.Screen name="AllRehabs" component={AllRehabsScreen} options={{ title: 'Видео' }} />
          <Stack.Screen 
  name="IconTest" 
  component={IconTestScreen} 
  options={{ title: 'Тест иконок' }} 
/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerLogo: {
    width: 44, // Увеличили логотип в шапке
    height: 44,
    borderRadius: 10,
  },
  logoPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#21A038',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerTitleRed: {
    color: '#E53935', // Красивый красный
  },
  headerTitleGreen: {
    color: '#21A038', // Наш зеленый
  },
});
