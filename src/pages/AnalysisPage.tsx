import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  ListChecks,
  BookOpen,
  HelpCircle,
  CheckSquare,
  Key,
  Lightbulb,
  Copy,
  Check,
  Download,
  Share2,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { LocalStorageManager } from '../utils/localStorage';
import { DocumentAnalysis, UploadedDocument } from '../types';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { useNotifications } from '../context/NotificationContext';

export const AnalysisPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  const docIdParam = searchParams.get('id');

  const [analyses, setAnalyses] = useState<DocumentAnalysis[]>([]);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<DocumentAnalysis | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const history = LocalStorageManager.getAnalysisHistory();
    const docs = LocalStorageManager.getUploadedFiles();
    setAnalyses(history);
    setDocuments(docs);

    if (history.length > 0) {
      if (docIdParam) {
        const found = history.find((a) => a.fileId === docIdParam || a.id === docIdParam);
        if (found) {
          setSelectedAnalysis(found);
          return;
        }
      }
      setSelectedAnalysis(history[0]);
    }
  }, [docIdParam]);

  const handleCopyMarkdown = () => {
    if (!selectedAnalysis) return;
    const md = `# Document Analysis: ${selectedAnalysis.fileName}

## Executive Summary
${selectedAnalysis.summary}

## Key Takeaways
${selectedAnalysis.keyPoints.map((kp) => `- ${kp}`).join('\n')}

## Important Topics
${selectedAnalysis.importantTopics.map((t) => `### ${t.title}\n${t.description}`).join('\n\n')}

## Interview Questions & Answers
${selectedAnalysis.interviewQuestions.map((q) => `**Q: ${q.question}**\nA: ${q.sampleAnswer}`).join('\n\n')}

## Action Items
${selectedAnalysis.actionItems.map((a) => `- [${a.priority}] ${a.task}`).join('\n')}

## Keywords
${selectedAnalysis.keywords.join(', ')}

## Recommendations & Suggestions
${selectedAnalysis.suggestions.map((s) => `- ${s}`).join('\n')}
`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    addToast('Copied', 'Analysis markdown copied to clipboard!', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    if (!selectedAnalysis) return;
    const blob = new Blob([JSON.stringify(selectedAnalysis, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedAnalysis.fileName}_analysis.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded', 'Analysis exported as JSON file.', 'success');
  };

  if (analyses.length === 0 || !selectedAnalysis) {
    return (
      <EmptyState
        icon="ai"
        title="No Document Analyses Found"
        description="Upload a document first to let Gemini AI perform an executive analysis and generate structured insights."
        actionText="Upload Document"
        onAction={() => navigate('/upload')}
      />
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Controls Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-2xl">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Gemini 3.6 Flash Analysis Report
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-400" />
            {selectedAnalysis.fileName}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Generated on {new Date(selectedAnalysis.date).toLocaleDateString()} • Sentiment/Tone:{' '}
            <span className="text-indigo-300 font-medium">{selectedAnalysis.sentimentTone || 'Executive'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Document Selector Dropdown */}
          <select
            value={selectedAnalysis.id}
            onChange={(e) => {
              const found = analyses.find((a) => a.id === e.target.value);
              if (found) setSelectedAnalysis(found);
            }}
            className="bg-zinc-800 border border-zinc-700 text-xs text-zinc-100 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            {analyses.map((a) => (
              <option key={a.id} value={a.id}>
                {a.fileName}
              </option>
            ))}
          </select>

          <button
            onClick={handleCopyMarkdown}
            className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Copy as Markdown"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline">Copy MD</span>
          </button>

          <button
            onClick={handleDownloadJSON}
            className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Download JSON"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">JSON</span>
          </button>

          <button
            onClick={() => navigate(`/chat?doc=${selectedAnalysis.fileId}`)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat Q&A</span>
          </button>
        </div>
      </div>

      {/* ANALYSIS CARDS GRID */}
      <div className="space-y-6">
        {/* 1. Executive Summary */}
        <Card
          title="Executive Summary"
          icon={<Sparkles className="w-5 h-5 text-indigo-400" />}
          badge="Overview"
          collapsible
          defaultOpen
        >
          <div className="text-sm text-zinc-300 leading-relaxed space-y-3 whitespace-pre-line">
            {selectedAnalysis.summary}
          </div>
        </Card>

        {/* 2. Key Points */}
        <Card
          title="Key Takeaways & Points"
          icon={<ListChecks className="w-5 h-5 text-emerald-400" />}
          badge={`${selectedAnalysis.keyPoints.length} Findings`}
          badgeColor="bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
          collapsible
          defaultOpen
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {selectedAnalysis.keyPoints.map((point, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-zinc-800/40 border border-zinc-700/50 flex items-start gap-3 hover:border-emerald-500/30 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{point}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* 3. Important Topics */}
        <Card
          title="Important Topics & Concepts"
          icon={<BookOpen className="w-5 h-5 text-violet-400" />}
          badge={`${selectedAnalysis.importantTopics.length} Topics`}
          badgeColor="bg-violet-500/20 text-violet-400 border-violet-500/30"
          collapsible
          defaultOpen
        >
          <div className="space-y-3">
            {selectedAnalysis.importantTopics.map((topic, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-zinc-800/40 border border-zinc-700/50 space-y-1 hover:border-violet-500/30 transition-colors"
              >
                <h5 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-violet-400" />
                  {topic.title}
                </h5>
                <p className="text-xs text-zinc-400 leading-relaxed pl-4">{topic.description}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* 4. Interview Questions */}
        <Card
          title="Interview & Comprehension Questions"
          icon={<HelpCircle className="w-5 h-5 text-cyan-400" />}
          badge={`${selectedAnalysis.interviewQuestions.length} Questions`}
          badgeColor="bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
          collapsible
          defaultOpen
        >
          <div className="space-y-4">
            {selectedAnalysis.interviewQuestions.map((q, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-zinc-800/40 border border-zinc-700/50 space-y-2 hover:border-cyan-500/30 transition-colors"
              >
                <h5 className="text-xs font-bold text-cyan-300 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  Q{idx + 1}: {q.question}
                </h5>
                <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-zinc-400 block mb-1">Sample Answer / Ground Truth:</span>
                  {q.sampleAnswer}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 5. Action Items */}
        <Card
          title="Action Items & Recommendations"
          icon={<CheckSquare className="w-5 h-5 text-amber-400" />}
          badge={`${selectedAnalysis.actionItems.length} Actions`}
          badgeColor="bg-amber-500/20 text-amber-400 border-amber-500/30"
          collapsible
          defaultOpen
        >
          <div className="space-y-2.5">
            {selectedAnalysis.actionItems.map((action, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-zinc-800/40 border border-zinc-700/50 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-medium text-zinc-200">{action.task}</span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    action.priority === 'High'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : action.priority === 'Medium'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {action.priority} Priority
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* 6. Keywords */}
        <Card
          title="Keywords & Extracted Entities"
          icon={<Key className="w-5 h-5 text-indigo-400" />}
          badge={`${selectedAnalysis.keywords.length} Entities`}
          collapsible
          defaultOpen
        >
          <div className="flex flex-wrap gap-2">
            {selectedAnalysis.keywords.map((kw, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl bg-zinc-800/80 border border-zinc-700/60 text-xs font-medium text-indigo-300 hover:border-indigo-500/50 transition-colors"
              >
                #{kw}
              </span>
            ))}
          </div>
        </Card>

        {/* 7. Strategic Suggestions */}
        <Card
          title="Strategic Suggestions"
          icon={<Lightbulb className="w-5 h-5 text-yellow-400" />}
          badge="AI Guidance"
          badgeColor="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
          collapsible
          defaultOpen
        >
          <div className="space-y-2">
            {selectedAnalysis.suggestions.map((sugg, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-zinc-800/30">
                <Lightbulb className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-300 leading-relaxed">{sugg}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
