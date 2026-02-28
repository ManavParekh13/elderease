import { getPrimaryContact } from './emergencyService';
import { escalateCall } from '../lib/escalation';

export const triggerSOS = async (userId) => {
  const { data } = await getPrimaryContact(userId);
  if (data?.phone) {
    await escalateCall(data.phone);
  }
};