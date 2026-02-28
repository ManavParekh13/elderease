import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';

import { signUp } from '../services/authService';
import { createUserProfile } from '../services/userService';
import { addEmergencyContact } from '../services/emergencyService';
import { UserContext } from '../context/UserContext';

const ProfileScreen = ({ navigation }) => {
  const { saveUser } = useContext(UserContext);

  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    medicalCondition: '',
    emergencyContact1Name: '',
    emergencyContact1Phone: '',
    emergencyContact2Name: '',
    emergencyContact2Phone: '',
  });

  const handleFieldChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleNext = async () => {
    if (step < 2) {
      setStep(step + 1);
      return;
    }

    try {
      if (!profile.name || !profile.age || !profile.emergencyContact1Phone) {
        Alert.alert('Please fill all required fields');
        return;
      }

      // Temporary email/password generation
      const email = `${profile.name.replace(/\s/g, '')}@elderease.com`;
      const password = "123456";

      const { data, error } = await signUp(email, password);
      if (error) throw error;

      const authId = data.user.id;

      // Save profile
      await createUserProfile(
        authId,
        profile.name,
        profile.age,
        'en'
      );

      // Save emergency contact 1
      await addEmergencyContact(
        authId,
        profile.emergencyContact1Name,
        profile.emergencyContact1Phone
      );

      // Save optional contact 2
      if (profile.emergencyContact2Phone) {
        await addEmergencyContact(
          authId,
          profile.emergencyContact2Name,
          profile.emergencyContact2Phone
        );
      }

      await saveUser(authId);

      navigation.replace('Home');

    } catch (err) {
      console.log(err);
      Alert.alert('Something went wrong');
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.title}>ElderEase</Text>
      <Text style={styles.subtitle}>Let's get to know you</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter name"
          value={profile.name}
          onChangeText={(value) => handleFieldChange('name', value)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Age</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter age"
          keyboardType="numeric"
          value={profile.age}
          onChangeText={(value) => handleFieldChange('age', value)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Medical Condition (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Diabetes, BP"
          value={profile.medicalCondition}
          onChangeText={(value) =>
            handleFieldChange('medicalCondition', value)
          }
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.title}>Emergency Contact 1</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={profile.emergencyContact1Name}
          onChangeText={(value) =>
            handleFieldChange('emergencyContact1Name', value)
          }
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          placeholder="Phone number"
          keyboardType="phone-pad"
          value={profile.emergencyContact1Phone}
          onChangeText={(value) =>
            handleFieldChange('emergencyContact1Phone', value)
          }
        />
      </View>

      <Text style={styles.title}>Emergency Contact 2 (Optional)</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={profile.emergencyContact2Name}
          onChangeText={(value) =>
            handleFieldChange('emergencyContact2Name', value)
          }
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone</Text>
        <TextInput
          style={styles.input}
          placeholder="Phone number"
          keyboardType="phone-pad"
          value={profile.emergencyContact2Phone}
          onChangeText={(value) =>
            handleFieldChange('emergencyContact2Phone', value)
          }
        />
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {step === 1 ? renderStep1() : renderStep2()}

      <TouchableOpacity style={styles.button} onPress={handleNext}>
        <Text style={styles.buttonText}>
          {step === 2 ? 'Finish' : 'Continue'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  stepContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    color: '#666',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#FFF',
  },
  button: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 40,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});