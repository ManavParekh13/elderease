import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { ReminderProvider, useReminders } from '../context/ReminderContext';
import { makeApp, renderWithApp } from './testUtils';
import { showAlert } from '../lib/alert';

jest.mock('../lib/alert', () => ({ showAlert: jest.fn() }));

function Trigger() {
  const { startReminder } = useReminders();
  return (
    <TouchableOpacity onPress={() => startReminder({ medicineId: 'm1', name: 'Metformin' })}>
      <Text>remind</Text>
    </TouchableOpacity>
  );
}

const contact = { id: 'c1', name: 'Rohan', phone: '+91 98765 43210', priority: 1 };

async function setup(appOverrides = {}, dialResult = { opened: true }) {
  const dialer = jest.fn(async () => dialResult);
  const app = makeApp({ primaryContact: contact, contacts: [contact], escalationDelaySeconds: 120, ...appOverrides });
  await renderWithApp(
    <ReminderProvider dialer={dialer}>
      <Trigger />
    </ReminderProvider>,
    app,
  );
  return { dialer, app };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('missed reminder opens the dialer for the primary contact after the user delay', async () => {
  const { dialer } = await setup();
  await fireEvent.press(screen.getByText('remind'));
  expect(screen.getByText('Time for Metformin')).toBeTruthy();
  expect(screen.getByTestId('escalation-countdown')).toHaveTextContent(/Rohan will be called in 2:00/);

  await act(async () => jest.advanceTimersByTime(119000));
  expect(dialer).not.toHaveBeenCalled();
  await act(async () => jest.advanceTimersByTime(1000));
  expect(dialer).toHaveBeenCalledWith('+91 98765 43210');
  expect(screen.queryByText('Time for Metformin')).toBeNull();
});

test('"I took it" marks the medicine taken and cancels the escalation', async () => {
  const { dialer, app } = await setup();
  await fireEvent.press(screen.getByText('remind'));
  await act(async () => jest.advanceTimersByTime(60000));
  await fireEvent.press(screen.getByText('I took it'));
  expect(app.markTaken).toHaveBeenCalledWith('m1');
  await act(async () => jest.advanceTimersByTime(10 * 60 * 1000));
  expect(dialer).not.toHaveBeenCalled();
});

test('without an emergency contact the prompt says nobody will be called', async () => {
  const { dialer } = await setup({ primaryContact: null, contacts: [] });
  await fireEvent.press(screen.getByText('remind'));
  expect(screen.getByText(/No emergency contact is saved/)).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(60 * 60 * 1000));
  expect(dialer).not.toHaveBeenCalled();
});

test('when the dialer cannot open (web), the user is told who to call', async () => {
  const { dialer } = await setup({}, { opened: false, reason: 'web' });
  await fireEvent.press(screen.getByText('remind'));
  await act(async () => jest.advanceTimersByTime(120000));
  expect(dialer).toHaveBeenCalled();
  expect(showAlert).toHaveBeenCalledWith('Missed reminder', expect.stringMatching(/Please call \+91 98765 43210.*not available in the web demo/));
});
