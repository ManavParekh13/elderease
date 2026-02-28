import AsyncStorage from '@react-native-async-storage/async-storage';

export const markMedicineTaken = async () => {
  await AsyncStorage.setItem('medicine_taken', 'true');
};

export const resetMedicineConfirmation = async () => {
  await AsyncStorage.setItem('medicine_taken', 'false');
};

export const checkMedicineConfirmation = async () => {
  const value = await AsyncStorage.getItem('medicine_taken');
  return value === 'true';
};