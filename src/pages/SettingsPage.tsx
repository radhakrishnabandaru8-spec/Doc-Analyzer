import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Palette,
  Bell,
  RotateCcw,
  LogOut,
  ShieldCheck,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { LocalStorageManager } from '../utils/localStorage';
import { Card } from '../components/common/Card';
import { useNotifications } from '../context/NotificationContext';
import { AppSettings } from '../types';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { mode, color, toggleThemeMode, setThemeColor } = useTheme();
  const { logout } = useAuth();
  const { addToast } = useNotifications();

  const [settings, setSettings] = useState<AppSettings>(() =>
    LocalStorageManager.getSettings()
  );
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const themeColors: Array<{ id: AppSettings['themeColor']; label: string; bg: string }> = [
    { id: 'indigo', label: 'Indigo Velvet', bg: 'bg-indigo-600' },
    { id: 'violet', label: 'Royal Violet', bg: 'bg-violet-600' },
    { id: 'emerald', label: 'Emerald Tech', bg: 'bg-emerald-600' },
    { id: 'cyan', label: 'Cyber Cyan', bg: 'bg-cyan-500' },
    { id: 'amber', label: 'Amber Gold', bg: 'bg-amber-500' },
  ];

  const handleNotificationToggle = () => {
    const updated = { ...settings, notifications: !settings.notifications };
    setSettings(updated);
    LocalStorageManager.setSettings(updated);
    addToast(
      'Notification Preference',
      `System toasts ${updated.notifications ? 'enabled' : 'disabled'}.`,
      'info'
    );
  };

  const handleAutoAnalyzeToggle = () => {
    const updated = { ...settings, autoAnalyze: !settings.autoAnalyze };
    setSettings(updated);
    LocalStorageManager.setSettings(updated);
    addToast(
      'Auto-Analysis',
      `Auto-trigger Gemini analysis on upload ${updated.autoAnalyze ? 'enabled' : 'disabled'}.`,
      'info'
    );
  };

  const handleResetApp = () => {
    LocalStorageManager.resetAll();
    setShowConfirmReset(false);
    addToast('Application Reset', 'All LocalStorage state has been re-initialized to default.', 'warning');
    setTimeout(() => {
      window.location.href = '/';
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-2xl flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">System Preferences</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Configure UI themes, notifications, and LocalStorage application state
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* 1. Appearance & Theme */}
        <Card
          title="Appearance & Theme Mode"
          icon={<Palette className="w-5 h-5 text-indigo-400" />}
        >
          <div className="space-y-6">
            {/* Dark / Light Mode */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/50">
              <div className="flex items-center gap-3">
                {mode === 'dark' ? (
                  <Moon className="w-5 h-5 text-indigo-400" />
                ) : (
                  <Sun className="w-5 h-5 text-amber-400" />
                )}
                <div>
                  <h5 className="text-xs font-bold text-zinc-100">Theme Mode</h5>
                  <p className="text-[11px] text-zinc-400">
                    Currently using <span className="capitalize font-semibold text-zinc-200">{mode}</span> mode
                  </p>
                </div>
              </div>

              <button
                onClick={toggleThemeMode}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
              >
                Switch to {mode === 'dark' ? 'Light' : 'Dark'} Mode
              </button>
            </div>

            {/* Accent Color Selection */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-3">
                Accent Theme Color
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {themeColors.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setThemeColor(c.id)}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                      color === c.id
                        ? 'border-indigo-500 bg-indigo-500/10 text-white font-semibold shadow-lg'
                        : 'border-zinc-700/60 bg-zinc-800/30 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full ${c.bg} shrink-0`} />
                    <span className="text-xs truncate">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* 2. Notification Preferences */}
        <Card
          title="Notification Preferences"
          icon={<Bell className="w-5 h-5 text-indigo-400" />}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/50">
              <div>
                <h5 className="text-xs font-bold text-zinc-100">System Toast Notifications</h5>
                <p className="text-[11px] text-zinc-400">
                  Display real-time popup toasts when files process or state changes
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={handleNotificationToggle}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
              </label>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/50">
              <div>
                <h5 className="text-xs font-bold text-zinc-100">Auto-Analyze Uploads</h5>
                <p className="text-[11px] text-zinc-400">
                  Automatically invoke Gemini AI analysis immediately after uploading documents
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoAnalyze}
                  onChange={handleAutoAnalyzeToggle}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
              </label>
            </div>
          </div>
        </Card>

        {/* 3. LocalStorage Reset & Session */}
        <Card
          title="Database & Session Control"
          icon={<RotateCcw className="w-5 h-5 text-rose-400" />}
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h5 className="text-xs font-bold text-rose-200">Reset Application State</h5>
                <p className="text-[11px] text-rose-300/80">
                  Clears all LocalStorage items (uploaded files, analysis history, chats, profile)
                </p>
              </div>

              <button
                onClick={() => setShowConfirmReset(true)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md transition-all shrink-0 cursor-pointer"
              >
                Reset Application
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/50 flex items-center justify-between">
              <div>
                <h5 className="text-xs font-bold text-zinc-100">Sign Out Session</h5>
                <p className="text-[11px] text-zinc-400">End your current session safely</p>
              </div>

              <button
                onClick={() => {
                  logout();
                  navigate('/auth');
                }}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-rose-400 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Confirm Reset Modal */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Confirm Reset?</h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Are you sure you want to clear all LocalStorage keys? This will remove all uploaded documents, analysis history, and chat sessions.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowConfirmReset(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={handleResetApp}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-500 shadow-lg"
              >
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
