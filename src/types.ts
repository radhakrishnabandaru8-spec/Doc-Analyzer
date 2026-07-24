export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  bio?: string;
  location?: string;
  memberSince: string;
}

export interface UploadedDocument {
  id: string;
  userId?: string;
  name: string;
  size: number;
  type: string;
  totalPages: number;
  wordCount: number;
  readingTimeMinutes: number;
  uploadDate: string;
  extractedText: string;
  fullText: string;
}

export interface ImportantTopic {
  title: string;
  description: string;
}

export interface InterviewQuestion {
  question: string;
  sampleAnswer: string;
}

export interface ActionItem {
  task: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface DocumentAnalysis {
  id: string;
  userId?: string;
  fileId: string;
  fileName: string;
  date: string;
  readingTimeMinutes: number;
  summary: string;
  keyPoints: string[];
  importantTopics: ImportantTopic[];
  interviewQuestions: InterviewQuestion[];
  actionItems: ActionItem[];
  keywords: string[];
  suggestions: string[];
  sentimentTone: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  userId?: string;
  fileId?: string;
  fileName?: string;
  title: string;
  lastUpdated: string;
  messages: ChatMessage[];
}

export interface AppSettings {
  themeMode: 'dark' | 'light';
  themeColor: 'blue' | 'indigo' | 'violet' | 'emerald' | 'cyan' | 'amber';
  notifications: boolean;
  autoAnalyze: boolean;
  rememberUser: boolean;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'ai';
}
