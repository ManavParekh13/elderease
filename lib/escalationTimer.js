import { Linking } from 'react-native';
import { isMedicineConfirmed } from './confirmation';

let timer = null;

export const startEscalationTimer = (phoneNumber) => {
  if (timer) clearTimeout(timer);

  timer = setTimeout(async () => {
    const confirmed = await isMedicineConfirmed();

    if (!confirmed) {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  }, 60 * 1000); // 1 minute for testing
};