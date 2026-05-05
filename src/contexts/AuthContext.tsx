import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface RegisteredUser {
  email: string;
  password: string;
  name: string;
  role: 'resident';
}

interface AuthContextType {
  registeredUsers: RegisteredUser[];
  registerUser: (email: string, password: string, name: string) => boolean;
  validateUser: (email: string, password: string) => RegisteredUser | null;
  userExists: (email: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);

  // Load users from localStorage on mount
  useEffect(() => {
    const storedUsers = localStorage.getItem('registeredUsers');
    if (storedUsers) {
      try {
        setRegisteredUsers(JSON.parse(storedUsers));
      } catch (error) {
        console.error('Error loading users from localStorage:', error);
      }
    }
  }, []);

  // Save users to localStorage whenever they change
  useEffect(() => {
    if (registeredUsers.length > 0) {
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
    }
  }, [registeredUsers]);

  const registerUser = (email: string, password: string, name: string): boolean => {
    // Check if user already exists
    if (userExists(email)) {
      return false;
    }

    const newUser: RegisteredUser = {
      email,
      password,
      name,
      role: 'resident'
    };

    setRegisteredUsers(prev => [...prev, newUser]);
    return true;
  };

  const validateUser = (email: string, password: string): RegisteredUser | null => {
    const user = registeredUsers.find(u => u.email === email && u.password === password);
    return user || null;
  };

  const userExists = (email: string): boolean => {
    return registeredUsers.some(u => u.email === email);
  };

  return (
    <AuthContext.Provider value={{
      registeredUsers,
      registerUser,
      validateUser,
      userExists
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
