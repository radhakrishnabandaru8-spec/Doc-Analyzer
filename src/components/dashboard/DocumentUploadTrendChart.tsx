import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, Calendar, FileText } from 'lucide-react';
import { UploadedDocument } from '../../types';

interface DocumentUploadTrendChartProps {
  documents: UploadedDocument[];
}

export const DocumentUploadTrendChart: React.FC<DocumentUploadTrendChartProps> = ({
  documents,
}) => {
  const chartData = useMemo(() => {
    const today = new Date();
    const daysMap: { [key: string]: { dateStr: string; label: string; uploads: number; pages: number } } = {};

    // Initialize 30 days history array
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const isoKey = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      daysMap[isoKey] = {
        dateStr: isoKey,
        label,
        uploads: 0,
        pages: 0,
      };
    }

    // Populate with real document upload timestamps
    (documents || []).forEach((doc) => {
      if (!doc || !doc.uploadDate) return;
      const uploadDateObj = new Date(doc.uploadDate);
      if (isNaN(uploadDateObj.getTime())) return;
      
      const isoKey = uploadDateObj.toISOString().split('T')[0];
      if (daysMap[isoKey]) {
        daysMap[isoKey].uploads += 1;
        daysMap[isoKey].pages += doc.totalPages || 1;
      }
    });

    return Object.values(daysMap);
  }, [documents]);

  const totalPeriodUploads = useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.uploads, 0);
  }, [chartData]);

  const peakDay = useMemo(() => {
    return chartData.reduce(
      (max, curr) => (curr.uploads > max.uploads ? curr : max),
      { label: 'N/A', uploads: 0 }
    );
  }, [chartData]);

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-6 space-y-4 shadow-2xl">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              30-Day Document Upload Trends
            </h3>
            <p className="text-xs text-slate-400">
              Daily frequency of uploaded PDF documents and indexed volume
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Last 30 Days</span>
          </div>
          <div className="px-2.5 py-1 bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/30 rounded-lg">
            {totalPeriodUploads} Uploads
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="uploadGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />

            <XAxis
              dataKey="label"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval={4}
            />

            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-3 shadow-2xl text-xs space-y-1.5 text-white">
                      <p className="font-semibold text-slate-200 border-b border-white/10 pb-1 font-mono">
                        {label}
                      </p>
                      <div className="flex items-center justify-between gap-4 text-cyan-300">
                        <span className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" /> Uploads:
                        </span>
                        <span className="font-bold font-mono">{data.uploads}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 text-purple-300">
                        <span>Indexed Pages:</span>
                        <span className="font-bold font-mono">{data.pages}</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <Area
              type="monotone"
              dataKey="uploads"
              name="Document Uploads"
              stroke="#06b6d4"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#uploadGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Stat summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
        <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">Peak Upload Date</span>
          <p className="font-semibold text-slate-200 mt-0.5">{peakDay.label}</p>
        </div>
        <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
          <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">Max Daily Volume</span>
          <p className="font-semibold text-cyan-400 mt-0.5">{peakDay.uploads} documents</p>
        </div>
        <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/5 col-span-2 sm:col-span-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">30-Day Total</span>
          <p className="font-semibold text-purple-400 mt-0.5">{totalPeriodUploads} items</p>
        </div>
      </div>
    </div>
  );
};
