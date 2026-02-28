import { scheduleMedicineReminder } from '../lib/notifications';
import { getPrimaryContact } from './emergencyService';

export const addMedicine = async (userId, name, hour, minute) => {
  const { data } = await getPrimaryContact(userId);
  const phoneNumber = data?.phone;

  await scheduleMedicineReminder(hour, minute, name, phoneNumber);
};