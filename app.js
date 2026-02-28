import React, { useEffect } from 'react';
import { View, Button } from 'react-native';
import * as Notifications from 'expo-notifications';

import { requestNotificationPermission } from './lib/notifications';
import { startEscalationTimer } from './lib/escalationTimer';
import { resetMedicineConfirmation, markMedicineTaken } from './lib/confirmation';

export default function App() {

  useEffect(() => {
    requestNotificationPermission();

    const subscription = Notifications.addNotificationReceivedListener(
      async (notification) => {
        const phoneNumber = notification.request.content.data.phoneNumber;
        await resetMedicineConfirmation();
        startEscalationTimer(phoneNumber);
      }
    );

    return () => subscription.remove();
  }, []);

  return (
    <View style={{ marginTop: 100 }}>
      <Button
        title="Mark Medicine Taken"
        onPress={markMedicineTaken}
      />
    </View>
  );
}