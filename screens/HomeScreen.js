import React, { useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { UserContext } from '../context/UserContext';
import { triggerSOS } from '../services/sosService';
import { markMedicineTaken } from '../lib/confirmation';

const HomeScreen = ({ navigation }) => {
  const { userId, logout } = useContext(UserContext);

  const handleSOS = async () => {
    await triggerSOS(userId);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>ElderEase</Text>

      {/* BIG SOS */}
      <TouchableOpacity style={styles.sosButton} onPress={handleSOS}>
        <Text style={styles.sosText}>🚨 EMERGENCY SOS</Text>
      </TouchableOpacity>

      {/* Add Medicine */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('AddMedicine')}
      >
        <Text style={styles.cardText}>💊 Add Medicine</Text>
      </TouchableOpacity>

      {/* Mark Taken */}
      <TouchableOpacity
        style={styles.card}
        onPress={markMedicineTaken}
      >
        <Text style={styles.cardText}>✔ Mark Medicine Taken</Text>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity style={styles.logout} onPress={logout}>
        <Text style={{ color: 'red' }}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F8F9FA',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  sosButton: {
    backgroundColor: 'red',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 30,
  },
  sosText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#4A90E2',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  cardText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  logout: {
    marginTop: 20,
    alignItems: 'center',
  },
});