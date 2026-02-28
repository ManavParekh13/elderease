import { Linking } from 'react-native';

export const escalateCall = async (phoneNumber) => {
  Linking.openURL(`tel:${phoneNumber}`);
};