// Local scheduled notifications (Android/iOS only; expo-notifications has no web support for these).
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { isWeb } from './platform';

export const notificationsSupported = !isWeb;
const CHANNEL_ID = 'reminders';

export function configureNotifications() {
  if (!notificationsSupported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotificationPermission() {
  if (!notificationsSupported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Medicine reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return Boolean(asked.granted);
}

const reminderContent = (medicine) => ({
  title: `Time for ${medicine.name}`,
  body: medicine.dosage ? `Take ${medicine.dosage}, then tap "I took it".` : 'Tap "I took it" once you have taken it.',
  data: { kind: 'medicine', medicineId: medicine.id, name: medicine.name },
});

/** Repeats every day at the medicine's hour:minute. Returns the notification id (null on web). */
export async function scheduleDailyReminder(medicine) {
  if (!notificationsSupported) return null;
  return Notifications.scheduleNotificationAsync({
    content: reminderContent(medicine),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: medicine.hour,
      minute: medicine.minute,
      channelId: CHANNEL_ID,
    },
  });
}

/** One-off reminder a few seconds from now, to try the reminder -> escalation path. */
export async function scheduleTestReminder(seconds = 10) {
  if (!notificationsSupported) return null;
  return Notifications.scheduleNotificationAsync({
    content: reminderContent({ id: null, name: 'your test medicine', dosage: null }),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, repeats: false, channelId: CHANNEL_ID },
  });
}

export async function cancelReminder(notificationId) {
  if (!notificationsSupported || !notificationId) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

/** Replace every scheduled reminder with one per medicine. Returns { [medicineId]: notificationId }. */
export async function rescheduleAll(medicines) {
  if (!notificationsSupported) return {};
  await Notifications.cancelAllScheduledNotificationsAsync();
  const ids = {};
  for (const m of medicines) ids[m.id] = await scheduleDailyReminder(m);
  return ids;
}

/** Calls onReminder({ medicineId, name }) when a reminder is shown in the foreground or tapped. */
export function addReminderListeners(onReminder) {
  if (!notificationsSupported) return () => {};
  const pick = (n) => {
    const data = n?.request?.content?.data;
    if (data?.kind === 'medicine') onReminder({ medicineId: data.medicineId ?? null, name: data.name });
  };
  const received = Notifications.addNotificationReceivedListener(pick);
  const response = Notifications.addNotificationResponseReceivedListener((r) => pick(r.notification));
  return () => {
    received.remove();
    response.remove();
  };
}
