import * as Notifications from 'expo-notifications';

export async function scheduleMedicineReminder(phoneNumber) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Medicine Reminder",
      body: "Please take your medicine.",
      data: { phoneNumber },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10, // for testing
      repeats: false,
    },
  });
}