import React, { useState } from 'react';
import { Text } from 'react-native';
import { FormInput } from '../components';
import { BigButton, ErrorText, Screen, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { isValidPhone } from '../lib/schedule';
import i18n from '../lib/i18n';

export function validateProfile(p) {
  if (!p.name.trim()) return 'Please enter your name.';
  if (p.age && !(Number(p.age) >= 1 && Number(p.age) <= 130)) return 'Please enter a valid age.';
  if (!p.contact1Name.trim() || !isValidPhone(p.contact1Phone)) {
    return 'Please add at least one emergency contact with a valid phone number.';
  }
  if (p.contact2Phone && !isValidPhone(p.contact2Phone)) return 'The second contact\'s phone number is not valid.';
  return null;
}

export default function ProfileScreen() {
  const { saveProfile } = useApp();
  const [p, setP] = useState({
    name: '', age: '', medicalCondition: '',
    contact1Name: '', contact1Phone: '', contact2Name: '', contact2Phone: '',
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setP((prev) => ({ ...prev, [k]: v }));

  const finish = async () => {
    const problem = validateProfile(p);
    if (problem) return setError(problem);
    setError(null);
    setBusy(true);
    try {
      const contacts = [{ name: p.contact1Name, phone: p.contact1Phone }];
      if (p.contact2Name.trim() && p.contact2Phone.trim()) contacts.push({ name: p.contact2Name, phone: p.contact2Phone });
      await saveProfile({ name: p.name, age: p.age, medicalCondition: p.medicalCondition, contacts });
      // AppNavigator switches to the main tabs once a profile exists
    } catch (e) {
      setError(e.message || 'Could not save your profile.');
      setBusy(false);
    }
  };

  return (
    <Screen title={i18n.t('profileDetails')}>
      <FormInput label={`${i18n.t('name')} *`} placeholder={i18n.t('name')} value={p.name} onChangeText={set('name')} testID="name" />
      <FormInput label={i18n.t('age')} placeholder={i18n.t('age')} value={p.age} onChangeText={set('age')} keyboardType="numeric" />
      <FormInput label={i18n.t('medicalCondition')} placeholder={i18n.t('medicalCondition')} value={p.medicalCondition}
        onChangeText={set('medicalCondition')} optional />
      <Text style={styles.sectionTitle}>{i18n.t('emergencyContact1')} *</Text>
      <FormInput label="Contact name" placeholder={i18n.t('name')} value={p.contact1Name} onChangeText={set('contact1Name')} testID="contact1-name" />
      <FormInput label="Contact phone" placeholder="+91 98765 43210" value={p.contact1Phone} onChangeText={set('contact1Phone')}
        keyboardType="phone-pad" testID="contact1-phone" />
      <Text style={styles.sectionTitle}>{i18n.t('emergencyContact2')}</Text>
      <FormInput label="Second contact name" placeholder={i18n.t('name')} value={p.contact2Name} onChangeText={set('contact2Name')} optional />
      <FormInput label="Second contact phone" placeholder={i18n.t('phone')} value={p.contact2Phone} onChangeText={set('contact2Phone')}
        keyboardType="phone-pad" optional />
      <ErrorText text={error} />
      <BigButton title={i18n.t('finish')} onPress={finish} disabled={busy} testID="finish" />
    </Screen>
  );
}
