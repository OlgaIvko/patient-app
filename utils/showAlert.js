import { Alert, Platform } from 'react-native';

export function showAlert(title, message, buttons) {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    if (buttons && buttons.length > 1) {
      const confirmed = window.confirm(text);
      if (confirmed) {
        const okButton = buttons.find((b) => b.style !== 'cancel');
        if (okButton?.onPress) okButton.onPress();
      }
    } else {
      window.alert(text);
      if (buttons?.[0]?.onPress) buttons[0].onPress();
    }
  } else {
    Alert.alert(title, message, buttons);
  }
}
