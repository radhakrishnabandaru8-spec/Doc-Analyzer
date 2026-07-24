import {
  UserProfile,
  UploadedDocument,
  DocumentAnalysis,
  ChatSession,
  AppSettings,
  NotificationItem,
} from '../types';

export const STORAGE_KEYS = {
  USER: 'user',
  IS_LOGGED_IN: 'isLoggedIn',
  UPLOADED_FILES: 'uploadedFiles',
  ANALYSIS_HISTORY: 'analysisHistory',
  CHAT_HISTORY: 'chatHistory',
  PROFILE: 'profile',
  SETTINGS: 'settings',
  THEME: 'theme',
  NOTIFICATIONS: 'notifications',
  REGISTERED_USERS: 'registered_users_db',
} as const;

export interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  profile: UserProfile;
}

// Default Settings
export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'dark',
  themeColor: 'cyan',
  notifications: true,
  autoAnalyze: true,
  rememberUser: true,
};

// Default Profile
export const DEFAULT_PROFILE: UserProfile = {
  id: 'usr_default_01',
  name: 'Alex Morgan',
  email: 'alex.morgan@saas.ai',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  bio: 'Passionate about AI systems, document intelligence, and rapid workflow optimization.',
  location: 'San Francisco, CA',
  memberSince: new Date().toISOString(),
};

// Default Notifications
export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_welcome',
    userId: 'usr_default_01',
    title: 'Welcome to Doc Analyzer!',
    message: 'Upload your first PDF to generate executive summaries and Q&A chat capabilities.',
    date: new Date().toISOString(),
    read: false,
    type: 'info',
  },
  {
    id: 'notif_system',
    userId: 'usr_default_01',
    title: 'Gemini 3.6 Flash Active',
    message: 'High-speed document parsing engine initialized with 30k token context support.',
    date: new Date(Date.now() - 3600000).toISOString(),
    read: true,
    type: 'ai',
  },
];

// Helper wrapper functions
export function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return defaultValue;
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error reading LocalStorage key "${key}":`, error);
    return defaultValue;
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing LocalStorage key "${key}":`, error);
  }
}

export function removeStorageItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing LocalStorage key "${key}":`, error);
  }
}

// Helper to get active user ID for scoping data
const getCurrentUserId = (): string => {
  try {
    const prof = getStorageItem<UserProfile | null>(STORAGE_KEYS.PROFILE, null);
    if (prof && prof.id) return prof.id;
    if (prof && prof.email) return prof.email.toLowerCase().trim();
  } catch (e) {
    console.error('Error getting current user id:', e);
  }
  return 'usr_default_01';
};

// Specialized LocalStorage getters & setters
export const LocalStorageManager = {
  // User Accounts Database
  getRegisteredUsers: (): RegisteredAccount[] => getStorageItem<RegisteredAccount[]>(STORAGE_KEYS.REGISTERED_USERS, []),
  saveRegisteredUser: (acc: RegisteredAccount) => {
    const users = LocalStorageManager.getRegisteredUsers();
    const filtered = users.filter((u) => u.email.toLowerCase() !== acc.email.toLowerCase());
    setStorageItem(STORAGE_KEYS.REGISTERED_USERS, [...filtered, acc]);
  },
  findRegisteredUser: (email: string): RegisteredAccount | undefined => {
    const users = LocalStorageManager.getRegisteredUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
  },

  // User & Auth Session
  getUser: (): UserProfile | null => getStorageItem<UserProfile | null>(STORAGE_KEYS.USER, DEFAULT_PROFILE),
  setUser: (user: UserProfile | null) => setStorageItem(STORAGE_KEYS.USER, user),
  
  getIsLoggedIn: (): boolean => {
    const val = localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
    return val === 'true';
  },
  setIsLoggedIn: (isLoggedIn: boolean) => localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, isLoggedIn ? 'true' : 'false'),

  // Uploaded Files (Isolated per user)
  getUploadedFiles: (): UploadedDocument[] => {
    const activeUserId = getCurrentUserId();
    const allFiles = getStorageItem<UploadedDocument[]>(STORAGE_KEYS.UPLOADED_FILES, []);
    return allFiles.filter(
      (f): f is UploadedDocument =>
        Boolean(f && typeof f === 'object' && f.id && (f.userId === activeUserId || (!f.userId && activeUserId === 'usr_default_01')))
    );
  },
  setUploadedFiles: (files: UploadedDocument[]) => {
    const activeUserId = getCurrentUserId();
    const allFiles = getStorageItem<UploadedDocument[]>(STORAGE_KEYS.UPLOADED_FILES, []);
    // Keep other users' files intact
    const otherUsersFiles = allFiles.filter((f) => f && f.userId && f.userId !== activeUserId);
    const updatedUserFiles = (files || []).map((f) => ({ ...f, userId: f.userId || activeUserId }));
    setStorageItem(STORAGE_KEYS.UPLOADED_FILES, [...updatedUserFiles, ...otherUsersFiles]);
  },
  addUploadedFile: (file: UploadedDocument) => {
    if (!file || !file.id) return;
    const activeUserId = getCurrentUserId();
    const fileWithUser = { ...file, userId: file.userId || activeUserId };
    const allFiles = getStorageItem<UploadedDocument[]>(STORAGE_KEYS.UPLOADED_FILES, []);
    const filtered = allFiles.filter((f) => f && f.id !== file.id);
    setStorageItem(STORAGE_KEYS.UPLOADED_FILES, [fileWithUser, ...filtered]);
  },
  removeUploadedFile: (id: string) => {
    const allFiles = getStorageItem<UploadedDocument[]>(STORAGE_KEYS.UPLOADED_FILES, []);
    setStorageItem(
      STORAGE_KEYS.UPLOADED_FILES,
      allFiles.filter((f) => f && f.id !== id)
    );
  },

  // Analysis History (Isolated per user)
  getAnalysisHistory: (): DocumentAnalysis[] => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<DocumentAnalysis[]>(STORAGE_KEYS.ANALYSIS_HISTORY, []);
    return all.filter(
      (a): a is DocumentAnalysis =>
        Boolean(a && typeof a === 'object' && a.id && (a.userId === activeUserId || (!a.userId && activeUserId === 'usr_default_01')))
    );
  },
  setAnalysisHistory: (history: DocumentAnalysis[]) => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<DocumentAnalysis[]>(STORAGE_KEYS.ANALYSIS_HISTORY, []);
    const otherUsersHistory = all.filter((a) => a && a.userId && a.userId !== activeUserId);
    const updatedUserHistory = (history || []).map((a) => ({ ...a, userId: a.userId || activeUserId }));
    setStorageItem(STORAGE_KEYS.ANALYSIS_HISTORY, [...updatedUserHistory, ...otherUsersHistory]);
  },
  addAnalysis: (analysis: DocumentAnalysis) => {
    if (!analysis || !analysis.id) return;
    const activeUserId = getCurrentUserId();
    const itemWithUser = { ...analysis, userId: analysis.userId || activeUserId };
    const all = getStorageItem<DocumentAnalysis[]>(STORAGE_KEYS.ANALYSIS_HISTORY, []);
    const filtered = all.filter((a) => a && a.id !== analysis.id);
    setStorageItem(STORAGE_KEYS.ANALYSIS_HISTORY, [itemWithUser, ...filtered]);
  },
  removeAnalysis: (id: string) => {
    const all = getStorageItem<DocumentAnalysis[]>(STORAGE_KEYS.ANALYSIS_HISTORY, []);
    setStorageItem(
      STORAGE_KEYS.ANALYSIS_HISTORY,
      all.filter((a) => a && a.id !== id)
    );
  },

  // Chat History (Isolated per user)
  getChatHistory: (): ChatSession[] => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<ChatSession[]>(STORAGE_KEYS.CHAT_HISTORY, []);
    return all.filter(
      (c): c is ChatSession =>
        Boolean(c && typeof c === 'object' && c.id && (c.userId === activeUserId || (!c.userId && activeUserId === 'usr_default_01')))
    );
  },
  setChatHistory: (chats: ChatSession[]) => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<ChatSession[]>(STORAGE_KEYS.CHAT_HISTORY, []);
    const otherUsersChats = all.filter((c) => c && c.userId && c.userId !== activeUserId);
    const updatedUserChats = (chats || []).map((c) => ({ ...c, userId: c.userId || activeUserId }));
    setStorageItem(STORAGE_KEYS.CHAT_HISTORY, [...updatedUserChats, ...otherUsersChats]);
  },
  saveChatSession: (session: ChatSession) => {
    const activeUserId = getCurrentUserId();
    const sessionWithUser = { ...session, userId: session.userId || activeUserId };
    const all = getStorageItem<ChatSession[]>(STORAGE_KEYS.CHAT_HISTORY, []);
    const existingIndex = all.findIndex((c) => c.id === session.id);
    let updated: ChatSession[];
    if (existingIndex >= 0) {
      updated = [...all];
      updated[existingIndex] = sessionWithUser;
    } else {
      updated = [sessionWithUser, ...all];
    }
    setStorageItem(STORAGE_KEYS.CHAT_HISTORY, updated);
  },
  deleteChatSession: (id: string) => {
    const all = getStorageItem<ChatSession[]>(STORAGE_KEYS.CHAT_HISTORY, []);
    setStorageItem(
      STORAGE_KEYS.CHAT_HISTORY,
      all.filter((c) => c && c.id !== id)
    );
  },

  // Profile
  getProfile: (): UserProfile => getStorageItem<UserProfile>(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
  setProfile: (profile: UserProfile) => {
    setStorageItem(STORAGE_KEYS.PROFILE, profile);
    setStorageItem(STORAGE_KEYS.USER, profile);
  },

  // Settings
  getSettings: (): AppSettings => getStorageItem<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
  setSettings: (settings: AppSettings) => setStorageItem(STORAGE_KEYS.SETTINGS, settings),

  // Theme
  getTheme: (): 'dark' | 'light' => getStorageItem<'dark' | 'light'>(STORAGE_KEYS.THEME, 'dark'),
  setTheme: (theme: 'dark' | 'light') => setStorageItem(STORAGE_KEYS.THEME, theme),

  // Notifications (Isolated per user)
  getNotifications: (): NotificationItem[] => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    return all.filter(
      (n): n is NotificationItem =>
        Boolean(n && typeof n === 'object' && n.id && (n.userId === activeUserId || (!n.userId && activeUserId === 'usr_default_01')))
    );
  },
  setNotifications: (notifications: NotificationItem[]) => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    const otherUsersNotifs = all.filter((n) => n && n.userId && n.userId !== activeUserId);
    const updatedUserNotifs = (notifications || []).map((n) => ({ ...n, userId: n.userId || activeUserId }));
    setStorageItem(STORAGE_KEYS.NOTIFICATIONS, [...updatedUserNotifs, ...otherUsersNotifs]);
  },
  addNotification: (notif: Omit<NotificationItem, 'id' | 'date' | 'read'>) => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    const newItem: NotificationItem = {
      ...notif,
      id: 'notif_' + Date.now(),
      userId: activeUserId,
      date: new Date().toISOString(),
      read: false,
    };
    setStorageItem(STORAGE_KEYS.NOTIFICATIONS, [newItem, ...all]);
  },
  markNotificationAsRead: (id: string) => {
    const all = getStorageItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
    setStorageItem(STORAGE_KEYS.NOTIFICATIONS, updated);
  },
  markAllNotificationsAsRead: () => {
    const activeUserId = getCurrentUserId();
    const all = getStorageItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    const updated = all.map((n) => (n.userId === activeUserId || !n.userId ? { ...n, read: true } : n));
    setStorageItem(STORAGE_KEYS.NOTIFICATIONS, updated);
  },

  // Complete Application Reset
  resetAll: () => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    setStorageItem(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
    setStorageItem(STORAGE_KEYS.USER, DEFAULT_PROFILE);
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    setStorageItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    setStorageItem(STORAGE_KEYS.THEME, 'dark');
    setStorageItem(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    setStorageItem(STORAGE_KEYS.UPLOADED_FILES, []);
    setStorageItem(STORAGE_KEYS.ANALYSIS_HISTORY, []);
    setStorageItem(STORAGE_KEYS.CHAT_HISTORY, []);
  },
};
