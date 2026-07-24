import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  History,
  Search,
  Filter,
  ArrowUpDown,
  Trash2,
  Download,
  Eye,
  Sparkles,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { LocalStorageManager } from '../utils/localStorage';
import { DocumentAnalysis, UploadedDocument } from '../types';
import { useNotifications } from '../context/NotificationContext';
import { EmptyState } from '../components/common/EmptyState';

export const HistoryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  const queryParam = searchParams.get('q') || '';

  const [analyses, setAnalyses] = useState<DocumentAnalysis[]>([]);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [showConfirmDeleteAll, setShowConfirmDeleteAll] = useState(false);

  useEffect(() => {
    setAnalyses(LocalStorageManager.getAnalysisHistory());
    setDocuments(LocalStorageManager.getUploadedFiles());
  }, []);

  const handleDeleteItem = (analysisId: string, fileId: string) => {
    LocalStorageManager.removeAnalysis(analysisId);
    LocalStorageManager.removeUploadedFile(fileId);
    setAnalyses(LocalStorageManager.getAnalysisHistory());
    setDocuments(LocalStorageManager.getUploadedFiles());
    addToast('Deleted', 'Document & analysis removed from LocalStorage.', 'info');
  };

  const handleDeleteAll = () => {
    LocalStorageManager.setAnalysisHistory([]);
    LocalStorageManager.setUploadedFiles([]);
    LocalStorageManager.setChatHistory([]);
    setAnalyses([]);
    setDocuments([]);
    setShowConfirmDeleteAll(false);
    addToast('Reset Complete', 'All history items cleared from LocalStorage.', 'info');
  };

  const handleDownloadAnalysis = (analysis: DocumentAnalysis) => {
    const blob = new Blob([JSON.stringify(analysis, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${analysis.fileName}_analysis.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded', 'Analysis exported successfully.', 'success');
  };

  // Filter & Sort
  const filteredAnalyses = analyses
    .filter((a) => {
      const query = searchQuery.toLowerCase();
      return (
        a.fileName.toLowerCase().includes(query) ||
        a.summary.toLowerCase().includes(query) ||
        a.keywords.some((k) => k.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        const timeA = new Date(a.date).getTime();
        const timeB = new Date(b.date).getTime();
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      } else {
        return sortOrder === 'desc'
          ? b.fileName.localeCompare(a.fileName)
          : a.fileName.localeCompare(b.fileName);
      }
    });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Analysis History</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {analyses.length} saved document analyses stored in LocalStorage
            </p>
          </div>
        </div>

        {analyses.length > 0 && (
          <button
            onClick={() => setShowConfirmDeleteAll(true)}
            className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Clear All History
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      {analyses.length > 0 && (
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history by filename, keyword, summary..."
              className="w-full bg-zinc-800/60 border border-zinc-700/60 text-zinc-100 text-xs rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Filter className="w-4 h-4" /> Sort:
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'name')}
              className="bg-zinc-800 border border-zinc-700/60 text-xs text-zinc-100 rounded-xl px-3 py-2"
            >
              <option value="date">Date Uploaded</option>
              <option value="name">File Name</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="p-2 rounded-xl bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs flex items-center gap-1"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>{sortOrder === 'desc' ? 'Desc' : 'Asc'}</span>
            </button>
          </div>
        </div>
      )}

      {/* History Items List */}
      {filteredAnalyses.length === 0 ? (
        <EmptyState
          icon="file"
          title={analyses.length === 0 ? 'No History Found' : 'No Matching Results'}
          description={
            analyses.length === 0
              ? 'Upload your first document to begin building your analysis history.'
              : 'Try searching with a different filename or keyword.'
          }
          actionText={analyses.length === 0 ? 'Upload Document' : undefined}
          onAction={analyses.length === 0 ? () => navigate('/upload') : undefined}
        />
      ) : (
        <div className="space-y-4">
          {filteredAnalyses.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 backdrop-blur-xl hover:border-zinc-700/80 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-4 overflow-hidden">
                <div className="p-3 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 text-indigo-400 shrink-0 mt-1">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-1 overflow-hidden">
                  <h4 className="text-sm font-bold text-zinc-100 group-hover:text-indigo-400 transition-colors truncate">
                    {item.fileName}
                  </h4>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {item.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-zinc-500">
                    <span>Uploaded {new Date(item.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="text-indigo-400 font-medium">
                      {item.keyPoints.length} Key Points
                    </span>
                    <span>•</span>
                    <span>{item.readingTimeMinutes || 2} min read</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-zinc-800">
                <button
                  onClick={() => navigate(`/analysis?id=${item.id}`)}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-indigo-600 text-zinc-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="View Analysis"
                >
                  <Eye className="w-4 h-4" /> View Again
                </button>

                <button
                  onClick={() => handleDownloadAnalysis(item)}
                  className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs transition-colors cursor-pointer"
                  title="Download Analysis JSON"
                >
                  <Download className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDeleteItem(item.id, item.fileId)}
                  className="p-2 rounded-xl bg-zinc-800 hover:bg-rose-600 text-zinc-400 hover:text-white text-xs transition-colors cursor-pointer"
                  title="Delete Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm Delete All Modal */}
      {showConfirmDeleteAll && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Clear All History?</h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                This action will remove all saved document analyses and upload history from LocalStorage.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowConfirmDeleteAll(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAll}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-500 shadow-lg"
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
