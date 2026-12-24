import React, { useState } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { Building2, Calendar, CheckCircle2, Lock, MapPin, MessageSquare, RotateCcw, Star, Upload, X } from 'lucide-react';
import { adminApi, citizenApi } from '../services/api';
import type { DepartmentDto, IssueDetailDto } from '../types/civic';
import { CategoryIcon, PriorityBadge, StatusBadge } from './CivicBrandAndBadges';
import { createCivicMarkerIcon } from './CivicMap';

interface Props {
  issue: IssueDetailDto;
  mode: 'public' | 'citizen' | 'admin';
  departments?: DepartmentDto[];
  onClose: () => void;
  onUpdated?: (updated: IssueDetailDto) => void;
}

export const IssueDetailModal: React.FC<Props> = ({ issue, mode, departments = [], onClose, onUpdated }) => {
  const [commentText, setCommentText] = useState('');
  const [internalText, setInternalText] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [rating, setRating] = useState(5);
  const [confirmedResolved, setConfirmedResolved] = useState(true);
  const [feedbackText, setFeedbackText] = useState('');

  const [nextStatus, setNextStatus] = useState<string>(issue.status === 'SUBMITTED' ? 'VERIFIED' : issue.status);
  const [selectedDeptId, setSelectedDeptId] = useState<string>(issue.departmentId ? String(issue.departmentId) : '');
  const [nextPriority, setNextPriority] = useState<string>(issue.priority);
  const [publicRemarks, setPublicRemarks] = useState('');
  const [internalRemarks, setInternalRemarks] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const refreshAdmin = async () => {
    const fresh = await adminApi.issueDetail(issue.id);
    onUpdated?.(fresh);
  };

  const refreshCitizen = async () => {
    const fresh = await citizenApi.myIssueDetail(issue.id);
    onUpdated?.(fresh);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setBusy(true); setErr(''); setMsg('');
    try {
      if (mode === 'admin') {
        await adminApi.addComment(issue.id, commentText.trim());
        await refreshAdmin();
      } else {
        await citizenApi.addComment(issue.id, commentText.trim());
        await refreshCitizen();
      }
      setCommentText('');
      setMsg('Update comment posted.');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Failed to post comment.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdminStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(''); setMsg('');
    try {
      const updated = await adminApi.updateStatus(issue.id, {
        status: nextStatus,
        departmentId: selectedDeptId ? Number(selectedDeptId) : null,
        priority: nextPriority,
        publicRemarks,
        internalRemarks,
      });
      setPublicRemarks('');
      setInternalRemarks('');
      onUpdated?.(updated);
      setMsg(`Status updated to ${updated.status}.`);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Status transition failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAssignDept = async () => {
    if (!selectedDeptId) {
      setErr('Choose a department first.');
      return;
    }
    setBusy(true); setErr(''); setMsg('');
    try {
      const updated = await adminApi.assignDepartment(issue.id, {
        departmentId: Number(selectedDeptId),
        publicRemarks: publicRemarks || undefined,
        internalRemarks: internalRemarks || undefined,
      });
      onUpdated?.(updated);
      setMsg(`Assigned to ${updated.departmentName}.`);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Department assignment failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddInternalNote = async () => {
    if (!internalText.trim()) return;
    setBusy(true); setErr(''); setMsg('');
    try {
      await adminApi.addInternalNote(issue.id, internalText.trim());
      setInternalText('');
      await refreshAdmin();
      setMsg('Internal note saved.');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Could not save internal note.');
    } finally {
      setBusy(false);
    }
  };

  const handleResolutionUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setErr(''); setMsg('');
    try {
      await adminApi.uploadResolutionPhoto(issue.id, file, 'Completed municipal repair verification');
      await refreshAdmin();
      setMsg('Resolution photo uploaded.');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Photo upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleReopen = async () => {
    if (reopenReason.trim().length < 5) {
      setErr('Enter at least 5 characters explaining why this issue needs reopening.');
      return;
    }
    setBusy(true); setErr(''); setMsg('');
    try {
      const updated = await citizenApi.reopenIssue(issue.id, reopenReason.trim());
      setReopenReason('');
      onUpdated?.(updated);
      setMsg('Issue reopened and Admin notified.');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Could not reopen issue.');
    } finally {
      setBusy(false);
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(''); setMsg('');
    try {
      await citizenApi.submitFeedback(issue.id, {
        confirmedResolved,
        rating,
        feedbackText,
      });
      await refreshCitizen();
      setMsg('Thank you for submitting your resolution feedback!');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setBusy(false);
    }
  };

  const allowedNextStatuses = (() => {
    switch (issue.status) {
      case 'SUBMITTED': return ['VERIFIED', 'ASSIGNED', 'REJECTED'];
      case 'VERIFIED': return ['ASSIGNED', 'IN_PROGRESS', 'REJECTED'];
      case 'ASSIGNED': return ['IN_PROGRESS', 'RESOLVED', 'REJECTED'];
      case 'IN_PROGRESS': return ['RESOLVED', 'ASSIGNED', 'REJECTED'];
      case 'RESOLVED': return ['CLOSED', 'REOPENED'];
      case 'REOPENED': return ['VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];
      case 'REJECTED': return ['REOPENED'];
      default: return [];
    }
  })();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                {issue.complaintCode}
              </span>
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 mt-1.5">{issue.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue modal"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">{msg}</div>}
          {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">{err}</div>}

          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                  <CategoryIcon iconKey={issue.iconKey} className="w-4 h-4 text-teal-700" />
                  {issue.categoryName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {new Date(issue.reportedAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {issue.description}
              </p>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Location</div>
                  <div className="font-semibold text-slate-900 mt-0.5 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                    <span>{issue.address}</span>
                  </div>
                  {issue.landmark && <div className="text-slate-500 mt-1">Landmark: {issue.landmark}</div>}
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Assigned Department</div>
                  <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-teal-600" />
                    <span>{issue.departmentName || 'Pending Assignment'}</span>
                  </div>
                  <div className="text-slate-500 mt-1">Reporter: {issue.reporterName}</div>
                  {mode === 'admin' && issue.reporterEmail && (
                    <div className="text-slate-500 text-[11px]">{issue.reporterEmail} · {issue.reporterMobile}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 h-56">
              <MapContainer center={[Number(issue.latitude), Number(issue.longitude)]} zoom={15} className="w-full h-full">
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker
                  position={[Number(issue.latitude), Number(issue.longitude)]}
                  icon={createCivicMarkerIcon(issue.status, issue.iconKey)}
                />
              </MapContainer>
            </div>
          </div>

          {issue.photos.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Citizen Reported Photographs</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {issue.photos.map((p) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="group block rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img src={p.url} alt={p.originalFilename} className="w-full h-28 object-cover group-hover:scale-105 transition" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {issue.resolutionPhotos.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">Resolution Proof Photographs</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {issue.resolutionPhotos.map((p) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="block rounded-xl overflow-hidden border border-emerald-200 bg-emerald-50">
                    <img src={p.url} alt={p.originalFilename} className="w-full h-28 object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {mode === 'admin' && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">Municipal Workflow Controls</h3>
                <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-teal-700" /> Upload Resolution Photo
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleResolutionUpload} />
                </label>
              </div>
              <form onSubmit={handleAdminStatusSubmit} className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Next Status</label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                  >
                    <option value={issue.status} disabled>Current: {issue.status}</option>
                    {allowedNextStatuses.map((s) => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Assign Department</label>
                  <div className="flex gap-1.5">
                    <select
                      value={selectedDeptId}
                      onChange={(e) => setSelectedDeptId(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="">-- Select Department --</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAssignDept}
                      disabled={busy}
                      className="px-2.5 py-2 rounded-xl bg-slate-800 text-white text-[11px] font-semibold"
                    >
                      Assign
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Priority</label>
                  <select
                    value={nextPriority}
                    onChange={(e) => setNextPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={publicRemarks}
                    onChange={(e) => setPublicRemarks(e.target.value)}
                    placeholder="Public status remark visible to citizen..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={internalRemarks}
                    onChange={(e) => setInternalRemarks(e.target.value)}
                    placeholder="Internal remark..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy || allowedNextStatuses.length === 0}
                    className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 disabled:opacity-50"
                  >
                    Apply
                  </button>
                </div>
              </form>

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-600" /> Internal Municipal Notes (Admin Only)
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={internalText}
                    onChange={(e) => setInternalText(e.target.value)}
                    placeholder="Add internal engineering dispatch or inspection note..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddInternalNote}
                    disabled={busy}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
                  >
                    Save Note
                  </button>
                </div>
                {issue.internalNotes.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                    <span className="font-bold text-slate-900">{n.authorName}:</span> {n.note}
                    <span className="ml-2 text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'citizen' && (issue.status === 'RESOLVED' || issue.status === 'CLOSED') && (
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
              <div className="text-sm font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Resolution Feedback
              </div>
              {issue.feedback ? (
                <div className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-emerald-200">
                  <div className="font-bold">Rating: {issue.feedback.rating} / 5 · {issue.feedback.confirmedResolved ? 'Confirmed Resolved' : 'Reported Unresolved'}</div>
                  {issue.feedback.feedbackText && <div className="mt-1">{issue.feedback.feedbackText}</div>}
                </div>
              ) : (
                <form onSubmit={handleFeedback} className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 font-semibold">
                      <input type="checkbox" checked={confirmedResolved} onChange={(e) => setConfirmedResolved(e.target.checked)} />
                      Confirm issue was properly resolved
                    </label>
                    <div className="inline-flex items-center gap-1">
                      <span className="font-semibold">Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setRating(star)}>
                          <Star className={`w-4 h-4 ${star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Optional feedback on crew speed and repair quality..."
                      className="flex-1 px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs"
                    />
                    <button type="submit" disabled={busy} className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800">
                      Submit Rating
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {mode === 'citizen' && (issue.status === 'RESOLVED' || issue.status === 'REJECTED') && (
            <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
              <input
                type="text"
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                placeholder="Still broken or unresolved? Enter reason to reopen..."
                className="flex-1 px-3 py-2 rounded-xl border border-orange-200 bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleReopen}
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reopen Issue
              </button>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Status Timeline</h3>
              <div className="space-y-2.5">
                {issue.statusHistory.map((h) => (
                  <div key={h.id} className="p-3 rounded-xl border border-slate-200 bg-white text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={h.newStatus} />
                      <span className="text-[10px] text-slate-400">{new Date(h.changedAt).toLocaleString()}</span>
                    </div>
                    {h.publicRemarks && <div className="text-slate-700 mt-1.5">{h.publicRemarks}</div>}
                    <div className="text-[10px] text-slate-500 mt-1">Updated by {h.changedByName}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Updates & Comments ({issue.comments.length})
              </h3>
              <div className="space-y-2 max-h-56 overflow-y-auto mb-3">
                {issue.comments.length === 0 ? (
                  <div className="p-3 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                    No comments posted yet.
                  </div>
                ) : (
                  issue.comments.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{c.authorName} ({c.authorRole})</span>
                        <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="text-slate-700 mt-1">{c.body}</div>
                    </div>
                  ))
                )}
              </div>
              {mode !== 'public' && (
                <form onSubmit={handleComment} className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={mode === 'admin' ? 'Add public response for citizen...' : 'Add follow-up comment...'}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-3.5 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Post
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
