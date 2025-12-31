import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  email: string;
}

interface AuthContextType {
  currentUser: User | null;
  isAdmin: boolean;
  login: (email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('ces_lite_user_email');
    return stored ? { email: stored } : null;
  });

  const adminEmail = "contact@hibo.ai";
  const isAdmin = currentUser?.email?.toLowerCase() === adminEmail;

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ces_lite_user_email', currentUser.email);
    } else {
      localStorage.removeItem('ces_lite_user_email');
    }
  }, [currentUser]);

  const login = (email: string) => {
    setCurrentUser({ email });
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
