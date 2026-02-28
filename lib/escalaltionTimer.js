import { checkMedicineConfirmation } from './confirmation';
import { escalateCall } from './escalation';

export const startEscalationTimer = async (phoneNumber) => {
  setTimeout(async () => {
    const taken = await checkMedicineConfirmation();
    if (!taken) {
      await escalateCall(phoneNumber);
    }
  }, 15 * 60 * 1000); // change to 60000 for testing
};