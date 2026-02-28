import React, { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import AppNavigator from './navigation/AppNavigator';
import { UserProvider } from './context/UserContext';

import { requestNotificationPermission } from './lib/notifications';
import { startEscalationTimer } from './lib/escalationTimer';
import { resetMedicineConfirmation } from './lib/confirmation';

export default function App() {

  useEffect(() => {
    requestNotificationPermission();

    const receivedListener =
      Notifications.addNotificationReceivedListener(
        async (notification) => {
          const phoneNumber =
            notification.request.content.data?.phoneNumber;

          if (phoneNumber) {
            await resetMedicineConfirmation();
            startEscalationTimer(phoneNumber);
          }
        }
      );

    return () => receivedListener.remove();
  }, []);

  return (
    <UserProvider>
      <AppNavigator />
    </UserProvider>
  );
}