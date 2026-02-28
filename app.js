import React, { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import AppNavigator from './navigation/AppNavigator';

import { requestNotificationPermission } from './lib/notifications';
import { startEscalationTimer } from './lib/escalationTimer';
import { resetMedicineConfirmation } from './lib/confirmation';

export default function App() {

  useEffect(() => {
    const setup = async () => {
      await requestNotificationPermission();
    };

    setup();

    // 🔔 When notification is RECEIVED (foreground)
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

    // 🔔 When user TAPS notification
    const responseListener =
      Notifications.addNotificationResponseReceivedListener(
        async (response) => {
          const phoneNumber =
            response.notification.request.content.data?.phoneNumber;

          if (phoneNumber) {
            await resetMedicineConfirmation();
            startEscalationTimer(phoneNumber);
          }
        }
      );

    return () => {
      receivedListener.remove();
      responseListener.remove();
    };
  }, []);

  return <AppNavigator />;
}