import { Alert } from 'react-native';
import { isWeb } from './platform';

/** Alert.alert is a no-op on react-native-web, so use the browser's alert there. */
export function showAlert(title, message) {
  if (isWeb && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(message ? `${title}\n\n${message}` : title);
  } else {
    Alert.alert(title, message);
  }
}
