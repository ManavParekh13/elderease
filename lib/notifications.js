import * as Notifications from 'expo-notifications';

/**
 * Request notification permission
 */
export const requestNotificationPermission = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    alert('Notification permission is required');
  }
};

/**
 * Schedule medicine reminder
 */
export const scheduleMedicineReminder = async (
  medicineName,
  time,
  phoneNumber
) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Medicine Reminder 💊',
      body: `Time to take ${medicineName}`,
      data: {
        phoneNumber: phoneNumber,
      },
    },
    trigger: {
      hour: time.getHours(),
      minute: time.getMinutes(),
      repeats: true,
    },
  });
};