export type IssueStatus =
  | 'SUBMITTED'
  | 'VERIFIED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REJECTED'
  | 'REOPENED';

export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: 'CITIZEN' | 'ADMIN';
  city: string;
  neighborhood: string;
  profilePhotoUrl?: string | null;
  active: boolean;
  addressLine?: string | null;
  bio?: string | null;
  alertsEnabled: boolean;
  createdAt: string;
}

export interface CategoryDto {
  id: number;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  colorHex: string;
  defaultDepartmentId?: number | null;
  defaultDepartmentName?: string | null;
  active: boolean;
  issueCount: number;
}

export interface DepartmentDto {
  id: number;
  code: string;
  name: string;
  description: string;
  contactEmail: string;
  slaHours: number;
  active: boolean;
  totalAssigned: number;
  openAssigned: number;
  resolvedAssigned: number;
}

export interface PhotoDto {
  id: number;
  url: string;
  originalFilename: string;
  caption?: string | null;
  createdAt: string;
}

export interface StatusHistoryDto {
  id: number;
  previousStatus?: string | null;
  newStatus: string;
  changedByName: string;
  changedByRole: string;
  publicRemarks?: string | null;
  internalRemarks?: string | null;
  changedAt: string;
}

export interface CommentDto {
  id: number;
  authorName: string;
  authorRole: string;
  body: string;
  createdAt: string;
}

export interface InternalNoteDto {
  id: number;
  authorName: string;
  note: string;
  createdAt: string;
}

export interface FeedbackDto {
  id: number;
  issueId: number;
  confirmedResolved: boolean;
  rating: number;
  feedbackText?: string | null;
  createdAt: string;
}

export interface PublicIssueSummaryDto {
  id: number;
  complaintCode: string;
  title: string;
  description: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  iconKey: string;
  colorHex: string;
  priority: IssuePriority;
  status: IssueStatus;
  latitude: number;
  longitude: number;
  neighborhood: string;
  city: string;
  landmark?: string | null;
  areaLabel: string;
  departmentId?: number | null;
  departmentName?: string | null;
  publicUpdateSummary?: string | null;
  primaryPhotoUrl?: string | null;
  reportedAt: string;
  resolvedAt?: string | null;
  updatedAt: string;
}

export interface IssueDetailDto {
  id: number;
  complaintCode: string;
  title: string;
  description: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  iconKey: string;
  colorHex: string;
  priority: IssuePriority;
  status: IssueStatus;
  latitude: number;
  longitude: number;
  address: string;
  neighborhood: string;
  city: string;
  landmark?: string | null;
  departmentId?: number | null;
  departmentName?: string | null;
  publicUpdateSummary?: string | null;
  reporterName: string;
  reporterEmail?: string | null;
  reporterMobile?: string | null;
  reportedAt: string;
  assignedAt?: string | null;
  resolvedAt?: string | null;
  closedAt?: string | null;
  dueAt?: string | null;
  updatedAt: string;
  photos: PhotoDto[];
  resolutionPhotos: PhotoDto[];
  statusHistory: StatusHistoryDto[];
  comments: CommentDto[];
  internalNotes: InternalNoteDto[];
  feedback?: FeedbackDto | null;
}

export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: string;
  relatedIssueId?: number | null;
  relatedComplaintCode?: string | null;
  read: boolean;
  createdAt: string;
}

export interface AnnouncementDto {
  id: number;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'URGENT';
  active: boolean;
  createdAt: string;
}

export interface ContactMessageDto {
  id: number;
  referenceCode: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'RESOLVED';
  adminReply?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicStatsDto {
  totalReported: number;
  resolvedCount: number;
  pendingCount: number;
  inProgressCount: number;
  departmentsCount: number;
  categoriesCount: number;
  avgResolutionHours: number;
  recentIssues: PublicIssueSummaryDto[];
  categories: CategoryDto[];
  announcements: AnnouncementDto[];
}

export interface AdminAnalyticsDto {
  totalComplaints: number;
  pendingComplaints: number;
  assignedComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  reopenedComplaints: number;
  overdueComplaints: number;
  avgResolutionHours: number;
  totalCitizens: number;
  byCategory: Array<{ name: string; count: number }>;
  byStatus: Array<{ status: string; count: number }>;
  monthlyTrends: Array<{ month: string; reported: number; resolved: number }>;
  departmentPerformance: Array<{ department: string; total: number; resolved: number; open: number; avgHours: number }>;
  byLocality: Array<{ locality: string; count: number }>;
  highPriorityList: Array<{ id: number; complaintCode: string; title: string; priority: string; status: string; neighborhood: string }>;
}

export interface CitizenSummaryDto {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  city: string;
  neighborhood: string;
  active: boolean;
  totalReports: number;
  createdAt: string;
}

export interface AuditLogDto {
  id: number;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: string | null;
  createdAt: string;
}

export interface GeocodeResultDto {
  displayName: string;
  latitude: number;
  longitude: number;
  city: string;
  neighborhood: string;
}
