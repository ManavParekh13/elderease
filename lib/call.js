import { Linking } from 'react-native';
import { isWeb } from './platform';

/** Keep a leading + and digits only. */
export const toDialable = (phone) => String(phone ?? '').trim().replace(/(?!^\+)[^\d]/g, '');

/**
 * Opens the phone's dialer with the number filled in. The OS still asks the user to press Call:
 * the app cannot place a call (or send an SMS) on its own.
 */
export async function openDialer(phone) {
  const number = toDialable(phone);
  if (!number) return { opened: false, reason: 'no-number' };
  if (isWeb) return { opened: false, reason: 'web' };
  try {
    await Linking.openURL(`tel:${number}`);
    return { opened: true };
  } catch (e) {
    return { opened: false, reason: 'unavailable', error: e };
  }
}
