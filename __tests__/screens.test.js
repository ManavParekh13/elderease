import React from 'react';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import MedicinesScreen, { validateMedicine } from '../screens/MedicinesScreen';
import EventsScreen, { validateEvent } from '../screens/EventsScreen';
import ContactsScreen from '../screens/ContactsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SOSScreen from '../screens/SOSScreen';
import { makeApp, renderWithApp } from './testUtils';

describe('MedicinesScreen', () => {
  test('happy path: adds a medicine with a parsed time', async () => {
    const { app } = await renderWithApp(<MedicinesScreen />);
    await fireEvent.press(screen.getByTestId('add-medicine'));
    await fireEvent.changeText(screen.getByTestId('medicine-name'), 'Metformin');
    await fireEvent.changeText(screen.getByTestId('medicine-time'), '8:30 PM');
    await fireEvent.changeText(screen.getByLabelText('Dosage'), '500mg');
    await fireEvent.press(screen.getByTestId('save-medicine'));
    expect(app.addMedicine).toHaveBeenCalledWith({ name: 'Metformin', dosage: '500mg', hour: 20, minute: 30 });
  });

  test('error path: invalid time is rejected before saving', async () => {
    const { app } = await renderWithApp(<MedicinesScreen />);
    await fireEvent.press(screen.getByTestId('add-medicine'));
    await fireEvent.changeText(screen.getByTestId('medicine-name'), 'Metformin');
    await fireEvent.changeText(screen.getByTestId('medicine-time'), '25:00');
    await fireEvent.press(screen.getByTestId('save-medicine'));
    expect(screen.getByText('Enter a time like 8:00 AM or 20:30.')).toBeTruthy();
    expect(app.addMedicine).not.toHaveBeenCalled();
  });

  test('error path: a failed save shows the server error', async () => {
    const app = makeApp({ addMedicine: jest.fn(async () => { throw new Error('Network request failed'); }) });
    await renderWithApp(<MedicinesScreen />, app);
    await fireEvent.press(screen.getByTestId('add-medicine'));
    await fireEvent.changeText(screen.getByTestId('medicine-name'), 'Metformin');
    await fireEvent.changeText(screen.getByTestId('medicine-time'), '8:00');
    await fireEvent.press(screen.getByTestId('save-medicine'));
    expect(screen.getByText('Network request failed')).toBeTruthy();
  });

  test('lists medicines and deletes one', async () => {
    const app = makeApp({ medicines: [{ id: 'm1', name: 'Ecosprin', hour: 8, minute: 0, dosage: '75mg' }] });
    await renderWithApp(<MedicinesScreen />, app);
    expect(screen.getByText('8:00 AM daily · 75mg')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Delete Ecosprin'));
    expect(app.removeMedicine).toHaveBeenCalledWith('m1');
  });

  test('validateMedicine', () => {
    expect(validateMedicine({ name: ' ', time: '8:00' }).error).toMatch(/name/);
    expect(validateMedicine({ name: 'A', time: '7 am', dosage: '' }).value).toMatchObject({ hour: 7, minute: 0 });
  });
});

test('validateEvent normalises date and optional time', () => {
  expect(validateEvent({ title: 'Doctor', date: '2026-12-20', time: '4:00 PM' }).value)
    .toEqual({ title: 'Doctor', eventDate: '2026-12-20', eventTime: '16:00' });
  expect(validateEvent({ title: 'Doctor', date: '2026-12-20', time: '' }).value.eventTime).toBeNull();
  expect(validateEvent({ title: 'Doctor', date: '20 Dec', time: '' }).error).toMatch(/YYYY-MM-DD/);
  expect(validateEvent({ title: '', date: '2026-12-20', time: '' }).error).toMatch(/title/);
});

test('EventsScreen shows only upcoming events', async () => {
  const app = makeApp({ events: [
    { id: 'e1', title: 'Old checkup', event_date: '2000-01-01' },
    { id: 'e2', title: 'Eye test', event_date: '2999-01-01', event_time: '16:00:00' },
  ] });
  await renderWithApp(<EventsScreen />, app);
  expect(screen.queryByText('Old checkup')).toBeNull();
  expect(screen.getByText('2999-01-01 · 4:00 PM')).toBeTruthy();
});

test('ContactsScreen rejects an invalid phone number', async () => {
  const { app } = await renderWithApp(<ContactsScreen />);
  await fireEvent.press(screen.getByTestId('add-contact'));
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Meera');
  await fireEvent.changeText(screen.getByLabelText('Phone'), 'abc');
  await fireEvent.press(screen.getByText('Save'));
  expect(screen.getByText('Please enter a valid phone number.')).toBeTruthy();
  expect(app.addContact).not.toHaveBeenCalled();
});

describe('ProfileScreen', () => {
  test('requires a name and an emergency contact', async () => {
    const { app } = await renderWithApp(<ProfileScreen />, makeApp({ profile: null }));
    await fireEvent.press(screen.getByTestId('finish'));
    expect(screen.getByText('Please enter your name.')).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('name'), 'Asha');
    await fireEvent.press(screen.getByTestId('finish'));
    expect(screen.getByText(/at least one emergency contact/)).toBeTruthy();
    expect(app.saveProfile).not.toHaveBeenCalled();
  });

  test('saves profile with the contact', async () => {
    const { app } = await renderWithApp(<ProfileScreen />, makeApp({ profile: null }));
    await fireEvent.changeText(screen.getByTestId('name'), 'Asha');
    await fireEvent.changeText(screen.getByTestId('contact1-name'), 'Rohan');
    await fireEvent.changeText(screen.getByTestId('contact1-phone'), '+91 98765 43210');
    await fireEvent.press(screen.getByTestId('finish'));
    expect(app.saveProfile).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Asha', contacts: [{ name: 'Rohan', phone: '+91 98765 43210' }],
    }));
  });
});

test('SettingsScreen steps the escalation delay and stops at the limits', async () => {
  const app = makeApp({ escalationDelaySeconds: 3600 });
  await renderWithApp(<SettingsScreen />, app);
  expect(screen.getByTestId('delay-value')).toHaveTextContent('1 h');
  expect(screen.getByLabelText('Longer delay')).toBeDisabled();
  await fireEvent.press(screen.getByLabelText('Shorter delay'));
  expect(app.setEscalationDelay).toHaveBeenCalledWith(3540);
});

test('SOSScreen explains when the dialer cannot open', async () => {
  const contact = { id: 'c1', name: 'Rohan', phone: '+919876543210' };
  const dialer = jest.fn(async () => ({ opened: false, reason: 'web' }));
  await renderWithApp(<SOSScreen navigation={{ goBack: jest.fn() }} dialer={dialer} />, makeApp({ primaryContact: contact }));
  await fireEvent.press(screen.getByTestId('sos-call'));
  expect(dialer).toHaveBeenCalledWith('+919876543210');
  await waitFor(() => expect(screen.getByText(/Calling isn't possible in the web demo/)).toBeTruthy());
});
