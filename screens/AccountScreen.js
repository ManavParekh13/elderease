import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { FormInput } from '../components';
import { BigButton, ErrorText, Screen, styles, colors } from '../components/ui';
import { useApp } from '../context/AppContext';

export default function AccountScreen({ navigation }) {
  const { cloudAvailable, signIn, signUp, chooseLocalMode, profile } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const next = () => {
    // a signed-in user who already has a profile goes straight to the app (navigator switches)
    if (!profile) navigation.navigate('Profile');
  };

  const run = async (fn) => {
    setError(null);
    setInfo(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    setBusy(true);
    try {
      const res = await fn(email, password);
      if (res?.needsConfirmation) {
        setInfo('Check your email to confirm the account, then sign in.');
      } else {
        next();
      }
    } catch (e) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const local = async () => {
    await chooseLocalMode();
    navigation.navigate('Profile');
  };

  return (
    <Screen title="Your account">
      {cloudAvailable ? (
        <>
          <Text style={[styles.text, { marginBottom: 16 }]}>
            Sign in to keep your medicines and contacts safe in the cloud and use them on another phone.
          </Text>
          <FormInput label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" testID="email" />
          <FormInput label="Password" placeholder="At least 8 characters" value={password}
            onChangeText={setPassword} secureTextEntry autoCapitalize="none" testID="password" />
          <ErrorText text={error} />
          {info ? <Text style={[styles.text, { color: colors.success }]}>{info}</Text> : null}
          <BigButton title="Sign in" onPress={() => run(signIn)} disabled={busy} testID="sign-in" />
          <BigButton title="Create account" color={colors.success} onPress={() => run(signUp)} disabled={busy} />
          <View style={{ height: 24 }} />
          <Text style={styles.text}>Or keep everything on this phone only:</Text>
        </>
      ) : (
        <Text style={[styles.text, { marginBottom: 8 }]}>
          Cloud accounts are not set up in this build, so your data will be saved on this device only.
        </Text>
      )}
      <BigButton title="Use on this device only" color="#5B6B7B" onPress={local} testID="local-mode" />
    </Screen>
  );
}
