import React from 'react';
import { UploadCloud, FileText, Sparkles, FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  icon?: 'upload' | 'file' | 'ai' | 'folder';
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'folder',
  title,
  description,
  actionText,
  onAction,
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'upload':
        return <UploadCloud className="w-10 h-10 text-indigo-400" />;
      case 'file':
        return <FileText className="w-10 h-10 text-indigo-400" />;
      case 'ai':
        return <Sparkles className="w-10 h-10 text-indigo-400" />;
      default:
        return <FolderOpen className="w-10 h-10 text-indigo-400" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-3xl bg-white/[0.02] border-2 border-dashed border-white/10 backdrop-blur-xl shadow-2xl my-6 max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      {/* Decorative Glow Icon Circle */}
      <div className="relative mb-6">
        <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500/20 via-blue-500/20 to-cyan-500/20 rounded-full blur-xl animate-pulse" />
        <div className="relative w-20 h-20 rounded-2xl bg-indigo-500/10 border border-white/10 flex items-center justify-center shadow-2xl">
          {renderIcon()}
        </div>
      </div>

      <h3 className="text-xl font-bold text-white tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-8">{description}</p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-xl shadow-indigo-600/20 border border-indigo-400/20 transition-all duration-200 flex items-center gap-2 group cursor-pointer"
        >
          <UploadCloud className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
          {actionText}
        </button>
      )}
    </div>
  );
};
