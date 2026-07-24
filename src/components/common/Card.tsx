import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface CardProps {
  title: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  icon,
  badge,
  badgeColor = 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30 font-mono',
  collapsible = false,
  defaultOpen = true,
  action,
  children,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className={`rounded-2xl glass-panel glass-panel-hover shadow-2xl transition-all duration-300 ${className}`}
    >
      <div className="p-5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          {icon && <div className="p-2.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-cyan-400 shadow-sm">{icon}</div>}
          <div className="flex items-center gap-2.5">
            <h4 className="font-bold text-base text-white tracking-tight">{title}</h4>
            {badge && (
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeColor}`}
              >
                {badge}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {action}
          {collapsible && (
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {isOpen ? <ChevronUp className="w-4 h-4 text-cyan-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>
          )}
        </div>
      </div>

      {isOpen && <div className="p-5">{children}</div>}
    </div>
  );
};

