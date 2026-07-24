import React, { createContext, useContext, useState, useEffect } from 'react';
import { NotificationItem } from '../types';
import { LocalStorageManager } from '../utils/localStorage';

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  addToast: (title: string, message: string, type?: NotificationItem['type']) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    LocalStorageManager.getNotifications()
  );
  const [toast, setToast] = useState<NotificationItem | null>(null);

  useEffect(() => {
    LocalStorageManager.setNotifications(notifications);
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const addToast = (title: string, message: string, type: NotificationItem['type'] = 'info') => {
    const newNotif: NotificationItem = {
      id: 'notif_' + Date.now(),
      title,
      message,
      date: new Date().toISOString(),
      read: false,
      type,
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setToast(newNotif);

    setTimeout(() => {
      setToast((current) => (current?.id === newNotif.id ? null : current));
    }, 4500);
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addToast,
        markAsRead,
        markAllAsRead,
        clearAll,
      }}
    >
      {children}
      {/* Toast Notification Popup */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-zinc-900/95 dark:bg-zinc-800/95 border border-zinc-700/60 text-white px-5 py-3.5 rounded-xl shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300">
          <div
            className={`w-3 h-3 rounded-full ${
              toast.type === 'success'
                ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                : toast.type === 'ai'
                ? 'bg-indigo-400 shadow-[0_0_8px_#818cf8]'
                : toast.type === 'warning'
                ? 'bg-amber-400'
                : 'bg-cyan-400'
            }`}
          />
          <div>
            <h5 className="font-medium text-sm text-zinc-100">{toast.title}</h5>
            <p className="text-xs text-zinc-400">{toast.message}</p>
          </div>
          <button
            onClick={() => setToast(null)}
            className="ml-3 text-zinc-500 hover:text-zinc-300 text-sm font-bold"
          >
            ✕
          </button>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
};
