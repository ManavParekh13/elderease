import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MedicinesScreen = () => {
  const [medicines, setMedicines] = useState([
    { id: 1, name: 'Ecosprin', time: '8:00 AM', dosage: '75mg', status: 'Taken' },
    { id: 2, name: 'Metformin', time: '1:00 PM', dosage: '500mg', status: 'Pending' },
    { id: 3, name: 'Amlodipine', time: '9:00 PM', dosage: '5mg', status: 'Pending' },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [newMedicine, setNewMedicine] = useState({
    name: '',
    time: '',
    dosage: '',
  });

  const handleAddMedicine = () => {
    if (newMedicine.name && newMedicine.time && newMedicine.dosage) {
      setMedicines([
        ...medicines,
        {
          id: medicines.length + 1,
          ...newMedicine,
          status: 'Pending',
        },
      ]);
      setNewMedicine({ name: '', time: '', dosage: '' });
      setModalVisible(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Medicines</Text>
        <TouchableOpacity style={styles.settingsBtn}>
          <Ionicons name="settings" size={24} color="#2E7D9F" />
        </TouchableOpacity>
      </View>

      {/* Medicines List */}
      <ScrollView style={styles.listContainer}>
        {medicines.map((medicine) => (
          <View key={medicine.id} style={styles.medicineCard}>
            <View style={styles.medicineIcon}>
              <Ionicons name="medical" size={32} color="#4A90E2" />
            </View>
            <View style={styles.medicineContent}>
              <Text style={styles.medicineName}>{medicine.name}</Text>
              <Text style={styles.medicineDetails}>
                {medicine.time} · {medicine.dosage}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                medicine.status === 'Taken'
                  ? styles.takenBadge
                  : styles.pendingBadge,
              ]}
            >
              <Ionicons
                name={medicine.status === 'Taken' ? 'checkmark-circle' : 'time'}
                size={16}
                color={medicine.status === 'Taken' ? '#27AE60' : '#7B92A8'}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: medicine.status === 'Taken' ? '#27AE60' : '#7B92A8',
                  },
                ]}
              >
                {medicine.status}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Add Medicine Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="#FFF" />
        <Text style={styles.addButtonText}>Add Medicine</Text>
      </TouchableOpacity>

      {/* Add Medicine Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Medicine</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#1A1A1A" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Medicine Name</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Paracetamol"
                  placeholderTextColor="#AAA"
                  value={newMedicine.name}
                  onChangeText={(text) =>
                    setNewMedicine({ ...newMedicine, name: text })
                  }
                />
                <Ionicons name="microphone" size={20} color="#4A90E2" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Time</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 8:00 AM"
                  placeholderTextColor="#AAA"
                  value={newMedicine.time}
                  onChangeText={(text) =>
                    setNewMedicine({ ...newMedicine, time: text })
                  }
                />
                <Ionicons name="microphone" size={20} color="#4A90E2" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Dosage</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 500mg"
                  placeholderTextColor="#AAA"
                  value={newMedicine.dosage}
                  onChangeText={(text) =>
                    setNewMedicine({ ...newMedicine, dosage: text })
                  }
                />
                <Ionicons name="microphone" size={20} color="#4A90E2" />
              </View>
            </View>

            <TouchableOpacity
              style={styles.addModalButton}
              onPress={handleAddMedicine}
            >
              <Ionicons name="add" size={24} color="#FFF" />
              <Text style={styles.addModalButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  settingsBtn: {
    padding: 8,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  medicineCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medicineIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#E8F0FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  medicineContent: {
    flex: 1,
    marginLeft: 12,
  },
  medicineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  medicineDetails: {
    fontSize: 14,
    color: '#7B92A8',
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  takenBadge: {
    backgroundColor: '#E8F5E9',
  },
  pendingBadge: {
    backgroundColor: '#F0F5FA',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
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
    paddingVertical: 12,
    fontSize: 16,
    color: '#1A1A1A',
  },
  addModalButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  addModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default MedicinesScreen;
