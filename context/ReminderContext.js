// Runs the reminder -> escalation flow while the app is open:
// 1. a medicine reminder notification arrives (or is tapped), or the user starts a test;
// 2. a full-screen prompt asks "Did you take it?" and a timer starts (per-user delay);
// 3. "I took it" marks the medicine taken and cancels the timer;
// 4. if the timer runs out, the phone dialer opens with the primary emergency contact's number.
// JS timers do not run while the app is closed, so escalation only happens if the app is open.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from './AppContext';
import { createEscalation, formatDelay } from '../lib/escalationPolicy';
import { addReminderListeners } from '../lib/notifications';
import { openDialer } from '../lib/call';
import { showAlert } from '../lib/alert';

const ReminderContext = createContext(null);
export const useReminders = () => useContext(ReminderContext);

export function ReminderProvider({ children, dialer = openDialer, timers = globalThis }) {
  const { primaryContact, escalationDelaySeconds, markTaken } = useApp();
  const [active, setActive] = useState(null); // { medicineId, name, dueAt }
  const [now, setNow] = useState(Date.now());
  const [lastOutcome, setLastOutcome] = useState(null);

  const escalateRef = useRef(null);
  escalateRef.current = async (phone, context) => {
    setActive(null);
    const result = await dialer(phone);
    setLastOutcome({ kind: 'escalated', name: context?.name, phone, dialerOpened: result.opened });
    if (!result.opened) {
      showAlert(
        'Missed reminder',
        `No confirmation for ${context?.name ?? 'your medicine'}. Please call ${phone}.` +
          (result.reason === 'web' ? ' (Calling is not available in the web demo.)' : ''),
      );
    }
  };

  const escalation = useMemo(
    () => createEscalation({ onEscalate: (phone, ctx) => escalateRef.current(phone, ctx), timers }),
    [timers],
  );

  const startReminder = useCallback(
    ({ medicineId = null, name = 'your medicine' } = {}) => {
      const res = escalation.start({
        phone: primaryContact?.phone,
        delaySeconds: escalationDelaySeconds,
        context: { medicineId, name },
      });
      setActive({ medicineId, name, dueAt: res.started ? escalation.dueAt() : null, noContact: !res.started });
      return res;
    },
    [escalation, primaryContact, escalationDelaySeconds],
  );

  const confirmTaken = useCallback(async () => {
    escalation.cancel();
    const current = active;
    setActive(null);
    setLastOutcome({ kind: 'confirmed', name: current?.name });
    if (current?.medicineId) await markTaken(current.medicineId);
  }, [escalation, active, markTaken]);

  useEffect(() => addReminderListeners(startReminder), [startReminder]);
  useEffect(() => () => escalation.cancel(), [escalation]);

  // countdown display
  useEffect(() => {
    if (!active?.dueAt) return undefined;
    const id = timers.setInterval(() => setNow(Date.now()), 1000);
    return () => timers.clearInterval(id);
  }, [active, timers]);

  const secondsLeft = active?.dueAt ? Math.max(0, Math.ceil((active.dueAt - now) / 1000)) : null;

  return (
    <ReminderContext.Provider value={{ startReminder, confirmTaken, active, lastOutcome }}>
      {children}
      <Modal visible={Boolean(active)} animationType="fade" transparent onRequestClose={() => {}}>
        <View style={styles.backdrop}>
          <View style={styles.card} accessibilityRole="alert">
            <Text style={styles.title}>Time for {active?.name}</Text>
            {active?.noContact ? (
              <Text style={styles.body}>
                No emergency contact is saved, so nobody will be called if you miss this. Add one in Contacts.
              </Text>
            ) : (
              <Text style={styles.body} testID="escalation-countdown">
                If you don&apos;t confirm, {primaryContact?.name ?? 'your contact'} will be called in{' '}
                {secondsLeft !== null ? formatCountdown(secondsLeft) : formatDelay(escalationDelaySeconds)}.
              </Text>
            )}
            <TouchableOpacity style={styles.button} onPress={confirmTaken} accessibilityRole="button">
              <Text style={styles.buttonText}>I took it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ReminderContext.Provider>
  );
}

function formatCountdown(s) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 24 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 12 },
  body: { fontSize: 18, color: '#333', marginBottom: 24, lineHeight: 26 },
  button: { backgroundColor: '#27AE60', borderRadius: 14, paddingVertical: 20, alignItems: 'center' },
  buttonText: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
});
