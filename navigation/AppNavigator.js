import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddMedicineScreen from '../screens/AddMedicineScreen';

import LandingScreen from '../screens/LandingScreen';
import LanguageScreen from '../screens/LanguageScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HomeScreen from '../screens/HomeScreen';

import { UserContext } from '../context/UserContext';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { userId } = useContext(UserContext);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={userId ? 'Home' : 'Landing'}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Landing" component={LandingScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AddMedicine" component={AddMedicineScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}