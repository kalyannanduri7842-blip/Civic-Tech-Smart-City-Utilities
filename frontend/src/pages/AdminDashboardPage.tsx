import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  Download,
  FileText,
  History,
  LogOut,
  MapPin,
  Megaphone,
  Search,
  Users,
} from 'lucide-react';
import { adminApi, publicApi } from '../services/api';
import type {
  AdminAnalyticsDto,
  AnnouncementDto,
  AuditLogDto,
  CategoryDto,
  CitizenSummaryDto,
  ContactMessageDto,
  DepartmentDto,
  IssueDetailDto,
  PublicIssueSummaryDto,
  UserDto,
} from '../types/civic';
import { CivicConnectLogo, PriorityBadge, StatusBadge } from '../components/CivicBrandAndBadges';
import { CityIssuesMap } from '../components/CivicMap';
import { NotificationBell } from '../components/NotificationBell';
import { IssueDetailModal } from '../components/IssueDetailModal';

type AdminTab = 'analytics' | 'issues' | 'map' | 'departments' | 'citizens' | 'communications' | 'audit';

const PIE_COLORS = ['#0f766e', '#2563eb', '#f59e0b', '#e11d48', '#10b981', '#7c3aed', '#475569', '#0284c7'];

export const AdminDashboardPage: React.FC<{ user: UserDto; onLogout: () => void }> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [analytics, setAnalytics] = useState<AdminAnalyticsDto | null>(null);
  const [issues, setIssues] = useState<IssueDetailDto[]>([]);
  const [mapIssues, setMapIssues] = useState<PublicIssueSummaryDto[]>([]);
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [citizens, setCitizens] = useState<CitizenSummaryDto[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [contacts, setContacts] = useState<ContactMessageDto[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<IssueDetailDto | null>(null);

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [fromDate, setFromDate] = useState('');

  const [deptForm, setDeptForm] = useState({ code: '', name: '', description: '', contactEmail: '', slaHours: 48 });
  const [annForm, setAnnForm] = useState({ title: '', message: '', severity: 'INFO' });
  const [replyById, setReplyById] = useState<Record<number, string>>({});

  const loadAll = async () => {
    try {
      const [an, iss, pubIss, depts, cats, cits, anns, msgs, logs] = await Promise.all([
        adminApi.analytics(),
        adminApi.issues({
          q: q || undefined,
          status: statusFilter || undefined,
          categoryId: categoryFilter || undefined,
          priority: priorityFilter || undefined,
          departmentId: deptFilter || undefined,
          fromDate: fromDate ? new Date(fromDate).toISOString() : undefined,
        }),
        publicApi.issues({
          status: statusFilter || undefined,
          categoryId: categoryFilter || undefined,
          departmentId: deptFilter || undefined,
        }),
        adminApi.departments(),
        publicApi.categories(),
        adminApi.citizens(),
        adminApi.announcements(),
        adminApi.contactMessages(),
        adminApi.auditLogs(),
      ]);
      setAnalytics(an);
      setIssues(iss);
      setMapIssues(pubIss);
      setDepartments(depts);
      setCategories(cats);
      setCitizens(cits);
      setAnnouncements(anns);
      setContacts(msgs);
      setAuditLogs(logs);
    } catch {
      // Auth interceptor handles session expiry
    }
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter, categoryFilter, priorityFilter, deptFilter, fromDate]);

  const openIssueById = async (id: number) => {
    const detail = await adminApi.issueDetail(id);
    setSelectedIssue(detail);
  };

  const handleExportCsv = async () => {
    const blob = await adminApi.exportCsv();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'civicconnect-issues-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminApi.createDepartment({ ...deptForm, active: true });
    setDeptForm({ code: '', name: '', description: '', contactEmail: '', slaHours: 48 });
    loadAll();
  };

  const handleToggleDept = async (d: DepartmentDto) => {
    await adminApi.updateDepartment(d.id, {
      code: d.code,
      name: d.name,
      description: d.description,
      contactEmail: d.contactEmail,
      slaHours: d.slaHours,
      active: !d.active,
    });
    loadAll();
  };

  const handleCreateAnn = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminApi.createAnnouncement({ ...annForm, active: true });
    setAnnForm({ title: '', message: '', severity: 'INFO' });
    loadAll();
  };

  const handleContactStatus = async (m: ContactMessageDto, status: 'READ' | 'RESOLVED') => {
    await adminApi.updateContactMessage(m.id, {
      status,
      adminReply: replyById[m.id] || m.adminReply || undefined,
    });
    loadAll();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/"><CivicConnectLogo /></Link>
            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-slate-900 text-teal-300 text-[10px] font-bold">
              MUNICIPAL ADMIN
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold items-center gap-1.5 hover:bg-teal-100"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden md:inline-flex px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold items-center gap-1.5 hover:bg-slate-200"
            >
              <FileText className="w-3.5 h-3.5" /> Print PDF Report
            </button>
            <NotificationBell onSelectIssue={openIssueById} />
            <button
              type="button"
              onClick={() => {
                onLogout();
                navigate('/admin/login');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="p-6 rounded-3xl bg-slate-900 text-white flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-xs font-bold text-teal-400">MUNICIPAL OPERATIONS COMMAND CENTER</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">{user.fullName}</h1>
            <p className="text-xs text-slate-300 mt-1">{user.city} · Active Citizens: {analytics?.totalCitizens ?? 0}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'analytics', label: 'Analytics Overview', icon: BarChart3 },
              { id: 'issues', label: `Complaints (${issues.length})`, icon: ClipboardCheck },
              { id: 'map', label: 'City Map', icon: MapPin },
              { id: 'departments', label: 'Departments & Categories', icon: Building2 },
              { id: 'citizens', label: 'Citizens', icon: Users },
              { id: 'communications', label: `Alerts & Inbox (${contacts.length})`, icon: Megaphone },
              { id: 'audit', label: 'Audit Logs', icon: History },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  tab === item.id ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" /> {item.label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Complaints', val: analytics.totalComplaints, cls: 'text-slate-900' },
                { label: 'Pending Review', val: analytics.pendingComplaints, cls: 'text-amber-600' },
                { label: 'Assigned to Dept', val: analytics.assignedComplaints, cls: 'text-indigo-600' },
                { label: 'In Progress', val: analytics.inProgressComplaints, cls: 'text-blue-600' },
                { label: 'Resolved / Closed', val: analytics.resolvedComplaints, cls: 'text-emerald-600' },
                { label: 'Reopened Issues', val: analytics.reopenedComplaints, cls: 'text-orange-600' },
                { label: 'Overdue SLA', val: analytics.overdueComplaints, cls: 'text-rose-600' },
                { label: 'Avg Resolution (hrs)', val: analytics.avgResolutionHours, cls: 'text-teal-700' },
              ].map((k, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500">{k.label}</div>
                  <div className={`text-3xl font-extrabold mt-1 ${k.cls}`}>{k.val}</div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900 mb-4">Complaints by Category</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.byCategory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900 mb-4">Monthly Resolution Trends</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="reported" stroke="#0284c7" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900 mb-4">Complaints by Status</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analytics.byStatus.filter((s) => s.count > 0)} dataKey="count" nameKey="status" outerRadius={85} label>
                        {analytics.byStatus.filter((s) => s.count > 0).map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900 mb-4">Department Performance & Locality Hotspots</h3>
                <div className="space-y-2.5 text-xs">
                  {analytics.departmentPerformance.map((d, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{d.department}</div>
                        <div className="text-slate-500">Avg resolution: {d.avgHours} hrs</div>
                      </div>
                      <div className="text-right font-bold">
                        <span className="text-emerald-700">{d.resolved} resolved</span> ·{' '}
                        <span className="text-amber-700">{d.open} open</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {(tab === 'issues' || tab === 'map') && (
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadAll()}
                  placeholder="Search complaint ID, title, locality..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="">All Statuses</option>
                {['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED', 'REJECTED'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <div className="flex gap-2">
                <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="">All Priority</option>
                  {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <button type="button" onClick={loadAll} className="px-3 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold">Go</button>
              </div>
            </div>

            {tab === 'map' ? (
              <CityIssuesMap issues={mapIssues} onSelectIssue={openIssueById} heightClass="h-[520px]" showNearestPanel />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <tr>
                      <th className="py-2.5 pr-3">ID</th>
                      <th className="py-2.5 pr-3">Title</th>
                      <th className="py-2.5 pr-3">Citizen</th>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 pr-3">Department</th>
                      <th className="py-2.5 pr-3">Priority</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {issues.map((i) => (
                      <tr key={i.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-3 font-mono font-bold text-teal-700">{i.complaintCode}</td>
                        <td className="py-3 pr-3 font-semibold text-slate-900">{i.title}</td>
                        <td className="py-3 pr-3 text-slate-600">{i.reporterName}</td>
                        <td className="py-3 pr-3 text-slate-600">{i.categoryName}</td>
                        <td className="py-3 pr-3 text-slate-600">{i.departmentName || 'Unassigned'}</td>
                        <td className="py-3 pr-3"><PriorityBadge priority={i.priority} /></td>
                        <td className="py-3 pr-3"><StatusBadge status={i.status} /></td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() => openIssueById(i.id)}
                            className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-[11px] font-bold hover:bg-teal-800"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'departments' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="font-extrabold text-slate-900">Municipal Departments</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {departments.map((d) => (
                    <div key={d.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-teal-700">{d.code} · SLA {d.slaHours}h</span>
                        <button
                          type="button"
                          onClick={() => handleToggleDept(d)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${d.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}
                        >
                          {d.active ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                      <div className="font-bold text-sm text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-600">{d.description}</div>
                      <div className="text-[11px] font-semibold text-slate-700">
                        Total: {d.totalAssigned} · Open: {d.openAssigned} · Resolved: {d.resolvedAssigned}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateDept} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 h-fit">
              <h2 className="font-extrabold text-slate-900">Create Department</h2>
              <input type="text" required value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} placeholder="Code (e.g. PARKS)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              <input type="text" required value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} placeholder="Department Name" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              <input type="email" required value={deptForm.contactEmail} onChange={(e) => setDeptForm({ ...deptForm, contactEmail: e.target.value })} placeholder="Contact Email" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              <input type="number" required min={1} value={deptForm.slaHours} onChange={(e) => setDeptForm({ ...deptForm, slaHours: Number(e.target.value) })} placeholder="SLA Hours" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              <textarea required value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} placeholder="Responsibilities..." className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold">Add Department</button>
            </form>
          </div>
        )}

        {tab === 'citizens' && (
          <div className="p-5 rounded-2xl bg-white border border-slate-200 overflow-x-auto">
            <h2 className="font-extrabold text-slate-900 mb-3">Registered Citizens ({citizens.length})</h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Mobile</th>
                  <th className="py-2 pr-3">Area</th>
                  <th className="py-2 pr-3">Reports</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {citizens.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-3 font-bold">{c.fullName}</td>
                    <td className="py-2.5 pr-3">{c.email}</td>
                    <td className="py-2.5 pr-3">{c.mobileNumber}</td>
                    <td className="py-2.5 pr-3">{c.neighborhood}, {c.city}</td>
                    <td className="py-2.5 pr-3 font-bold">{c.totalReports}</td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => adminApi.toggleCitizenActive(c.id).then(loadAll)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}
                      >
                        {c.active ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'communications' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
              <h2 className="font-extrabold text-slate-900">Publish City Announcement</h2>
              <form onSubmit={handleCreateAnn} className="space-y-3">
                <input type="text" required value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} placeholder="Announcement Title" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <select value={annForm.severity} onChange={(e) => setAnnForm({ ...annForm, severity: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="INFO">INFO</option>
                  <option value="WARNING">WARNING</option>
                  <option value="URGENT">URGENT</option>
                </select>
                <textarea required rows={3} value={annForm.message} onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })} placeholder="Message sent to all citizens..." className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <button type="submit" className="px-5 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold">Broadcast Advisory</button>
              </form>
              <div className="space-y-2 pt-2 border-t border-slate-100">
                {announcements.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="font-bold">{a.title} ({a.severity})</div>
                    <div className="text-slate-600 mt-0.5">{a.message}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
              <h2 className="font-extrabold text-slate-900">Contact Us Helpdesk Messages ({contacts.length})</h2>
              {contacts.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-teal-700">{m.referenceCode}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-bold text-[10px]">{m.status}</span>
                  </div>
                  <div className="font-bold text-slate-900">{m.subject}</div>
                  <div className="text-slate-600">{m.name} ({m.email}) — {m.message}</div>
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyById[m.id] ?? m.adminReply ?? ''}
                      onChange={(e) => setReplyById({ ...replyById, [m.id]: e.target.value })}
                      placeholder="Optional admin resolution note..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <button type="button" onClick={() => handleContactStatus(m, 'READ')} className="px-2.5 py-1.5 rounded-lg bg-slate-200 font-bold">Read</button>
                    <button type="button" onClick={() => handleContactStatus(m, 'RESOLVED')} className="px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white font-bold">Resolve</button>
                  </div>
                </div>
              ))}
              {contacts.length === 0 && <div className="text-xs text-slate-500">No contact inquiries yet.</div>}
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="p-5 rounded-2xl bg-white border border-slate-200 overflow-x-auto">
            <h2 className="font-extrabold text-slate-900 mb-3">Administrative Audit Trail</h2>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="py-2 pr-3">Timestamp</th>
                  <th className="py-2 pr-3">Administrator</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Entity</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                    <td className="py-2.5 pr-3 font-semibold">{l.actorName}</td>
                    <td className="py-2.5 pr-3 font-mono font-bold text-teal-700">{l.action}</td>
                    <td className="py-2.5 pr-3">{l.entityType} #{l.entityId}</td>
                    <td className="py-2.5 text-slate-600">{l.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedIssue && (
        <IssueDetailModal
          issue={selectedIssue}
          mode="admin"
          departments={departments}
          onClose={() => setSelectedIssue(null)}
          onUpdated={(updated) => {
            setSelectedIssue(updated);
            loadAll();
          }}
        />
      )}
    </div>
  );
};
