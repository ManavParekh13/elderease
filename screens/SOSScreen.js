import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BigButton, Screen, styles, colors } from '../components/ui';
import { useApp } from '../context/AppContext';
import { openDialer } from '../lib/call';

export default function SOSScreen({ navigation, dialer = openDialer }) {
  const { primaryContact } = useApp();
  const [result, setResult] = useState(null);

  const trigger = async () => {
    const res = await dialer(primaryContact.phone);
    setResult(res);
  };

  return (
    <Screen title="Emergency SOS">
      <View style={{ alignItems: 'center', marginVertical: 16 }}>
        <Ionicons name="warning" size={80} color={colors.danger} />
      </View>
      {primaryContact ? (
        <>
          <Text style={[styles.text, { textAlign: 'center', fontSize: 18 }]}>
            This opens your phone&apos;s dialer with {primaryContact.name}&apos;s number ({primaryContact.phone}). Press Call
            to connect.
          </Text>
          <BigButton title={`Call ${primaryContact.name}`} icon="call" color={colors.danger} onPress={trigger} testID="sos-call" />
        </>
      ) : (
        <Text style={[styles.text, { textAlign: 'center' }]}>Add an emergency contact first (Contacts tab).</Text>
      )}
      {result && !result.opened ? (
        <Text style={[styles.text, { color: colors.danger, marginTop: 12, textAlign: 'center' }]} accessibilityRole="alert">
          {result.reason === 'web'
            ? `Calling isn't possible in the web demo. Please call ${primaryContact.phone} from your phone.`
            : `Could not open the dialer. Please call ${primaryContact.phone}.`}
        </Text>
      ) : null}
      <Text style={[styles.text, { color: colors.muted, marginTop: 20, textAlign: 'center' }]}>
        ElderEase does not send SMS or share your location.
      </Text>
      <BigButton title="Go back" color="#5B6B7B" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
