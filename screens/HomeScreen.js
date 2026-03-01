import React, { useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { UserContext } from '../context/UserContext';
import { scheduleMedicineReminder } from '../lib/medicineReminder';
import i18n from '../lib/i18n';

export default function HomeScreen() {
  const { user } = useContext(UserContext);

  const triggerReminder = () => {
    scheduleMedicineReminder(user.emergencyContact1?.phone);
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 22 }}>
        {i18n.t('home')}
      </Text>

      <TouchableOpacity
        onPress={triggerReminder}
        style={{
          backgroundColor: '#4A90E2',
          padding: 15,
          borderRadius: 10,
          marginTop: 20,
        }}
      >
        <Text style={{ color: '#FFF' }}>
          Trigger Medicine Reminder
        </Text>
      </TouchableOpacity>
    </View>
  );
}