// Full app (real AppProvider, AsyncStorage mock, no Supabase): onboarding to home and data persistence.
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider } from '../context/AppContext';
import { ReminderProvider } from '../context/ReminderContext';
import AppNavigator from '../navigation/AppNavigator';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const renderApp = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <AppProvider client={null}>
        <ReminderProvider>
          <AppNavigator />
        </ReminderProvider>
      </AppProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => AsyncStorage.clear());

test('a new user can onboard on this device and their data survives a restart', async () => {
  const first = await renderApp();
  await fireEvent.press(await screen.findByTestId('get-started'));
  await fireEvent.press(await screen.findByText('English'));
  expect(await screen.findByText(/Cloud accounts are not set up in this build/)).toBeTruthy();
  await fireEvent.press(screen.getByTestId('local-mode'));

  await fireEvent.changeText(await screen.findByTestId('name'), 'Asha');
  await fireEvent.changeText(screen.getByTestId('contact1-name'), 'Rohan');
  await fireEvent.changeText(screen.getByTestId('contact1-phone'), '+91 98765 43210');
  await fireEvent.press(screen.getByTestId('finish'));

  expect(await screen.findByText('Hello, Asha')).toBeTruthy();
  expect(screen.getByText(/opens the dialer to call Rohan/)).toBeTruthy();
  await first.unmount();

  await renderApp();
  expect(await screen.findByText('Hello, Asha')).toBeTruthy();
});
