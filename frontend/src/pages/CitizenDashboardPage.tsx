import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ClipboardList,
  LogOut,
  MapPin,
  PlusCircle,
  Search,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { citizenApi, notificationsApi, publicApi } from '../services/api';
import type {
  CategoryDto,
  IssueDetailDto,
  NotificationDto,
  PublicIssueSummaryDto,
  UserDto,
} from '../types/civic';
import { CivicConnectLogo, PriorityBadge, StatusBadge } from '../components/CivicBrandAndBadges';
import { MapPinPicker, type MapPinPickerValue } from '../components/CivicMap';
import { NotificationBell } from '../components/NotificationBell';
import { IssueDetailModal } from '../components/IssueDetailModal';

type CitizenTab = 'overview' | 'report' | 'reports' | 'profile' | 'notifications';

export const CitizenDashboardPage: React.FC<{
  user: UserDto;
  onUserChange: (u: UserDto) => void;
  onLogout: () => void;
}> = ({ user, onUserChange, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialTab: CitizenTab = location.pathname.includes('/report') ? 'report' : 'overview';
  const [tab, setTab] = useState<CitizenTab>(initialTab);

  const [reports, setReports] = useState<PublicIssueSummaryDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<IssueDetailDto | null>(null);

  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Report Form State
  const [pin, setPin] = useState<MapPinPickerValue>({
    latitude: 12.97189,
    longitude: 77.64115,
    address: '100 Feet Road, Indiranagar, Bengaluru',
    city: user.city || 'Bengaluru',
    neighborhood: user.neighborhood || 'Indiranagar',
  });
  const [pinConfirmed, setPinConfirmed] = useState(false);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('HIGH');
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const [confirmedIssue, setConfirmedIssue] = useState<IssueDetailDto | null>(null);

  // Profile State
  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName,
    mobileNumber: user.mobileNumber,
    city: user.city,
    neighborhood: user.neighborhood,
    addressLine: user.addressLine || '',
    bio: user.bio || '',
    alertsEnabled: user.alertsEnabled,
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const loadAll = async () => {
    try {
      const [myList, cats, notifs] = await Promise.all([
        citizenApi.myIssues(),
        publicApi.categories(),
        notificationsApi.list(),
      ]);
      setReports(myList);
      setCategories(cats);
      if (cats.length > 0 && !categoryId) setCategoryId(String(cats[0].id));
      setNotifications(notifs);
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (location.pathname.includes('/report')) setTab('report');
  }, [location.pathname]);

  const counts = useMemo(() => {
    const total = reports.length;
    const pending = reports.filter((r) => r.status === 'SUBMITTED' || r.status === 'VERIFIED').length;
    const inProgress = reports.filter((r) => r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS' || r.status === 'REOPENED').length;
    const resolved = reports.filter((r) => r.status === 'RESOLVED' || r.status === 'CLOSED').length;
    return { total, pending, inProgress, resolved };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const list = reports.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (categoryFilter && String(r.categoryId) !== categoryFilter) return false;
      if (searchQ.trim()) {
        const s = searchQ.toLowerCase();
        if (
          !r.title.toLowerCase().includes(s) &&
          !r.complaintCode.toLowerCase().includes(s) &&
          !r.neighborhood.toLowerCase().includes(s)
        ) {
          return false;
        }
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const da = new Date(a.reportedAt).getTime();
      const db = new Date(b.reportedAt).getTime();
      return sortOrder === 'newest' ? db - da : da - db;
    });
  }, [reports, statusFilter, categoryFilter, searchQ, sortOrder]);

  const openIssueById = async (id: number) => {
    const d = await citizenApi.myIssueDetail(id);
    setSelectedIssue(d);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    setSubmitErr('');
    const valid: File[] = [];
    for (const f of selected) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
        setSubmitErr('Only JPG, JPEG, PNG, and WebP photos are supported.');
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setSubmitErr(`Photo "${f.name}" exceeds the 5 MB size limit.`);
        return;
      }
      valid.push(f);
    }
    const next = [...photoFiles, ...valid].slice(0, 5);
    setPhotoFiles(next);
    setPhotoPreviews(next.map((f) => URL.createObjectURL(f)));
  };

  const removePhoto = (idx: number) => {
    const next = photoFiles.filter((_, i) => i !== idx);
    setPhotoFiles(next);
    setPhotoPreviews(next.map((f) => URL.createObjectURL(f)));
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitErr('');
    if (!pinConfirmed) {
      setSubmitErr('Please click "Confirm Pin Location" after placing the map pin.');
      return;
    }
    if (!categoryId) {
      setSubmitErr('Please select an issue category.');
      return;
    }
    setSubmitBusy(true);
    try {
      let uploadedIds: number[] = [];
      if (photoFiles.length > 0) {
        const uploaded = await citizenApi.uploadIssuePhotos(photoFiles);
        uploadedIds = uploaded.map((u) => u.id);
      }
      const created = await citizenApi.createIssue({
        categoryId: Number(categoryId),
        title,
        description,
        priority,
        latitude: pin.latitude,
        longitude: pin.longitude,
        address: pin.address,
        neighborhood: pin.neighborhood,
        city: pin.city,
        landmark: landmark || null,
        photoFileIds: uploadedIds,
        idempotencyKey: `${Date.now()}`,
      });
      setConfirmedIssue(created);
      setTitle('');
      setDescription('');
      setLandmark('');
      setPhotoFiles([]);
      setPhotoPreviews([]);
      setPinConfirmed(false);
      await loadAll();
    } catch (err: any) {
      setSubmitErr(err.response?.data?.message || 'Could not submit issue.');
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const updated = await citizenApi.updateProfile(profileForm);
      onUserChange(updated);
      setProfileMsg('Profile saved to database.');
    } catch (err: any) {
      setProfileErr(err.response?.data?.message || 'Profile update failed.');
    }
  };

  const handleProfilePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const updated = await citizenApi.uploadProfilePhoto(f);
      onUserChange(updated);
      setProfileMsg('Profile photo updated.');
    } catch (err: any) {
      setProfileErr(err.response?.data?.message || 'Photo upload failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/"><CivicConnectLogo /></Link>
            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold">
              CITIZEN PORTAL
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to="/map" className="hidden sm:inline-flex px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100">
              City Map
            </Link>
            <NotificationBell onSelectIssue={openIssueById} />
            <button
              type="button"
              onClick={() => {
                onLogout();
                navigate('/login');
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-900 via-teal-800 to-cyan-900 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-xs font-semibold text-teal-200">Welcome back,</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">{user.fullName}</h1>
            <p className="text-xs text-teal-100 mt-1">
              {user.neighborhood}, {user.city} · {user.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: ClipboardList },
              { id: 'report', label: 'Report Issue (Map)', icon: PlusCircle },
              { id: 'reports', label: `My Reports (${reports.length})`, icon: MapPin },
              { id: 'notifications', label: `Notifications (${notifications.filter((n) => !n.read).length})`, icon: Bell },
              { id: 'profile', label: 'Profile', icon: UserIcon },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setConfirmedIssue(null);
                  setTab(item.id as CitizenTab);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  tab === item.id ? 'bg-white text-teal-900 shadow-sm' : 'bg-teal-800/70 text-white hover:bg-teal-700'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-slate-500">Total Reported</div>
                <div className="text-3xl font-extrabold text-slate-900 mt-1">{counts.total}</div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-amber-600">Pending Verification</div>
                <div className="text-3xl font-extrabold text-amber-600 mt-1">{counts.pending}</div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-blue-600">In Progress</div>
                <div className="text-3xl font-extrabold text-blue-600 mt-1">{counts.inProgress}</div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-xs font-semibold text-emerald-600">Resolved</div>
                <div className="text-3xl font-extrabold text-emerald-600 mt-1">{counts.resolved}</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-slate-900">Recent Complaints</h2>
                  <button type="button" onClick={() => setTab('report')} className="px-3.5 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-bold">
                    + New Report
                  </button>
                </div>
                {reports.slice(0, 5).map((r) => (
                  <div
                    key={r.id}
                    onClick={() => openIssueById(r.id)}
                    className="cursor-pointer p-3.5 rounded-xl border border-slate-200 hover:border-teal-400 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono font-bold text-teal-700">{r.complaintCode} · {r.categoryName}</div>
                      <div className="font-bold text-sm text-slate-900 truncate">{r.title}</div>
                      <div className="text-xs text-slate-500">{r.areaLabel} · {new Date(r.reportedAt).toLocaleDateString()}</div>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
                {reports.length === 0 && <div className="text-xs text-slate-500 py-4">No issues reported yet.</div>}
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="font-extrabold text-slate-900">Recent Notifications</h2>
                <div className="space-y-2.5">
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => n.relatedIssueId && openIssueById(n.relatedIssueId)}
                      className="cursor-pointer p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50/40 text-xs"
                    >
                      <div className="font-bold text-slate-900">{n.title}</div>
                      <div className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</div>
                    </div>
                  ))}
                  {notifications.length === 0 && <div className="text-xs text-slate-500">All caught up!</div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'report' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            {confirmedIssue ? (
              <div className="max-w-2xl mx-auto text-center space-y-4 py-6">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">Complaint Submitted & Pinned!</h2>
                <div className="inline-block px-4 py-1.5 rounded-xl bg-teal-50 border border-teal-200 font-mono font-extrabold text-teal-800">
                  Complaint ID: {confirmedIssue.complaintCode}
                </div>
                <p className="text-sm text-slate-600">
                  <strong>{confirmedIssue.title}</strong> has been saved to the database at coordinates{' '}
                  <code>{confirmedIssue.latitude}, {confirmedIssue.longitude}</code> and the Municipal Admin has been notified.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openIssueById(confirmedIssue.id)}
                    className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold"
                  >
                    Track Complaint Details
                  </button>
                  <Link to="/map" className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
                    View on City Map
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmedIssue(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
                  >
                    Report Another Issue
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Pin a Neighborhood Issue on the Map</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Search an address, use browser location, click the map, or drag the marker, then confirm the pin location.
                  </p>
                </div>

                {submitErr && (
                  <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {submitErr}
                  </div>
                )}

                <MapPinPicker
                  value={pin}
                  onChange={setPin}
                  confirmed={pinConfirmed}
                  onConfirmChange={setPinConfirmed}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Issue Title *</label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Deep pothole near Metro Station exit"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Category *</label>
                      <select
                        required
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Severity / Priority *</label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as any)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                        <option value="CRITICAL">CRITICAL</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Street Address / Location *</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={pin.address}
                      onChange={(e) => setPin({ ...pin, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Landmark (Optional)</label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near Park / Signal"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Neighborhood *</label>
                    <input
                      type="text"
                      required
                      value={pin.neighborhood}
                      onChange={(e) => setPin({ ...pin, neighborhood: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={pin.city}
                      onChange={(e) => setPin({ ...pin, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Detailed Description *</label>
                  <textarea
                    required
                    minLength={10}
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the hazard, traffic impact, water pressure, or safety risk..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold">Upload Evidence Photographs (JPG, PNG, WebP · up to 5 images)</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold cursor-pointer inline-flex items-center gap-2">
                      <Upload className="w-4 h-4 text-teal-700" /> Choose Photos
                      <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoSelect} />
                    </label>
                    <span className="text-xs text-slate-500">{photoFiles.length} / 5 selected</span>
                  </div>
                  {photoPreviews.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                      {photoPreviews.map((src, idx) => (
                        <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200">
                          <img src={src} alt="Evidence preview" className="w-full h-24 object-cover" />
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/75 text-white"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitBusy}
                    className="px-7 py-3 rounded-2xl bg-teal-700 text-white font-bold text-sm hover:bg-teal-800 shadow-sm disabled:opacity-60"
                  >
                    {submitBusy ? 'Submitting Report...' : 'Submit Issue Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {tab === 'reports' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search ID, title, locality..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="">All Statuses</option>
                {['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED', 'REJECTED'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as any)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <tr>
                    <th className="py-2.5 pr-3">Complaint ID</th>
                    <th className="py-2.5 pr-3">Issue Title</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3">Location</th>
                    <th className="py-2.5 pr-3">Priority</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReports.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => openIssueById(r.id)}>
                      <td className="py-3 pr-3 font-mono font-bold text-teal-700">{r.complaintCode}</td>
                      <td className="py-3 pr-3 font-semibold text-slate-900">{r.title}</td>
                      <td className="py-3 pr-3 text-slate-600">{r.categoryName}</td>
                      <td className="py-3 pr-3 text-slate-600">{r.areaLabel}</td>
                      <td className="py-3 pr-3"><PriorityBadge priority={r.priority} /></td>
                      <td className="py-3 pr-3"><StatusBadge status={r.status} /></td>
                      <td className="py-3 text-slate-500">{new Date(r.updatedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredReports.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">No complaints match your filters.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Your Notification History</h2>
              <button
                type="button"
                onClick={async () => {
                  await notificationsApi.markAllRead();
                  loadAll();
                }}
                className="text-xs font-bold text-teal-700 hover:underline"
              >
                Mark all read
              </button>
            </div>
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => n.relatedIssueId && openIssueById(n.relatedIssueId)}
                className={`cursor-pointer p-4 rounded-2xl border ${n.read ? 'border-slate-200 bg-white' : 'border-teal-300 bg-teal-50/40'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900">{n.title}</span>
                  <span className="text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-xs text-slate-600 mt-1">{n.message}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'profile' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-2xl space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">Citizen Profile Settings</h2>
            {profileMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{profileMsg}</div>}
            {profileErr && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{profileErr}</div>}
            <div className="flex items-center gap-4">
              <label className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold cursor-pointer inline-flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-teal-700" /> Update Profile Picture
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleProfilePhoto} />
              </label>
            </div>
            <form onSubmit={handleProfileSave} className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input type="text" required value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Mobile</label>
                  <input type="text" required value={profileForm.mobileNumber} onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input type="text" required value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Neighborhood</label>
                  <input type="text" required value={profileForm.neighborhood} onChange={(e) => setProfileForm({ ...profileForm, neighborhood: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Home Address Line (Private - Admin Only)</label>
                <input type="text" value={profileForm.addressLine} onChange={(e) => setProfileForm({ ...profileForm, addressLine: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Short Bio</label>
                <textarea rows={2} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800">
                Save Profile Changes
              </button>
            </form>
          </div>
        )}
      </div>

      {selectedIssue && (
        <IssueDetailModal
          issue={selectedIssue}
          mode="citizen"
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
