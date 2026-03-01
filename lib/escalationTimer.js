import * as Linking from 'expo-linking';

let escalationTimeout;

export function startEscalationTimer(phoneNumber) {
  escalationTimeout = setTimeout(() => {
    triggerEmergencyCall(phoneNumber);
  }, 15000); // 15 seconds for testing (change to 15 min later)
}

export function cancelEscalationTimer() {
  if (escalationTimeout) {
    clearTimeout(escalationTimeout);
  }
}

function triggerEmergencyCall(phoneNumber) {
  Linking.openURL(`tel:${phoneNumber}`);
}