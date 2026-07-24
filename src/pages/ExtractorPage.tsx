import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Table,
  FileText,
  Sparkles,
  Download,
  Copy,
  Check,
  Calendar,
  DollarSign,
  Tag,
  ListFilter,
  RefreshCw,
  Sliders,
  Layers,
} from 'lucide-react';
import { LocalStorageManager } from '../utils/localStorage';
import { useNotifications } from '../context/NotificationContext';
import { UploadedDocument } from '../types';

interface ExtractionResult {
  documentTitle: string;
  documentType: string;
  keyMetadata: Array<{ field: string; value: string; confidence: string }>;
  datesAndDeadlines: Array<{ event: string; date: string }>;
  monetaryValues: Array<{ item: string; amount: string }>;
  keyEntities: string[];
  extractedClauses: Array<{ heading: string; excerpt: string }>;
}

export const ExtractorPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [extraction, setExtraction] = useState<ExtractionResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const uploaded = LocalStorageManager.getUploadedFiles();
    setDocuments(uploaded);
    if (uploaded.length > 0) {
      setSelectedDocId(uploaded[0].id);
    }
  }, []);

  const handleExtract = async () => {
    if (!selectedDocId) {
      addToast('Document Selection Required', 'Please select a document to extract data from.', 'error');
      return;
    }

    const doc = documents.find((d) => d.id === selectedDocId);
    if (!doc) {
      addToast('Document Not Found', 'Selected document could not be found.', 'error');
      return;
    }

    setLoading(true);
    setExtraction(null);

    try {
      const response = await axios.post('/api/extract', {
        documentName: doc.name,
        documentText: doc.fullText || doc.extractedText || '',
        customPrompt,
      });

      const resExtraction = response?.data?.extraction;
      if (resExtraction) {
        setExtraction(resExtraction);
        addToast(
          'Extraction Completed',
          `Successfully extracted structured parameters from "${doc.name}"!`,
          'success'
        );
      } else {
        throw new Error('Extraction format returned was invalid.');
      }
    } catch (err: any) {
      console.error('Error in data extraction:', err);
      addToast(
        'Extraction Error',
        err.response?.data?.error || 'Failed to extract document parameters. Please try again.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadJSON = () => {
    if (!extraction) return;
    const blob = new Blob([JSON.stringify(extraction, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${extraction.documentTitle || 'extracted_data'}_extracted.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded', 'Saved extraction JSON file.', 'info');
  };

  const handleDownloadCSV = () => {
    if (!extraction) return;
    let csvContent = 'Category,Field/Event,Value/Amount,Confidence/Detail\n';

    extraction.keyMetadata.forEach((m) => {
      csvContent += `"Metadata","${m.field}","${m.value}","${m.confidence}"\n`;
    });
    extraction.datesAndDeadlines.forEach((d) => {
      csvContent += `"Dates","${d.event}","${d.date}","N/A"\n`;
    });
    extraction.monetaryValues.forEach((m) => {
      csvContent += `"Financials","${m.item}","${m.amount}","N/A"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${extraction.documentTitle || 'extracted_data'}_table.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded', 'Saved extraction CSV file.', 'info');
  };

  const handleCopyJSON = () => {
    if (!extraction) return;
    navigator.clipboard.writeText(JSON.stringify(extraction, null, 2));
    setCopied(true);
    addToast('Copied', 'Extraction JSON copied to clipboard.', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedDocObj = documents.find((d) => d.id === selectedDocId);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Table className="w-4 h-4" /> Automated AI Data Extraction
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Data Extractor & Studio
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Extract key parameters, metadata, contract terms, financial values, and entity timelines into structured JSON or CSV.
          </p>
        </div>

        {extraction && (
          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={handleDownloadJSON}
              className="flex items-center gap-2 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl border border-white/10 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-indigo-400" /> Export JSON
            </button>
            <button
              onClick={handleDownloadCSV}
              className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl shadow-lg shadow-indigo-600/20 transition-colors cursor-pointer"
            >
              <Table className="w-4 h-4" /> Export CSV
            </button>
          </div>
        )}
      </div>

      {/* Control Panel */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" /> Select Document & Extraction Scope
        </h3>

        {documents.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
            <FileText className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <p className="text-sm text-slate-300 font-medium">No documents available</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Upload a document to extract structured fields and export tables.
            </p>
            <button
              onClick={() => navigate('/upload')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl transition-all"
            >
              Upload PDF
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                  <span>Target Document</span>
                  {selectedDocObj && <span className="text-[10px] text-slate-500">{selectedDocObj.totalPages} Pages</span>}
                </label>
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 text-xs text-white rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                >
                  <option value="">Select Document...</option>
                  {documents.map((d) => (
                    <option key={d.id} value={d.id}>
                      📄 {d.name} ({(d.size / (1024 * 1024)).toFixed(2)} MB)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">
                  Custom Extraction Prompt (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Extract liabilities, indemnity caps, or tax amounts..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 text-xs text-white rounded-xl px-3.5 py-3 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleExtract}
                disabled={loading || !selectedDocId}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Extracting Data Fields...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Extract Data Fields with  AI
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Extracted Output Area */}
      {extraction && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-400">
          {/* Document Classification Header */}
          <div className="bg-gradient-to-r from-indigo-900/30 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold rounded-full uppercase tracking-wider">
                {extraction.documentType || 'Structured Document'}
              </span>
              <h3 className="text-lg font-bold text-white mt-2">
                {extraction.documentTitle}
              </h3>
            </div>

            <button
              onClick={handleCopyJSON}
              className="flex items-center gap-2 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl border border-white/10 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
          </div>

          {/* Key Metadata Table */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-indigo-400" /> Core Metadata & Field Values
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02]">
                    <th className="py-3 px-4 text-slate-400 font-semibold uppercase tracking-wider">Field Name</th>
                    <th className="py-3 px-4 text-slate-300 font-semibold">Extracted Value</th>
                    <th className="py-3 px-4 text-slate-400 font-semibold uppercase tracking-wider">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {extraction.keyMetadata.map((meta, i) => (
                    <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 font-semibold text-indigo-300">{meta.field}</td>
                      <td className="py-3 px-4 text-slate-200">{meta.value}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {meta.confidence || 'High'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grid of Dates & Monetary Values */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Dates & Deadlines */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-400" /> Dates & Chronology
              </h4>
              <div className="space-y-2.5">
                {extraction.datesAndDeadlines.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl text-xs"
                  >
                    <span className="text-slate-300 font-medium">{item.event}</span>
                    <span className="px-2.5 py-1 bg-blue-500/10 text-blue-300 font-bold rounded-lg border border-blue-500/20">
                      {item.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial & Monetary Values */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" /> Monetary & Pricing Figures
              </h4>
              <div className="space-y-2.5">
                {extraction.monetaryValues.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl text-xs"
                  >
                    <span className="text-slate-300 font-medium">{item.item}</span>
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 font-bold rounded-lg border border-emerald-500/20">
                      {item.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Key Entities & Clauses */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-purple-400" /> Mentioned Entities & Organizations
            </h4>
            <div className="flex flex-wrap gap-2">
              {extraction.keyEntities.map((entity, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs rounded-xl font-medium"
                >
                  {entity}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
