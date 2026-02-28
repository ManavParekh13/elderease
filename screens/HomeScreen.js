import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = ({ navigation }) => {
  const [userName, setUserName] = useState('Shanta Tai');
  const [nextMedicine, setNextMedicine] = useState({
    name: 'Paracetamol',
    time: '2:00 PM',
  });

  const handleSOS = () => {
    navigation.navigate('SOS');
  };

  const goToSection = (screen) => {
    navigation.navigate(screen);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good Evening,</Text>
          <Text style={styles.name}>{userName}</Text>
        </View>
        <TouchableOpacity style={styles.settingsBtn}>
          <Ionicons name="settings" size={24} color="#2E7D9F" />
        </TouchableOpacity>
      </View>

      {/* Next Medicine Card */}
      <View style={styles.nextMedicineCard}>
        <Ionicons name="medical" size={32} color="#FFF" />
        <View style={styles.medicineInfo}>
          <Text style={styles.medicineLabel}>Next Medicine</Text>
          <Text style={styles.medicineDetails}>
            {nextMedicine.name} · {nextMedicine.time}
          </Text>
        </View>
      </View>

      {/* Navigation Cards */}
      <View style={styles.cardGrid}>
        <TouchableOpacity
          style={styles.card}
          onPress={() => goToSection('Medicines')}
        >
          <Ionicons name="medical" size={48} color="#E8F0FA" />
          <Text style={styles.cardTitle}>Medicines</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => goToSection('Events')}
        >
          <Ionicons name="calendar" size={48} color="#FAF0E8" />
          <Text style={styles.cardTitle}>Events</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => goToSection('Contacts')}
        >
          <Ionicons name="people" size={48} color="#E8FAE8" />
          <Text style={styles.cardTitle}>Contacts</Text>
        </TouchableOpacity>
      </View>

      {/* SOS Button */}
      <TouchableOpacity style={styles.sosButton} onPress={handleSOS}>
        <Ionicons name="warning" size={32} color="#FFF" />
        <Text style={styles.sosText}>SOS</Text>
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
    marginTop: 20,
  },
  greeting: {
    fontSize: 16,
    color: '#7B92A8',
    fontWeight: '400',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  settingsBtn: {
    padding: 8,
  },
  nextMedicineCard: {
    marginHorizontal: 20,
    backgroundColor: '#4A90E2',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  medicineInfo: {
    marginLeft: 16,
    flex: 1,
  },
  medicineLabel: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  medicineDetails: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '600',
    marginTop: 4,
  },
  cardGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 30,
    gap: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 12,
    textAlign: 'center',
  },
  sosButton: {
    marginHorizontal: 20,
    marginBottom: 30,
    backgroundColor: '#E74C3C',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  sosText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default HomeScreen;
