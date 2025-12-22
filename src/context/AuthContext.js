import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load session on startup
  useEffect(() => {
    const loadSession = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('userData');
        if (jsonValue != null) {
          const parsedData = JSON.parse(jsonValue);
          
          // 30-Day Expiry Check
          const now = new Date().getTime();
          const thirtyDays = 30 * 24 * 60 * 60 * 1000;
          
          if (now - parsedData.loginTimestamp > thirtyDays) {
            await logout();
          } else {
            setUserData(parsedData);
            setIsLoggedIn(true);
          }
        }
      } catch (e) {
        console.error("Error loading session", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();
  }, []);

  const login = async (data) => {
    try {
      const sessionData = {
        ...data,
        loginTimestamp: new Date().getTime(),
      };
      // ✅ Use AsyncStorage instead of localStorage
      await AsyncStorage.setItem('userData', JSON.stringify(sessionData));
      setUserData(sessionData);
      setIsLoggedIn(true);
    } catch (e) {
      console.error("Error saving session", e);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('userData');
      setUserData(null);
      setIsLoggedIn(false);
    } catch (e) {
      console.error("Error clearing session", e);
    }
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, userData, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);