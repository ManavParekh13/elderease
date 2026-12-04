import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigation/AppNavigator';
import { AppProvider } from './context/AppContext';
import { ReminderProvider } from './context/ReminderContext';
import { configureNotifications, requestNotificationPermission } from './lib/notifications';

configureNotifications();
requestNotificationPermission().catch(() => {});

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ReminderProvider>
          <AppNavigator />
        </ReminderProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
