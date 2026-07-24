import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  MessageSquare,
  Plus,
  Trash2,
  FileText,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { LocalStorageManager } from '../utils/localStorage';
import { UploadedDocument, ChatSession, ChatMessage } from '../types';
import { useNotifications } from '../context/NotificationContext';
import { ChatInterface } from '../components/chat/ChatInterface';

export const ChatPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  const docIdParam = searchParams.get('doc');

  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<UploadedDocument | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);

  const [loading, setLoading] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  useEffect(() => {
    const docs = LocalStorageManager.getUploadedFiles();
    const chats = LocalStorageManager.getChatHistory();
    setDocuments(docs);
    setChatSessions(chats);

    // Determine initial document context
    let currentDoc: UploadedDocument | null = null;
    if (docs.length > 0) {
      if (docIdParam) {
        currentDoc = docs.find((d) => d.id === docIdParam) || docs[0];
      } else {
        currentDoc = docs[0];
      }
    }
    setSelectedDoc(currentDoc);

    // Find or create chat session for this document
    if (currentDoc) {
      const existing = chats.find((c) => c.fileId === currentDoc?.id);
      if (existing) {
        setActiveSession(existing);
      } else {
        createNewChatSession(currentDoc);
      }
    } else if (chats.length > 0) {
      setActiveSession(chats[0]);
    }
  }, [docIdParam]);

  const createNewChatSession = (doc?: UploadedDocument | null) => {
    const docToUse = doc !== undefined ? doc : selectedDoc;
    const newSession: ChatSession = {
      id: 'chat_' + Date.now(),
      fileId: docToUse?.id,
      fileName: docToUse?.name || 'General Document Query',
      title: docToUse ? `Q&A: ${docToUse.name}` : 'General AI Assistant',
      lastUpdated: new Date().toISOString(),
      messages: [
        {
          id: 'msg_init_' + Date.now(),
          sender: 'ai',
          text: docToUse
            ? `Hello! I am your AI Document Assistant for **${docToUse.name}**. Ask me any question, summary request, or clause explanation based on this document.`
            : 'Hello! Ask me any document analysis question or upload a PDF to get started.',
          timestamp: new Date().toISOString(),
        },
      ],
    };

    LocalStorageManager.saveChatSession(newSession);
    const updatedChats = LocalStorageManager.getChatHistory();
    setChatSessions(updatedChats);
    setActiveSession(newSession);
  };

  const handleSendMessage = async (userMsgText: string) => {
    if (!userMsgText.trim() || !activeSession || loading) return;

    const userMessage: ChatMessage = {
      id: 'msg_usr_' + Date.now(),
      sender: 'user',
      text: userMsgText.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...activeSession.messages, userMessage];
    const updatedSession: ChatSession = {
      ...activeSession,
      messages: updatedMessages,
      lastUpdated: new Date().toISOString(),
    };

    setActiveSession(updatedSession);
    LocalStorageManager.saveChatSession(updatedSession);
    setLoading(true);

    try {
      const response = await axios.post('/api/chat', {
        documentName: selectedDoc?.name || '',
        documentText: selectedDoc?.fullText || selectedDoc?.extractedText || '',
        message: userMsgText,
        chatHistory: updatedMessages,
      });

      const aiMessage: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        sender: 'ai',
        text: response.data.reply || 'No answer generated.',
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...updatedMessages, aiMessage];
      const finalSession: ChatSession = {
        ...updatedSession,
        messages: finalMessages,
        lastUpdated: new Date().toISOString(),
      };

      setActiveSession(finalSession);
      LocalStorageManager.saveChatSession(finalSession);
      setChatSessions(LocalStorageManager.getChatHistory());
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        sender: 'ai',
        text: 'Apologies, an error occurred while querying Gemini AI. Please check server logs or retry.',
        timestamp: new Date().toISOString(),
      };
      const finalMessages = [...updatedMessages, errorMessage];
      const finalSession = { ...updatedSession, messages: finalMessages };
      setActiveSession(finalSession);
      LocalStorageManager.saveChatSession(finalSession);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (!activeSession) return;
    const resetSession: ChatSession = {
      ...activeSession,
      messages: [
        {
          id: 'msg_init_' + Date.now(),
          sender: 'ai',
          text: 'Chat history cleared. How can I assist you with this document now?',
          timestamp: new Date().toISOString(),
        },
      ],
      lastUpdated: new Date().toISOString(),
    };
    setActiveSession(resetSession);
    LocalStorageManager.saveChatSession(resetSession);
    setChatSessions(LocalStorageManager.getChatHistory());
    addToast('Chat Cleared', 'Conversation history has been reset.', 'info');
  };

  const handleDeleteSession = (sessionId: string) => {
    LocalStorageManager.deleteChatSession(sessionId);
    const updated = LocalStorageManager.getChatHistory();
    setChatSessions(updated);
    if (activeSession?.id === sessionId) {
      if (updated.length > 0) {
        setActiveSession(updated[0]);
      } else {
        createNewChatSession(selectedDoc);
      }
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col md:flex-row gap-6 animate-in fade-in duration-300">
      {/* Left Chat History & Context Sidebar */}
      <div className="w-full md:w-80 shrink-0 bg-white/[0.03] border border-white/5 rounded-3xl p-5 flex flex-col justify-between backdrop-blur-2xl shadow-2xl overflow-hidden">
        <div className="space-y-5 overflow-y-auto pr-1">
          {/* Document Context Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Document Context
              </label>
              <button
                onClick={() => navigate('/upload')}
                className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <UploadCloud className="w-3 h-3" /> Upload PDF
              </button>
            </div>

            <div className="relative">
              <select
                value={selectedDoc?.id || ''}
                onChange={(e) => {
                  const found = (documents || []).find((d) => d && d.id === e.target.value);
                  setSelectedDoc(found || null);
                  if (found) {
                    const existingSession = chatSessions.find((c) => c && c.fileId === found.id);
                    if (existingSession) {
                      setActiveSession(existingSession);
                    } else {
                      createNewChatSession(found);
                    }
                  }
                }}
                className="w-full bg-white/5 border border-white/10 text-xs text-white rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500/50 appearance-none cursor-pointer"
              >
                {!documents || documents.length === 0 ? (
                  <option value="" className="bg-slate-900 text-slate-300">
                    No Uploaded Documents
                  </option>
                ) : (
                  documents.filter((d) => Boolean(d && d.id)).map((d) => (
                    <option key={d.id} value={d.id} className="bg-slate-900 text-slate-200">
                      📄 {d.name || 'Document'} ({d.totalPages || 1} pages)
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <button
            onClick={() => createNewChatSession(selectedDoc)}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-500/5"
          >
            <Plus className="w-4 h-4" /> Start New 
          </button>

          {/* Saved Sessions List */}
          <div className="space-y-2 pt-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
              Conversation Threads
            </span>
            {chatSessions.length === 0 ? (
              <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 text-center text-xs text-slate-500">
                No active threads yet.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
                {chatSessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => setActiveSession(session)}
                    className={`p-3 rounded-xl text-xs flex items-center justify-between gap-2 cursor-pointer transition-all group ${
                      activeSession?.id === session.id
                        ? 'bg-white/10 border border-white/15 text-white font-semibold shadow-lg'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.03] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <MessageSquare className="w-4 h-4 shrink-0 text-indigo-400" />
                      <div className="overflow-hidden">
                        <p className="truncate text-xs">{session.title}</p>
                        <p className="text-[10px] text-slate-500">
                          {new Date(session.lastUpdated).toLocaleDateString([], {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSession(session.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity cursor-pointer"
                      title="Delete Thread"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info Card at bottom of sidebar */}
        <div className="pt-4 border-t border-white/5 text-[11px] text-slate-500 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Q&A Persistence
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Chat history is synchronized in real-time with LocalStorage.
          </p>
        </div>
      </div>

      {/* Main Chat Interface */}
      <ChatInterface
        selectedDoc={selectedDoc}
        activeSession={activeSession}
        loading={loading}
        onSendMessage={handleSendMessage}
        onClearChat={handleClearChat}
        copiedMsgId={copiedMsgId}
        onCopyMessage={handleCopyMessage}
      />
    </div>
  );
};

