import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SOSScreen = ({ navigation }) => {
  const [isTriggered, setIsTriggered] = useState(false);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    if (isTriggered) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isTriggered]);

  const handleSOS = () => {
    setIsTriggered(true);
    // Trigger SOS functionality
    setTimeout(() => {
      navigation.goBack();
    }, 3000);
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {isTriggered ? (
        <View style={styles.triggeredContainer}>
          <Animated.View
            style={[
              styles.pulseCircle,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <Ionicons name="warning" size={64} color="#FFF" />
          </Animated.View>
          <Text style={styles.triggeredText}>SOS Activated!</Text>
          <Text style={styles.triggeredSubtext}>
            Emergency contacts are being notified...
          </Text>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
          >
            <Text style={styles.cancelButtonText}>Cancel SOS</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.contentContainer}>
          <View style={styles.warningIcon}>
            <Ionicons name="warning" size={80} color="#E74C3C" />
          </View>
          <Text style={styles.title}>Emergency SOS</Text>
          <Text style={styles.subtitle}>
            This will immediately alert your emergency contacts.
          </Text>
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={24} color="#4A90E2" />
            <Text style={styles.infoText}>
              Your location and health information will be shared with your emergency contacts.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.sosButton}
            onPress={handleSOS}
          >
            <Ionicons name="warning" size={32} color="#FFF" />
            <Text style={styles.sosButtonText}>Trigger SOS</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelSecondaryButton}
            onPress={handleCancel}
          >
            <Text style={styles.cancelSecondaryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  triggeredContainer: {
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  warningIcon: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#7B92A8',
    textAlign: 'center',
    marginBottom: 24,
  },
  infoBox: {
    backgroundColor: '#E8F0FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 30,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#2E7D9F',
    lineHeight: 20,
  },
  sosButton: {
    width: '100%',
    backgroundColor: '#E74C3C',
    borderRadius: 12,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    shadowColor: '#E74C3C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sosButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  pulseCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#E74C3C',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#E74C3C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  triggeredText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#E74C3C',
    marginBottom: 8,
  },
  triggeredSubtext: {
    fontSize: 16,
    color: '#7B92A8',
    textAlign: 'center',
    marginBottom: 30,
  },
  cancelButton: {
    width: '100%',
    backgroundColor: '#F0F5FA',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90E2',
  },
  cancelSecondaryButton: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  cancelSecondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7B92A8',
  },
});

export default SOSScreen;
