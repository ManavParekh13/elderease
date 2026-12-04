import React from 'react';
import { Text, View } from 'react-native';
import { showAlert } from '../lib/alert';
import { BigButton, Empty, ListRow, Screen, styles, colors } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useReminders } from '../context/ReminderContext';
import { formatTime, isTakenToday, upcomingEvents } from '../lib/schedule';
import { formatDelay } from '../lib/escalationPolicy';
import { notificationsSupported, scheduleTestReminder } from '../lib/notifications';

export default function HomeScreen({ navigation }) {
  const { profile, medicines, events, primaryContact, escalationDelaySeconds, markTaken } = useApp();
  const { startReminder } = useReminders();
  const next = upcomingEvents(events)[0];

  const testReminder = async () => {
    if (notificationsSupported) {
      await scheduleTestReminder(10);
      showAlert('Test reminder', 'A reminder will appear in 10 seconds. Keep the app open to see the escalation.');
    } else {
      startReminder({ name: 'your test medicine' }); // web: no notifications, show the prompt directly
    }
  };

  return (
    <Screen title={`Hello${profile?.name ? `, ${profile.name}` : ''}`}>
      <BigButton title="SOS: call for help" icon="warning" color={colors.danger} onPress={() => navigation.navigate('SOS')} testID="sos" />

      <Text style={styles.sectionTitle}>Today&apos;s medicines</Text>
      {medicines.length === 0 ? <Empty text="No medicines yet. Add them in the Medicines tab." /> : null}
      {medicines.map((m) => {
        const taken = isTakenToday(m);
        return (
          <ListRow key={m.id} icon="medical" title={m.name}
            subtitle={`${formatTime(m.hour, m.minute)}${m.dosage ? ` · ${m.dosage}` : ''}`}
            right={taken ? (
              <Text style={{ color: colors.success, fontWeight: '700', fontSize: 16 }}>Taken ✓</Text>
            ) : (
              <Text accessibilityRole="button" onPress={() => markTaken(m.id)}
                style={{ color: colors.primary, fontWeight: '700', fontSize: 16, padding: 8 }}>
                Mark taken
              </Text>
            )} />
        );
      })}

      <Text style={styles.sectionTitle}>Next appointment</Text>
      {next ? (
        <ListRow icon="calendar" title={next.title} subtitle={`${next.event_date}${next.event_time ? ` · ${String(next.event_time).slice(0, 5)}` : ''}`} />
      ) : (
        <Empty text="No upcoming events." />
      )}

      <Text style={styles.sectionTitle}>Safety net</Text>
      <View>
        <Text style={styles.text}>
          {primaryContact
            ? `If you don't confirm a reminder within ${formatDelay(escalationDelaySeconds)}, ElderEase opens the dialer to call ${primaryContact.name} (only while the app is open).`
            : 'Add an emergency contact so a missed reminder can be escalated.'}
        </Text>
      </View>
      <BigButton title="Try a test reminder" icon="notifications" color="#5B6B7B" onPress={testReminder} testID="test-reminder" />
    </Screen>
  );
}
