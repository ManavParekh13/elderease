import React from 'react';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppContext } from '../context/AppContext';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

export function makeApp(overrides = {}) {
  return {
    ready: true, session: null, localMode: true, cloudAvailable: false, accountChosen: true, offline: false,
    draftLanguage: 'en', profile: { name: 'Asha', language: 'en', escalation_delay_seconds: 900 },
    contacts: [], primaryContact: null, medicines: [], events: [], escalationDelaySeconds: 900,
    refresh: jest.fn(), signIn: jest.fn(), signUp: jest.fn(), signOut: jest.fn(), chooseLocalMode: jest.fn(),
    saveProfile: jest.fn(async () => ({})), setEscalationDelay: jest.fn(async () => {}), setLanguage: jest.fn(),
    addContact: jest.fn(async () => ({})), removeContact: jest.fn(), addMedicine: jest.fn(async () => ({})),
    removeMedicine: jest.fn(), markTaken: jest.fn(async () => {}), addEvent: jest.fn(async () => ({})), removeEvent: jest.fn(),
    ...overrides,
  };
}

export async function renderWithApp(ui, app = makeApp()) {
  const utils = await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <AppContext.Provider value={app}>{ui}</AppContext.Provider>
    </SafeAreaProvider>,
  );
  return { ...utils, app };
}

