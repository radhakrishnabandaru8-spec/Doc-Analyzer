import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  User,
  Bot,
  Copy,
  Check,
  RefreshCw,
  Zap,
  FastForward,
  CornerDownLeft,
} from 'lucide-react';
import { ChatMessage, ChatSession, UploadedDocument } from '../../types';

interface ChatInterfaceProps {
  selectedDoc: UploadedDocument | null;
  activeSession: ChatSession | null;
  loading: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => void;
  copiedMsgId: string | null;
  onCopyMessage: (id: string, text: string) => void;
  typingMessageId?: string | null;
  onTypingComplete?: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  selectedDoc,
  activeSession,
  loading,
  onSendMessage,
  onClearChat,
  copiedMsgId,
  onCopyMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // State to track simulated typing animation for the latest AI message
  const [typingState, setTypingState] = useState<{
    msgId: string | null;
    fullText: string;
    displayedLength: number;
    isTyping: boolean;
  }>({
    msgId: null,
    fullText: '',
    displayedLength: 0,
    isTyping: false,
  });

  const animatedMsgRef = useRef<string | null>(null);

  // Identify latest AI message and trigger typing effect if new
  useEffect(() => {
    if (!activeSession || activeSession.messages.length === 0) return;

    const lastMsg = activeSession.messages[activeSession.messages.length - 1];
    
    // Only animate if last message is from AI and hasn't been animated in this session cycle yet
    if (lastMsg && lastMsg.sender === 'ai' && animatedMsgRef.current !== lastMsg.id) {
      // Don't animate initial greeting or if text is very short
      if (lastMsg.id.startsWith('msg_init_')) {
        animatedMsgRef.current = lastMsg.id;
        return;
      }

      animatedMsgRef.current = lastMsg.id;
      setTypingState({
        msgId: lastMsg.id,
        fullText: lastMsg.text,
        displayedLength: 0,
        isTyping: true,
      });
    }
  }, [activeSession?.messages]);

  // Typing Effect Loop
  useEffect(() => {
    if (!typingState.isTyping || !typingState.msgId) return;

    if (typingState.displayedLength < typingState.fullText.length) {
      const timer = setTimeout(() => {
        setTypingState((prev) => {
          // Increase by 2-4 characters per frame for natural typing cadence
          const step = Math.min(3, prev.fullText.length - prev.displayedLength);
          return {
            ...prev,
            displayedLength: prev.displayedLength + step,
          };
        });
      }, 15);

      return () => clearTimeout(timer);
    } else {
      setTypingState((prev) => ({ ...prev, isTyping: false }));
    }
  }, [typingState.isTyping, typingState.displayedLength, typingState.fullText]);

  // Auto Scroll logic whenever messages update, loading state changes, or typing updates
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, loading, typingState.displayedLength]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || loading) return;

    const textToSend = inputText.trim();
    setInputText('');
    
    // If typing was in progress, complete it immediately
    if (typingState.isTyping) {
      setTypingState((prev) => ({
        ...prev,
        displayedLength: prev.fullText.length,
        isTyping: false,
      }));
    }

    await onSendMessage(textToSend);
  };

  const handleSkipTyping = () => {
    setTypingState((prev) => ({
      ...prev,
      displayedLength: prev.fullText.length,
      isTyping: false,
    }));
  };

  const handleQuickPromptClick = (promptText: string) => {
    setInputText(promptText);
  };

  // Helper to format basic inline markdown (bold, inline code)
  const renderFormattedText = (text: string) => {
    // Split lines for formatting
    const lines = text.split('\n');
    return lines.map((line, lIdx) => {
      // Bold replacement pattern **bold**
      const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);
      return (
        <div key={lIdx} className={lIdx > 0 ? 'mt-1.5' : ''}>
          {parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pIdx} className="font-semibold text-white">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return (
                <code
                  key={pIdx}
                  className="px-1.5 py-0.5 rounded bg-white/10 text-indigo-300 font-mono text-[11px]"
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return part;
          })}
        </div>
      );
    });
  };

  const defaultSuggestedPrompts = [
    'Summarize key obligations',
    'What are the critical risks?',
    'Extract action items',
    'Explain main conclusions',
  ];

  return (
    <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-3xl flex flex-col backdrop-blur-2xl shadow-2xl overflow-hidden relative">
      {/* Header Bar */}
      <div className="p-4 sm:p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-blue-500/10 text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm sm:text-base font-bold text-white tracking-tight">
                {activeSession?.title || 'AI Document Assistant'}
              </h4>
             
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {selectedDoc ? (
                <span>
                  Context: <span className="text-indigo-300 font-medium">{selectedDoc.name}</span>
                </span>
              ) : (
                'Grounded Knowledge Base • Gemini 3.6 Flash'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {typingState.isTyping && (
            <button
              onClick={handleSkipTyping}
              className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
              title="Show full AI answer instantly"
            >
              <FastForward className="w-3.5 h-3.5" /> Skip Typing
            </button>
          )}

          <button
            onClick={onClearChat}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-400 hover:text-rose-300 border border-white/5 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Clear History
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6">
        {activeSession?.messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isAnimatingThisMsg =
            !isUser && typingState.isTyping && typingState.msgId === msg.id;

          const textToRender = isAnimatingThisMsg
            ? msg.text.slice(0, typingState.displayedLength)
            : msg.text;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3.5 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 shadow-lg ${
                  isUser
                    ? 'bg-gradient-to-tr from-indigo-600 to-blue-600 text-white shadow-indigo-500/20'
                    : 'bg-white/5 border border-white/10 text-indigo-400'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[85%] sm:max-w-[75%] space-y-1.5 ${isUser ? 'text-right' : ''}`}>
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed inline-block shadow-xl ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none border border-indigo-400/20'
                      : 'bg-white/[0.03] border border-white/10 text-slate-200 rounded-tl-none'
                  }`}
                >
                  {renderFormattedText(textToRender)}

                  {/* Typing Cursor Effect */}
                  {isAnimatingThisMsg && (
                    <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse rounded-sm align-middle" />
                  )}
                </div>

                <div
                  className={`flex items-center gap-2 text-[10px] text-slate-500 px-1 ${
                    isUser ? 'justify-end' : ''
                  }`}
                >
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {!isUser && (
                    <button
                      onClick={() => onCopyMessage(msg.id, msg.text)}
                      className="hover:text-slate-300 transition-colors p-0.5 rounded cursor-pointer"
                      title="Copy response"
                    >
                      {copiedMsgId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 inline" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 inline" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading / Thinking Animation Indicator */}
        {loading && (
          <div className="flex items-start gap-3.5 animate-in fade-in duration-200">
            <div className="w-9 h-9 rounded-2xl bg-white/5 border border-white/10 text-indigo-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 animate-spin text-indigo-400" />
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-slate-300 text-xs rounded-tl-none flex items-center gap-2.5">
              <span className="text-slate-400 font-medium">Gemini is analyzing document context</span>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.3s]" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      {selectedDoc && (
        <div className="px-4 sm:px-6 py-2 border-t border-white/5 bg-white/[0.005] flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold whitespace-nowrap flex items-center gap-1">
            <Zap className="w-3 h-3 text-indigo-400" /> Suggested:
          </span>
          {defaultSuggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickPromptClick(prompt)}
              className="text-[11px] px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all whitespace-nowrap cursor-pointer shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Form Bar */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-5 border-t border-white/5 bg-white/[0.01]">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              selectedDoc
                ? `Ask Gemini AI about "${selectedDoc.name}"...`
                : 'Ask any question regarding your documents...'
            }
            disabled={loading}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs sm:text-sm rounded-2xl pl-4 pr-12 py-3.5 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="absolute right-2 p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 border border-indigo-400/20 transition-all cursor-pointer"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 px-1">
          <span className="flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3" /> Press Enter to send message
          </span>
          <span>Powered by Gemini 3.6 Flash</span>
        </div>
      </form>
    </div>
  );
};
