import { Platform, Linking } from 'react-native';

export function callNumber(phone) {
  if (Platform.OS === 'web') {
    window.location.href = `tel:${phone}`;
  } else {
    Linking.openURL(`tel:${phone}`);
  }
}