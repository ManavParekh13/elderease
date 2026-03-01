import React, { useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { UserContext } from '../context/UserContext';
import i18n from '../lib/i18n';

export default function LanguageScreen({ navigation }) {
  const { user, setUser } = useContext(UserContext);

  const selectLanguage = (lang) => {
    i18n.locale = lang;
    setUser({ ...user, language: lang });
    navigation.navigate('Profile');
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 22, marginBottom: 30 }}>
        {i18n.t('selectLanguage')}
      </Text>

      <TouchableOpacity onPress={() => selectLanguage('en')}>
        <Text style={{ fontSize: 18 }}>English</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => selectLanguage('hi')}>
        <Text style={{ fontSize: 18 }}>Hindi</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => selectLanguage('mr')}>
        <Text style={{ fontSize: 18 }}>Marathi</Text>
      </TouchableOpacity>
    </View>
  );
}