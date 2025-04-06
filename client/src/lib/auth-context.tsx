import React, { createContext, useContext, useState, useEffect } from 'react';
import { isUserLoggedIn } from './utils';

interface AuthContextType {
  isLoggedIn: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check login status on component mount
    setIsLoggedIn(isUserLoggedIn());
  }, []);

  const login = () => {
    // In a real app, you would handle actual login logic here
    setIsLoggedIn(true);
    // You might also set a token in localStorage or cookies
  };

  const logout = () => {
    // In a real app, you would clear tokens and perform logout logic
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}