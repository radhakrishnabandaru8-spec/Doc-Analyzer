import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  GitCompare,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Download,
  Copy,
  Check,
  ShieldAlert,
  Sliders,
  RefreshCw,
} from 'lucide-react';
import { LocalStorageManager } from '../utils/localStorage';
import { useNotifications } from '../context/NotificationContext';
import { UploadedDocument } from '../types';

interface ComparisonResult {
  overallSummary: string;
  alignmentScore: number;
  similarities: string[];
  differences: Array<{
    category: string;
    doc1Value: string;
    doc2Value: string;
    significance: string;
  }>;
  conflictsAndRisks: string[];
  recommendations: string[];
}

export const ComparePage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [doc1Id, setDoc1Id] = useState<string>('');
  const [doc2Id, setDoc2Id] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const uploaded = LocalStorageManager.getUploadedFiles();
    setDocuments(uploaded);
    if (uploaded.length >= 2) {
      setDoc1Id(uploaded[0].id);
      setDoc2Id(uploaded[1].id);
    } else if (uploaded.length === 1) {
      setDoc1Id(uploaded[0].id);
    }
  }, []);

  const handleCompare = async () => {
    if (!doc1Id || !doc2Id) {
      addToast('Document Selection Required', 'Please select two documents to compare.', 'error');
      return;
    }

    if (doc1Id === doc2Id) {
      addToast('Different Documents Required', 'Please select two distinct documents for comparison.', 'error');
      return;
    }

    const d1 = documents.find((d) => d.id === doc1Id);
    const d2 = documents.find((d) => d.id === doc2Id);

    if (!d1 || !d2) {
      addToast('Invalid Selection', 'One or both selected documents could not be found.', 'error');
      return;
    }

    setLoading(true);
    setComparison(null);

    try {
      const response = await axios.post('/api/compare', {
        doc1: { name: d1.name, text: d1.fullText || d1.extractedText || '' },
        doc2: { name: d2.name, text: d2.fullText || d2.extractedText || '' },
      });

      const resComparison = response?.data?.comparison;
      if (resComparison) {
        setComparison(resComparison);
        addToast(
          'Comparison Completed',
          `Successfully compared "${d1.name}" and "${d2.name}" with Gemini AI!`,
          'success'
        );
      } else {
        throw new Error('Comparison data format returned was unexpected.');
      }
    } catch (err: any) {
      console.error('Error running comparison:', err);
      addToast(
        'Comparison Error',
        err.response?.data?.error || 'Failed to compare documents. Please try again.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReport = () => {
    if (!comparison) return;
    const d1 = documents.find((d) => d.id === doc1Id);
    const d2 = documents.find((d) => d.id === doc2Id);

    const report = `# Document Comparison Report
**Document 1:** ${d1?.name || 'Doc 1'}
**Document 2:** ${d2?.name || 'Doc 2'}
**Alignment Score:** ${comparison.alignmentScore}%

## Summary
${comparison.overallSummary}

## Key Differences
${comparison.differences.map((d) => `- [${d.category}] (${d.significance} Priority)\n  - ${d1?.name}: ${d.doc1Value}\n  - ${d2?.name}: ${d.doc2Value}`).join('\n')}

## Critical Risks & Conflicts
${comparison.conflictsAndRisks.map((c) => `- ${c}`).join('\n')}

## Recommendations
${comparison.recommendations.map((r) => `- ${r}`).join('\n')}
`;

    navigator.clipboard.writeText(report);
    setCopied(true);
    addToast('Copied', 'Comparison report copied to clipboard!', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const doc1Obj = documents.find((d) => d.id === doc1Id);
  const doc2Obj = documents.find((d) => d.id === doc2Id);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <GitCompare className="w-4 h-4" /> AI Comparative Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Compare Documents
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Perform side-by-side clause alignment, conflict detection, and gap analysis across PDF documents.
          </p>
        </div>

        {documents.length < 2 && (
          <button
            onClick={() => navigate('/upload')}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer self-start md:self-auto"
          >
            Upload More Documents
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Selection Panel */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" /> Select 2 Documents to Analyze
        </h3>

        {documents.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
            <FileText className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <p className="text-sm text-slate-300 font-medium">No documents uploaded yet</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Upload at least two PDF documents to perform instant AI comparative analysis.
            </p>
            <button
              onClick={() => navigate('/upload')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl transition-all"
            >
              Upload PDF
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Document 1 Selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>Document A (Baseline)</span>
                {doc1Obj && <span className="text-[10px] text-slate-500">{doc1Obj.totalPages} Pages</span>}
              </label>
              <select
                value={doc1Id}
                onChange={(e) => setDoc1Id(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 text-xs text-white rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
              >
                <option value="">Select Document A...</option>
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    📄 {d.name} ({(d.size / (1024 * 1024)).toFixed(2)} MB)
                  </option>
                ))}
              </select>
            </div>

            {/* Document 2 Selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>Document B (Comparison Target)</span>
                {doc2Obj && <span className="text-[10px] text-slate-500">{doc2Obj.totalPages} Pages</span>}
              </label>
              <select
                value={doc2Id}
                onChange={(e) => setDoc2Id(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 text-xs text-white rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
              >
                <option value="">Select Document B...</option>
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    📄 {d.name} ({(d.size / (1024 * 1024)).toFixed(2)} MB)
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {documents.length > 0 && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleCompare}
              disabled={loading || !doc1Id || !doc2Id || doc1Id === doc2Id}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Analyzing Documents with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Run Comparative AI Analysis
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Comparison Results Area */}
      {comparison && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-400">
          {/* Alignment Score Banner */}
          <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center bg-indigo-500/10 border border-indigo-500/30 rounded-full">
                <span className="text-xl font-black text-indigo-300">
                  {comparison.alignmentScore}%
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Document Alignment Score</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Structural & semantic similarity rating between "{doc1Obj?.name}" and "{doc2Obj?.name}".
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyReport}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl border border-white/10 transition-colors cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Full Comparison'}
            </button>
          </div>

          {/* Executive Summary */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Executive Comparative Summary
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {comparison.overallSummary}
            </p>
          </div>

          {/* Side by Side Differences Table */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 overflow-hidden">
            <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-indigo-400" /> Key Clause & Parameter Differences
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02]">
                    <th className="py-3 px-4 text-slate-400 font-semibold uppercase tracking-wider">Category</th>
                    <th className="py-3 px-4 text-slate-300 font-semibold">{doc1Obj?.name || 'Document A'}</th>
                    <th className="py-3 px-4 text-slate-300 font-semibold">{doc2Obj?.name || 'Document B'}</th>
                    <th className="py-3 px-4 text-slate-400 font-semibold uppercase tracking-wider">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {comparison.differences.map((diff, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-indigo-300">{diff.category}</td>
                      <td className="py-3.5 px-4 text-slate-300 bg-white/[0.01] rounded-l-lg">{diff.doc1Value}</td>
                      <td className="py-3.5 px-4 text-slate-300 bg-white/[0.01] rounded-r-lg">{diff.doc2Value}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            diff.significance?.toLowerCase() === 'high'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : diff.significance?.toLowerCase() === 'medium'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {diff.significance || 'Medium'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Risks & Recommendations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Risks & Conflicts */}
            <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-6">
              <h4 className="text-sm font-semibold text-rose-200 mb-3 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" /> Discrepancies & Critical Risks
              </h4>
              <ul className="space-y-2">
                {comparison.conflictsAndRisks.map((risk, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-rose-200/90">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6">
              <h4 className="text-sm font-semibold text-emerald-200 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Actionable Harmonization Steps
              </h4>
              <ul className="space-y-2">
                {comparison.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-emerald-200/90">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
