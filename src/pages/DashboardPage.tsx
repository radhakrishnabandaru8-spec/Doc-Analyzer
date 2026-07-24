import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  UploadCloud,
  Sparkles,
  BookOpen,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
  Zap,
  CheckCircle2,
  Trash2,
  Eye,
  MessageSquare,
  GitCompare,
  Table,
} from 'lucide-react';
import { LocalStorageManager } from '../utils/localStorage';
import { UploadedDocument, DocumentAnalysis } from '../types';
import { EmptyState } from '../components/common/EmptyState';
import { Card } from '../components/common/Card';
import { DocumentUploadTrendChart } from '../components/dashboard/DocumentUploadTrendChart';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [analyses, setAnalyses] = useState<DocumentAnalysis[]>([]);

  useEffect(() => {
    // Load statistics directly from LocalStorage
    const docs = LocalStorageManager.getUploadedFiles();
    const history = LocalStorageManager.getAnalysisHistory();
    setDocuments(docs);
    setAnalyses(history);
  }, []);

  const validDocs = (documents || []).filter((d) => Boolean(d && d.id));
  const validAnalyses = (analyses || []).filter((a) => Boolean(a && a.id));

  const totalPDFs = validDocs.length;
  const totalAIAnalyses = validAnalyses.length;
  const totalPages = validDocs.reduce((acc, curr) => acc + (curr?.totalPages || 1), 0);
  const totalWords = validDocs.reduce((acc, curr) => acc + (curr?.wordCount || 0), 0);
  const totalReadingTime = validDocs.reduce((acc, curr) => acc + (curr?.readingTimeMinutes || 1), 0);

  const lastUpload = validDocs.length > 0 && validDocs[0]?.uploadDate ? validDocs[0].uploadDate : null;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Welcome Header */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold font-mono">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-cyan-400" /> Gemini 3.6 Flash Engine Active
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              Document Intelligence Hub
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Upload PDF reports, research papers, or contracts to instantly extract summaries, key topics, action items, and  Q&A insights.
            </p>
          </div>

          <button
            onClick={() => navigate('/upload')}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-cyan-400 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-sm shadow-xl shadow-cyan-500/20 border border-cyan-300/30 transition-all duration-200 flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-5 h-5 text-slate-950" />
            <span>Upload New PDF</span>
          </button>
        </div>
      </div>

      {/* CONDITIONAL DISPLAY BASED ON LOCALSTORAGE */}
      {totalPDFs === 0 ? (
        /* Empty State Illustration View */
        <EmptyState
          icon="upload"
          title="You haven't uploaded any documents yet."
          description="Drag & drop your first PDF document to generate automated summaries, key takeaways, interview questions, and chat capabilities using Gemini AI."
          actionText="Upload Your First Document"
          onAction={() => navigate('/upload')}
        />
      ) : (
        /* Real LocalStorage Statistics & Dashboard Widgets */
        <div className="space-y-8">
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-panel glass-panel-hover shadow-xl flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">Total PDFs</span>
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <FileText className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-white tracking-tight">{totalPDFs}</span>
                <span className="text-xs text-slate-400 ml-2">Documents</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel glass-panel-hover shadow-xl flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">AI Analyses</span>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-white tracking-tight">{totalAIAnalyses}</span>
                <span className="text-xs text-slate-400 ml-2">Reports</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel glass-panel-hover shadow-xl flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">Total Pages</span>
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <BookOpen className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-white tracking-tight">{totalPages}</span>
                <span className="text-xs text-slate-400 ml-2">Pages Indexed</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel glass-panel-hover shadow-xl flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">AI Usage</span>
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Zap className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-white tracking-tight">{totalWords > 0 ? (totalWords / 1000).toFixed(1) + 'k' : '0'}</span>
                <span className="text-xs text-slate-400 ml-2">Words Processed</span>
              </div>
            </div>
          </div>

          {/* 30-Day Upload Trends Chart */}
          <DocumentUploadTrendChart documents={validDocs} />

          {/* Quick Actions & Recent Uploads Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Uploads Table / Card (2 cols) */}
            <div className="lg:col-span-2 space-y-4">
              <Card
                title="Recent Uploads"
                icon={<UploadCloud className="w-5 h-5 text-indigo-400" />}
                badge={`${documents.length} Files`}
                action={
                  <button
                    onClick={() => navigate('/history')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    View All <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                }
              >
                <div className="divide-y divide-white/5">
                  {validDocs.slice(0, 5).map((doc) => (
                    <div
                      key={doc.id}
                      className="py-3.5 flex items-center justify-between gap-4 hover:bg-white/5 px-2 rounded-xl transition-colors group"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0 border border-indigo-500/20">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="overflow-hidden">
                          <h5 className="font-semibold text-sm text-slate-200 truncate group-hover:text-indigo-400 transition-colors">
                            {doc.name || 'Untitled Document'}
                          </h5>
                          <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{((doc.size || 0) / (1024 * 1024)).toFixed(2)} MB</span>
                            <span>•</span>
                            <span>{doc.totalPages || 1} Pages</span>
                            <span>•</span>
                            <span>{doc.uploadDate ? new Date(doc.uploadDate).toLocaleDateString() : 'Recent'}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => navigate(`/analysis?id=${doc.id}`)}
                          className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white hover:bg-indigo-600 transition-all text-xs font-medium flex items-center gap-1 cursor-pointer border border-white/5"
                          title="View Analysis"
                        >
                          <Eye className="w-4 h-4" />
                          <span className="hidden sm:inline">Analysis</span>
                        </button>
                        <button
                          onClick={() => navigate(`/chat?doc=${doc.id}`)}
                          className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white hover:bg-blue-600 transition-all text-xs font-medium flex items-center gap-1 cursor-pointer border border-white/5"
                          title="AI Chat"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span className="hidden sm:inline">Chat</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right Side: Quick Actions & System Info */}
            <div className="space-y-6">
              <Card
                title="Quick Actions"
                icon={<Zap className="w-5 h-5 text-cyan-400" />}
              >
                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/upload')}
                    className="w-full p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-cyan-500/40 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        <UploadCloud className="w-4 h-4" />
                      </div>
                      <div>
                        <h6 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-400">
                          Upload New Document
                        </h6>
                        <p className="text-[11px] text-slate-500">PDF, TXT, or Markdown files</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-cyan-400 transition-all" />
                  </button>

                  <button
                    onClick={() => navigate('/analysis')}
                    className="w-full p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-cyan-500/40 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h6 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-400">
                          Generate AI Executive Summary
                        </h6>
                        <p className="text-[11px] text-slate-500">Deep structural insight breakdown</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-cyan-400 transition-all" />
                  </button>

                  <button
                    onClick={() => navigate('/chat')}
                    className="w-full p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-cyan-500/40 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h6 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-400">
                          Interactive Q&A Session
                        </h6>
                        <p className="text-[11px] text-slate-500">Chat directly with document text</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-cyan-400 transition-all" />
                  </button>

                  <button
                    onClick={() => navigate('/compare')}
                    className="w-full p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-cyan-500/40 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <GitCompare className="w-4 h-4" />
                      </div>
                      <div>
                        <h6 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-400">
                          Compare Documents
                        </h6>
                        <p className="text-[11px] text-slate-500">Side-by-side gap & risk analysis</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-cyan-400 transition-all" />
                  </button>

                  <button
                    onClick={() => navigate('/extractor')}
                    className="w-full p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/5 border border-white/5 hover:border-cyan-500/40 text-left transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Table className="w-4 h-4" />
                      </div>
                      <div>
                        <h6 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-400">
                          Data Extractor & Studio
                        </h6>
                        <p className="text-[11px] text-slate-500">Extract tables, dates & export CSV</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 group-hover:text-cyan-400 transition-all" />
                  </button>
                </div>
              </Card>

              {/* Last Upload Banner */}
              {lastUpload && (
                <div className="p-5 rounded-2xl glass-panel">
                  <span className="text-[10px] text-cyan-400/80 font-bold uppercase tracking-wider font-mono">
                    Last Activity
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-mono text-slate-300">
                      Uploaded {new Date(lastUpload).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
