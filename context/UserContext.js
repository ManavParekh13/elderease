import React, { createContext, useState } from 'react';

export const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState({
    name: '',
    age: '',
    medicalCondition: '',
    emergencyContact1: {
      name: '',
      phone: ''
    },
    emergencyContact2: {
      name: '',
      phone: ''
    },
    language: 'en'
  });

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}