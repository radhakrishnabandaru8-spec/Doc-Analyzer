import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { LocalStorageManager } from '../utils/localStorage';

interface AuthContextType {
  user: UserProfile | null;
  isLoggedIn: boolean;
  login: (email: string, password?: string, name?: string) => boolean;
  register: (name: string, email: string, password?: string) => boolean;
  logout: () => void;
  updateProfile: (updatedData: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => LocalStorageManager.getUser());
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const storedLoggedIn = localStorage.getItem('isLoggedIn');
    if (storedLoggedIn === null) {
      LocalStorageManager.setIsLoggedIn(true);
      return true;
    }
    return storedLoggedIn === 'true';
  });

  useEffect(() => {
    if (isLoggedIn && !user) {
      const defaultProf = LocalStorageManager.getProfile();
      setUser(defaultProf);
    }
  }, [isLoggedIn, user]);

  const login = (email: string, password?: string, name?: string): boolean => {
    const cleanEmail = email.toLowerCase().trim();
    const registered = LocalStorageManager.findRegisteredUser(cleanEmail);

    let activeProfile: UserProfile;
    if (registered) {
      activeProfile = registered.profile;
      if (name && name.trim()) {
        activeProfile = { ...activeProfile, name: name.trim() };
      }
    } else {
      // Create user record for this email
      const userId = 'usr_' + Date.now();
      activeProfile = {
        id: userId,
        name: name?.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
        role: 'Document Analyst',
        bio: 'Authenticated Workspace Member',
        location: 'Global',
        memberSince: new Date().toISOString(),
      };
      LocalStorageManager.saveRegisteredUser({
        id: userId,
        name: activeProfile.name,
        email: cleanEmail,
        password,
        profile: activeProfile,
      });
    }

    LocalStorageManager.setProfile(activeProfile);
    LocalStorageManager.setIsLoggedIn(true);
    setUser(activeProfile);
    setIsLoggedIn(true);

    LocalStorageManager.addNotification({
      title: 'Login Successful',
      message: `Welcome back, ${activeProfile.name}! Workspace loaded.`,
      type: 'success',
    });

    return true;
  };

  const register = (name: string, email: string, password?: string): boolean => {
    const cleanEmail = email.toLowerCase().trim();
    const userId = 'usr_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    const newUser: UserProfile = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      bio: 'Registered Doc Analyzer Member',
      location: 'Global',
      memberSince: new Date().toISOString(),
    };

    LocalStorageManager.saveRegisteredUser({
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      password,
      profile: newUser,
    });

    LocalStorageManager.setProfile(newUser);
    LocalStorageManager.setIsLoggedIn(true);
    setUser(newUser);
    setIsLoggedIn(true);

    LocalStorageManager.addNotification({
      title: 'Account Created & Signed In',
      message: `Welcome aboard ${name}! Your private workspace and history store are active.`,
      type: 'success',
    });

    return true;
  };

  const logout = () => {
    LocalStorageManager.setIsLoggedIn(false);
    setIsLoggedIn(false);
  };

  const updateProfile = (updatedData: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updatedData };
    LocalStorageManager.setProfile(updated);
    setUser(updated);

    // Update in registered accounts
    const reg = LocalStorageManager.findRegisteredUser(updated.email);
    if (reg) {
      LocalStorageManager.saveRegisteredUser({
        ...reg,
        name: updated.name,
        profile: updated,
      });
    }

    LocalStorageManager.addNotification({
      title: 'Profile Saved',
      message: 'Your personal account profile details were updated.',
      type: 'info',
    });
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
