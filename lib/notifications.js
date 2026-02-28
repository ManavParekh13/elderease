import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const requestNotificationPermission = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    alert('Notification permission required');
  }
};

export const scheduleMedicineReminder = async (
  hour,
  minute,
  medicineName,
  phoneNumber
) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Medicine Reminder",
      body: `Time to take ${medicineName}`,
      data: { phoneNumber },
    },
    trigger: {
      hour,
      minute,
      repeats: true,
    },
  });
};