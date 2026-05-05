import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface User {
  name: string;
  email: string;
  role: 'resident' | 'admin';
}

interface UserContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  getAvatar: (email: string) => string | null;
  setAvatar: (email: string, dataUrl: string) => void;
  currentAvatar: string | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [avatars, setAvatars] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('brgy_avatars') || '{}'); }
    catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem('brgy_avatars', JSON.stringify(avatars));
  }, [avatars]);

  const login = (userData: User) => setUser(userData);
  const logout = () => setUser(null);
  const updateUser = (userData: Partial<User>) => {
    if (user) setUser({ ...user, ...userData });
  };

  const getAvatar = (email: string) => avatars[email] || null;
  const setAvatar = (email: string, dataUrl: string) => {
    setAvatars(prev => ({ ...prev, [email]: dataUrl }));
  };

  const currentAvatar = user ? (avatars[user.email] || null) : null;

  return (
    <UserContext.Provider value={{ user, login, logout, updateUser, getAvatar, setAvatar, currentAvatar }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
}