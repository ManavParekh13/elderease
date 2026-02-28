import AsyncStorage from '@react-native-async-storage/async-storage';

export const markMedicineTaken = async () => {
  await AsyncStorage.setItem('medicineConfirmed', 'true');
};

export const resetMedicineConfirmation = async () => {
  await AsyncStorage.setItem('medicineConfirmed', 'false');
};

export const isMedicineConfirmed = async () => {
  const value = await AsyncStorage.getItem('medicineConfirmed');
  return value === 'true';
};