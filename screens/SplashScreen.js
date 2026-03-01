import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import i18n from '../lib/i18n';

export default function SplashScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 32, fontWeight: 'bold', marginBottom: 40 }}>
        ElderEase
      </Text>

      <TouchableOpacity
        style={{
          backgroundColor: '#4A90E2',
          paddingHorizontal: 40,
          paddingVertical: 15,
          borderRadius: 12,
        }}
        onPress={() => navigation.navigate('Language')}
      >
        <Text style={{ color: 'white', fontSize: 18 }}>
          {i18n.t('register')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}