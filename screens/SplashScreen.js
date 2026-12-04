import React from 'react';
import { Text, View } from 'react-native';
import { BigButton, PlatformNotice, styles, colors } from '../components/ui';
import i18n from '../lib/i18n';

export default function SplashScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.bg }}>
      <Text style={[styles.title, { fontSize: 40, textAlign: 'center' }]}>ElderEase</Text>
      <Text style={[styles.text, { textAlign: 'center', marginTop: 8, marginBottom: 24 }]}>
        Medicine reminders, appointments and emergency contacts in one simple app.
      </Text>
      <BigButton title={i18n.t('register')} onPress={() => navigation.navigate('Language')} testID="get-started" />
      <View style={{ marginTop: 24 }}>
        <PlatformNotice />
      </View>
    </View>
  );
}
