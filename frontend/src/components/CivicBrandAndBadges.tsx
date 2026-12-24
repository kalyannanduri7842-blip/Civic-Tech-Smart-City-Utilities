import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Construction,
  Droplets,
  Lightbulb,
  MapPin,
  TrafficCone,
  Trash2,
  Waves,
} from 'lucide-react';
import type { IssuePriority, IssueStatus } from '../types/civic';

export const CivicConnectLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="inline-flex items-center gap-2.5 select-none">
    <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-700 text-white flex items-center justify-center shadow-sm">
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.1">
        <path d="M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11Z" />
        <path d="M9.5 10.5h5M12 8v5" strokeLinecap="round" />
      </svg>
      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
    </div>
    {!compact && (
      <div className="leading-tight">
        <div className="font-display font-extrabold text-lg tracking-tight text-slate-900">
          Civic<span className="text-teal-700">Connect</span>
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Smart City Utilities
        </div>
      </div>
    )}
  </div>
);

export const CategoryIcon: React.FC<{ iconKey?: string; className?: string }> = ({ iconKey, className = 'w-4 h-4' }) => {
  switch (iconKey) {
    case 'road':
      return <Construction className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'droplets':
      return <Droplets className={className} />;
    case 'trash':
      return <Trash2 className={className} />;
    case 'waves':
      return <Waves className={className} />;
    case 'traffic':
      return <TrafficCone className={className} />;
    case 'building':
      return <Building2 className={className} />;
    default:
      return <AlertTriangle className={className} />;
  }
};

const STATUS_STYLES: Record<IssueStatus, string> = {
  SUBMITTED: 'bg-amber-50 text-amber-800 border-amber-200',
  VERIFIED: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  ASSIGNED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-800 border-blue-200',
  RESOLVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-700 border-slate-300',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
  REOPENED: 'bg-orange-50 text-orange-800 border-orange-200',
};

export const StatusBadge: React.FC<{ status: IssueStatus | string }> = ({ status }) => {
  const cls = STATUS_STYLES[status as IssueStatus] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status.replace('_', ' ')}
    </span>
  );
};

const PRIORITY_STYLES: Record<IssuePriority, string> = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-sky-100 text-sky-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-rose-100 text-rose-800',
};

export const PriorityBadge: React.FC<{ priority: IssuePriority | string }> = ({ priority }) => {
  const cls = PRIORITY_STYLES[priority as IssuePriority] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${cls}`}>
      {priority}
    </span>
  );
};

export function useCountUp(target: number, durationMs = 700) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) {
      setVal(0);
      return;
    }
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVal(target);
      return;
    }
    let start: number | null = null;
    let raf = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const pct = Math.min(1, (ts - start) / durationMs);
      setVal(Math.round(pct * target));
      if (pct < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return val;
}

export const MapPinDecor: React.FC = () => (
  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
    <MapPin className="w-3.5 h-3.5 text-teal-600" />
    GIS-Verified Municipal Tracking
  </div>
);
