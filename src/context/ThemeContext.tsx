import React, { createContext, useContext, useState, useEffect } from 'react';
import { LocalStorageManager } from '../utils/localStorage';
import { AppSettings } from '../types';

interface ThemeContextType {
  mode: 'dark' | 'light';
  color: AppSettings['themeColor'];
  toggleThemeMode: () => void;
  setThemeColor: (color: AppSettings['themeColor']) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => LocalStorageManager.getSettings());

  useEffect(() => {
    const root = document.documentElement;
    if (settings.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-theme-color', settings.themeColor);
  }, [settings.themeMode, settings.themeColor]);

  const toggleThemeMode = () => {
    const newMode = settings.themeMode === 'dark' ? 'light' : 'dark';
    const updated = { ...settings, themeMode: newMode };
    setSettings(updated);
    LocalStorageManager.setSettings(updated);
    LocalStorageManager.setTheme(newMode);
  };

  const setThemeColor = (color: AppSettings['themeColor']) => {
    const updated = { ...settings, themeColor: color };
    setSettings(updated);
    LocalStorageManager.setSettings(updated);
  };

  return (
    <ThemeContext.Provider
      value={{
        mode: settings.themeMode,
        color: settings.themeColor,
        toggleThemeMode,
        setThemeColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
