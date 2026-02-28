import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ProfileScreen = ({ navigation }) => {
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

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      navigation.navigate('Home');
    }
  };

  const handleFieldChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      {/* Logo Replacement */}
      <View style={styles.logoContainer}>
        <Ionicons name="heart" size={90} color="#4A90E2" />
      </View>

      <Text style={styles.stepTitle}>ElderEase</Text>
      <Text style={styles.stepSubtitle}>Let's get to know you</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter name"
            placeholderTextColor="#999"
            value={profile.name}
            onChangeText={(value) => handleFieldChange('name', value)}
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Age</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter age"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={profile.age}
            onChangeText={(value) => handleFieldChange('age', value)}
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>
          Medical Condition(s) <Text style={styles.optional}>(optional)</Text>
        </Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="e.g. Diabetes, BP"
            placeholderTextColor="#999"
            value={profile.medicalCondition}
            onChangeText={(value) =>
              handleFieldChange('medicalCondition', value)
            }
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Emergency Contact 1</Text>
      <Text style={styles.stepSubtitle}>Required</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor="#999"
            value={profile.emergencyContact1Name}
            onChangeText={(value) =>
              handleFieldChange('emergencyContact1Name', value)
            }
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={profile.emergencyContact1Phone}
            onChangeText={(value) =>
              handleFieldChange('emergencyContact1Phone', value)
            }
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>

      <Text style={styles.stepTitle}>Emergency Contact 2</Text>
      <Text style={styles.stepSubtitle}>Optional</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Name</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor="#999"
            value={profile.emergencyContact2Name}
            onChangeText={(value) =>
              handleFieldChange('emergencyContact2Name', value)
            }
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={profile.emergencyContact2Phone}
            onChangeText={(value) =>
              handleFieldChange('emergencyContact2Phone', value)
            }
          />
          <Ionicons name="mic-outline" size={20} color="#4A90E2" />
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        {step > 1 ? (
          <TouchableOpacity onPress={() => setStep(step - 1)}>
            <Ionicons name="arrow-back" size={24} color="#4A90E2" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 24 }} />
        )}
        <Text style={styles.headerTitle}>Step {step} of 2</Text>
        <View style={{ width: 24 }} />
      </View>

      {step === 1 ? renderStep1() : renderStep2()}

      {/* Pagination Dots */}
      <View style={styles.dotsContainer}>
        {[1, 2].map((dot) => (
          <View
            key={dot}
            style={[
              styles.dot,
              step === dot ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>

      <TouchableOpacity style={styles.continueButton} onPress={handleNext}>
        <Text style={styles.continueButtonText}>
          {step === 2 ? 'Finish' : 'Continue'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 16,
    color: '#7B92A8',
    fontWeight: '500',
  },
  stepContainer: {
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#7B92A8',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  optional: {
    fontSize: 12,
    fontWeight: '400',
    color: '#7B92A8',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 30,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  activeDot: {
    backgroundColor: '#4A90E2',
  },
  inactiveDot: {
    backgroundColor: '#DDD',
  },
  continueButton: {
    marginHorizontal: 20,
    marginBottom: 30,
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default ProfileScreen;