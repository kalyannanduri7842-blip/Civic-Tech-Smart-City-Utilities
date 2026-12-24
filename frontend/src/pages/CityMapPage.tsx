import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, MapPin, RotateCcw } from 'lucide-react';
import { publicApi } from '../services/api';
import type { CategoryDto, IssueDetailDto, PublicIssueSummaryDto } from '../types/civic';
import { CivicConnectLogo, PriorityBadge, StatusBadge } from '../components/CivicBrandAndBadges';
import { CityIssuesMap } from '../components/CivicMap';
import { IssueDetailModal } from '../components/IssueDetailModal';

export const CityMapPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [issues, setIssues] = useState<PublicIssueSummaryDto[]>([]);
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [q, setQ] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [selected, setSelected] = useState<IssueDetailDto | null>(null);
  const [loading, setLoading] = useState(true);

  const loadIssues = async () => {
    setLoading(true);
    try {
      const list = await publicApi.issues({
        categoryId: categoryId || undefined,
        status: status || undefined,
        priority: priority || undefined,
        q: q || undefined,
        fromDate: fromDate ? new Date(fromDate).toISOString() : undefined,
      });
      setIssues(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    publicApi.categories().then(setCategories).catch(() => null);
  }, []);

  useEffect(() => {
    loadIssues();
  }, [categoryId, status, priority, fromDate]);

  const openDetail = async (id: number) => {
    const detail = await publicApi.issueDetail(id);
    setSelected(detail);
  };

  const resetFilters = () => {
    setCategoryId('');
    setStatus('');
    setPriority('');
    setQ('');
    setFromDate('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/"><CivicConnectLogo /></Link>
          <div className="flex items-center gap-2.5">
            <Link to="/login" className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100">
              Citizen Login
            </Link>
            <Link to="/citizen/report" className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Pin New Issue
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Filter className="w-4 h-4 text-teal-700" /> Interactive City Map Filters ({issues.length} matching pins)
            </div>
            <button type="button" onClick={resetFilters} className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadIssues()}
              placeholder="Search keyword or complaint ID..."
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="">All Statuses</option>
              {['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED', 'REJECTED'].map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="">All Priorities</option>
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <div className="flex gap-2">
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white" />
              <button type="button" onClick={loadIssues} className="px-3.5 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold">
                Search
              </button>
            </div>
          </div>
        </div>

        <CityIssuesMap issues={issues} onSelectIssue={openDetail} heightClass="h-[520px]" showNearestPanel />

        <div className="grid md:grid-cols-3 gap-4">
          {!loading && issues.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => openDetail(i.id)}
              className="text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 transition shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-teal-700">{i.complaintCode}</span>
                <StatusBadge status={i.status} />
              </div>
              <div className="font-bold text-sm text-slate-900 line-clamp-1">{i.title}</div>
              <div className="text-xs text-slate-500">{i.areaLabel} · {i.categoryName}</div>
              <div className="flex items-center justify-between pt-1">
                <PriorityBadge priority={i.priority} />
                <span className="text-[10px] text-slate-400">{new Date(i.reportedAt).toLocaleDateString()}</span>
              </div>
            </button>
          ))}
        </div>
      </main>

      {selected && <IssueDetailModal issue={selected} mode="public" onClose={() => setSelected(null)} />}
    </div>
  );
};
