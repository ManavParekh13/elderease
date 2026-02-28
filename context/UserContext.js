import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem('userId');
      if (storedUser) setUserId(storedUser);
    };
    loadUser();
  }, []);

  const saveUser = async (id) => {
    await AsyncStorage.setItem('userId', id);
    setUserId(id);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('userId');
    setUserId(null);
  };

  return (
    <UserContext.Provider value={{ userId, saveUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};