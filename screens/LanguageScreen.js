import React from 'react';
import { Text, View } from 'react-native';
import { BigButton, styles, colors } from '../components/ui';
import { useApp } from '../context/AppContext';
import i18n from '../lib/i18n';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
];

export default function LanguageScreen({ navigation }) {
  const { setLanguage } = useApp();
  const choose = async (code) => {
    await setLanguage(code);
    navigation.navigate('Account');
  };
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.bg }}>
      <Text style={[styles.title, { textAlign: 'center', marginBottom: 16 }]}>{i18n.t('selectLanguage')}</Text>
      {LANGUAGES.map((l) => (
        <BigButton key={l.code} title={l.label} onPress={() => choose(l.code)} />
      ))}
    </View>
  );
}
