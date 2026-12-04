import { Platform } from 'react-native';

export const isWeb = Platform.OS === 'web';

// What the web build cannot do. Shown in the app (PlatformNotice) and listed in the README.
export const WEB_LIMITATIONS = [
  'Medicine reminder notifications (scheduled local notifications)',
  'Automatic escalation after a missed reminder (no reminder fires on web)',
  'Calling an emergency contact (the browser has no phone dialer)',
  'Background tasks: on every platform reminders are local notifications, and the escalation timer only runs while the app is open',
];
