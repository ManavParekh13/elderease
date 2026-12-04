import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { BigButton, ErrorText, PlatformNotice, Screen, styles, colors } from '../components/ui';
import { useApp } from '../context/AppContext';
import { ESCALATION_LIMITS, clampEscalationDelay, formatDelay } from '../lib/escalationPolicy';

const STEP = 60;

export default function SettingsScreen() {
  const { escalationDelaySeconds, setEscalationDelay, session, localMode, signOut, setLanguage, profile } = useApp();
  const [error, setError] = useState(null);

  const change = async (delta) => {
    setError(null);
    try {
      await setEscalationDelay(clampEscalationDelay(escalationDelaySeconds + delta));
    } catch (e) {
      setError(e.message || 'Could not save the setting.');
    }
  };

  const atMin = escalationDelaySeconds <= ESCALATION_LIMITS.MIN;
  const atMax = escalationDelaySeconds >= ESCALATION_LIMITS.MAX;

  return (
    <Screen title="Settings">
      <Text style={styles.sectionTitle}>Escalation delay</Text>
      <Text style={styles.text}>
        How long to wait for &quot;I took it&quot; before opening the dialer to call your first emergency contact.
        Between {formatDelay(ESCALATION_LIMITS.MIN)} and {formatDelay(ESCALATION_LIMITS.MAX)}.
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 16 }}>
        <Stepper label="−" a11y="Shorter delay" onPress={() => change(-STEP)} disabled={atMin} />
        <Text style={{ fontSize: 28, fontWeight: '700', minWidth: 120, textAlign: 'center' }} testID="delay-value">
          {formatDelay(escalationDelaySeconds)}
        </Text>
        <Stepper label="+" a11y="Longer delay" onPress={() => change(STEP)} disabled={atMax} />
      </View>
      <ErrorText text={error} />

      <Text style={styles.sectionTitle}>Language</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[['en', 'English'], ['hi', 'हिन्दी'], ['mr', 'मराठी']].map(([code, label]) => (
          <TouchableOpacity key={code} onPress={() => setLanguage(code)} accessibilityRole="button"
            style={{ padding: 12, borderRadius: 10, borderWidth: 2,
              borderColor: profile?.language === code ? colors.primary : colors.border }}>
            <Text style={{ fontSize: 16 }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Account</Text>
      <Text style={styles.text}>
        {session ? `Signed in as ${session.user.email}. Data syncs to the cloud.` : localMode ? 'Using this device only (no account).' : 'Not signed in.'}
      </Text>
      <BigButton title={session ? 'Sign out' : 'Reset app'} color="#5B6B7B" onPress={signOut} />

      <View style={{ marginTop: 20 }}>
        <PlatformNotice />
      </View>
    </Screen>
  );
}

function Stepper({ label, a11y, onPress, disabled }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y}
      style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center',
        backgroundColor: disabled ? '#C9D1D9' : colors.primary }}>
      <Text style={{ color: '#FFF', fontSize: 32, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
}
