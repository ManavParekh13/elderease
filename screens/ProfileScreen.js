import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { UserContext } from '../context/UserContext';
import { supabase } from '../lib/supabase';
import i18n from '../lib/i18n';

export default function ProfileScreen({ navigation }) {
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    name: '',
    age: '',
    medicalCondition: '',
    emergencyContact1Name: '',
    emergencyContact1Phone: '',
    emergencyContact2Name: '',
    emergencyContact2Phone: '',
  });

  const handleChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleFinish = async () => {
    if (!profile.name || !profile.age || !profile.emergencyContact1Phone) {
      Alert.alert('Please fill required fields');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.from('users').insert([
        {
          name: profile.name,
          age: profile.age,
          medical_condition: profile.medicalCondition,
          emergency1_name: profile.emergencyContact1Name,
          emergency1_phone: profile.emergencyContact1Phone,
          emergency2_name: profile.emergencyContact2Name,
          emergency2_phone: profile.emergencyContact2Phone,
          language: user.language,
        },
      ]);

      if (error) {
        console.log('SUPABASE ERROR:', error);
        Alert.alert('Database Error', error.message);
      } else {
        console.log('Inserted data:', data);
        Alert.alert('Profile Saved Successfully');
        navigation.navigate('Home');
      }
    } catch (err) {
      console.log('Unexpected Error:', err);
      Alert.alert('Unexpected Error', 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{i18n.t('profileDetails')}</Text>

      <Text style={styles.label}>{i18n.t('name')} *</Text>
      <TextInput
        style={styles.input}
        placeholder={i18n.t('name')}
        placeholderTextColor="#888"
        onChangeText={(v) => handleChange('name', v)}
      />

      <Text style={styles.label}>{i18n.t('age')} *</Text>
      <TextInput
        style={styles.input}
        placeholder={i18n.t('age')}
        placeholderTextColor="#888"
        keyboardType="numeric"
        onChangeText={(v) => handleChange('age', v)}
      />

      <Text style={styles.label}>{i18n.t('medicalCondition')}</Text>
      <TextInput
        style={styles.input}
        placeholder={i18n.t('medicalCondition')}
        placeholderTextColor="#888"
        onChangeText={(v) => handleChange('medicalCondition', v)}
      />

      <Text style={styles.sectionTitle}>{i18n.t('emergencyContact1')} *</Text>

      <TextInput
        style={styles.input}
        placeholder={i18n.t('name')}
        placeholderTextColor="#888"
        onChangeText={(v) => handleChange('emergencyContact1Name', v)}
      />

      <TextInput
        style={styles.input}
        placeholder={i18n.t('phone')}
        placeholderTextColor="#888"
        keyboardType="phone-pad"
        onChangeText={(v) => handleChange('emergencyContact1Phone', v)}
      />

      <Text style={styles.sectionTitle}>{i18n.t('emergencyContact2')}</Text>

      <TextInput
        style={styles.input}
        placeholder={i18n.t('name')}
        placeholderTextColor="#888"
        onChangeText={(v) => handleChange('emergencyContact2Name', v)}
      />

      <TextInput
        style={styles.input}
        placeholder={i18n.t('phone')}
        placeholderTextColor="#888"
        keyboardType="phone-pad"
        onChangeText={(v) => handleChange('emergencyContact2Phone', v)}
      />

      <TouchableOpacity style={styles.button} onPress={handleFinish}>
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.buttonText}>{i18n.t('finish')}</Text>
        )}
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25,
    color: '#1A1A1A',
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DDD',
    marginBottom: 15,
    color: '#000',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#1A1A1A',
  },
  button: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});