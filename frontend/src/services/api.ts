import axios from 'axios';
import type {
  AdminAnalyticsDto,
  AnnouncementDto,
  AuditLogDto,
  CategoryDto,
  CitizenSummaryDto,
  CommentDto,
  ContactMessageDto,
  DepartmentDto,
  FeedbackDto,
  GeocodeResultDto,
  InternalNoteDto,
  IssueDetailDto,
  NotificationDto,
  PhotoDto,
  PublicIssueSummaryDto,
  PublicStatsDto,
  UserDto,
} from '../types/civic';

const PUBLIC_NO_AUTH_PREFIXES = [
  '/auth/login',
  '/auth/admin/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/public/',
  '/geocode/',
];

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const url = config.url || '';
  const skipAuth = PUBLIC_NO_AUTH_PREFIXES.some((p) => url.startsWith(p));
  if (!skipAuth) {
    const token = localStorage.getItem('cc_access_token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && !String(original?.url || '').includes('/auth/')) {
      original._retry = true;
      const refreshToken = localStorage.getItem('cc_refresh_token');
      if (refreshToken) {
        try {
          const r = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const data = r.data?.data;
          if (data?.accessToken) {
            localStorage.setItem('cc_access_token', data.accessToken);
            localStorage.setItem('cc_refresh_token', data.refreshToken);
            localStorage.setItem('cc_user', JSON.stringify(data.user));
            original.headers.Authorization = `Bearer ${data.accessToken}`;
            return apiClient(original);
          }
        } catch {
          localStorage.removeItem('cc_access_token');
          localStorage.removeItem('cc_refresh_token');
          localStorage.removeItem('cc_user');
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (payload: any) => apiClient.post('/auth/register', payload).then((r) => r.data.data),
  registerWithPhoto: (form: FormData) =>
    apiClient.post('/auth/register-with-photo', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data.data),
  login: (email: string, password: string) => apiClient.post('/auth/login', { email, password }).then((r) => r.data.data),
  adminLogin: (email: string, password: string) => apiClient.post('/auth/admin/login', { email, password }).then((r) => r.data.data),
  logout: () => apiClient.post('/auth/logout').catch(() => undefined),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }).then((r) => r.data.data),
  resetPassword: (payload: { token: string; newPassword: string; confirmPassword: string }) =>
    apiClient.post('/auth/reset-password', payload).then((r) => r.data),
};

export const publicApi = {
  summary: (): Promise<PublicStatsDto> => apiClient.get('/public/summary').then((r) => r.data.data),
  categories: (): Promise<CategoryDto[]> => apiClient.get('/public/categories').then((r) => r.data.data),
  departments: (): Promise<DepartmentDto[]> => apiClient.get('/public/departments').then((r) => r.data.data),
  announcements: (): Promise<AnnouncementDto[]> => apiClient.get('/public/announcements').then((r) => r.data.data),
  issues: (params?: Record<string, any>): Promise<PublicIssueSummaryDto[]> =>
    apiClient.get('/public/issues', { params }).then((r) => r.data.data),
  issueDetail: (id: number): Promise<IssueDetailDto> => apiClient.get(`/public/issues/${id}`).then((r) => r.data.data),
  contact: (payload: { name: string; email: string; subject: string; message: string }): Promise<ContactMessageDto> =>
    apiClient.post('/public/contact', payload).then((r) => r.data.data),
  geocodeSearch: (q: string): Promise<GeocodeResultDto[]> =>
    apiClient.get('/geocode/search', { params: { q } }).then((r) => r.data.data),
  geocodeReverse: (lat: number, lon: number): Promise<GeocodeResultDto> =>
    apiClient.get('/geocode/reverse', { params: { lat, lon } }).then((r) => r.data.data),
};

export const citizenApi = {
  profile: (): Promise<UserDto> => apiClient.get('/citizen/profile').then((r) => r.data.data),
  updateProfile: (payload: any): Promise<UserDto> => apiClient.put('/citizen/profile', payload).then((r) => r.data.data),
  uploadProfilePhoto: (file: File): Promise<UserDto> => {
    const fd = new FormData();
    fd.append('file', file);
    return apiClient.post('/citizen/profile/photo', fd).then((r) => r.data.data);
  },
  uploadIssuePhotos: (files: File[]): Promise<PhotoDto[]> => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    return apiClient.post('/citizen/issues/photos', fd).then((r) => r.data.data);
  },
  createIssue: (payload: any): Promise<IssueDetailDto> => apiClient.post('/citizen/issues', payload).then((r) => r.data.data),
  myIssues: (): Promise<PublicIssueSummaryDto[]> => apiClient.get('/citizen/issues').then((r) => r.data.data),
  myIssueDetail: (id: number): Promise<IssueDetailDto> => apiClient.get(`/citizen/issues/${id}`).then((r) => r.data.data),
  addComment: (id: number, body: string): Promise<CommentDto> =>
    apiClient.post(`/citizen/issues/${id}/comments`, { body }).then((r) => r.data.data),
  reopenIssue: (id: number, reason: string): Promise<IssueDetailDto> =>
    apiClient.post(`/citizen/issues/${id}/reopen`, { reason }).then((r) => r.data.data),
  submitFeedback: (id: number, payload: { confirmedResolved: boolean; rating: number; feedbackText?: string }): Promise<FeedbackDto> =>
    apiClient.post(`/citizen/issues/${id}/feedback`, payload).then((r) => r.data.data),
};

export const adminApi = {
  analytics: (): Promise<AdminAnalyticsDto> => apiClient.get('/admin/analytics').then((r) => r.data.data),
  issues: (params?: Record<string, any>): Promise<IssueDetailDto[]> =>
    apiClient.get('/admin/issues', { params }).then((r) => r.data.data),
  issueDetail: (id: number): Promise<IssueDetailDto> => apiClient.get(`/admin/issues/${id}`).then((r) => r.data.data),
  updateStatus: (id: number, payload: any): Promise<IssueDetailDto> =>
    apiClient.patch(`/admin/issues/${id}/status`, payload).then((r) => r.data.data),
  assignDepartment: (id: number, payload: any): Promise<IssueDetailDto> =>
    apiClient.post(`/admin/issues/${id}/assign-department`, payload).then((r) => r.data.data),
  updatePriority: (id: number, priority: string): Promise<IssueDetailDto> =>
    apiClient.patch(`/admin/issues/${id}/priority`, { priority }).then((r) => r.data.data),
  addComment: (id: number, body: string): Promise<CommentDto> =>
    apiClient.post(`/admin/issues/${id}/comments`, { body }).then((r) => r.data.data),
  addInternalNote: (id: number, note: string): Promise<InternalNoteDto> =>
    apiClient.post(`/admin/issues/${id}/internal-notes`, { note }).then((r) => r.data.data),
  uploadResolutionPhoto: (id: number, file: File, caption?: string): Promise<PhotoDto> => {
    const fd = new FormData();
    fd.append('file', file);
    if (caption) fd.append('caption', caption);
    return apiClient.post(`/admin/issues/${id}/resolution-photo`, fd).then((r) => r.data.data);
  },
  exportCsv: () => apiClient.get('/admin/issues/export/csv', { responseType: 'blob' }).then((r) => r.data),
  departments: (): Promise<DepartmentDto[]> => apiClient.get('/admin/departments').then((r) => r.data.data),
  createDepartment: (payload: any): Promise<DepartmentDto> => apiClient.post('/admin/departments', payload).then((r) => r.data.data),
  updateDepartment: (id: number, payload: any): Promise<DepartmentDto> => apiClient.put(`/admin/departments/${id}`, payload).then((r) => r.data.data),
  updateCategory: (id: number, payload: any): Promise<CategoryDto> => apiClient.put(`/admin/categories/${id}`, payload).then((r) => r.data.data),
  citizens: (): Promise<CitizenSummaryDto[]> => apiClient.get('/admin/citizens').then((r) => r.data.data),
  toggleCitizenActive: (id: number): Promise<CitizenSummaryDto> =>
    apiClient.patch(`/admin/citizens/${id}/toggle-active`).then((r) => r.data.data),
  announcements: (): Promise<AnnouncementDto[]> => apiClient.get('/admin/announcements').then((r) => r.data.data),
  createAnnouncement: (payload: any): Promise<AnnouncementDto> =>
    apiClient.post('/admin/announcements', payload).then((r) => r.data.data),
  contactMessages: (): Promise<ContactMessageDto[]> => apiClient.get('/admin/contact-messages').then((r) => r.data.data),
  updateContactMessage: (id: number, payload: any): Promise<ContactMessageDto> =>
    apiClient.patch(`/admin/contact-messages/${id}`, payload).then((r) => r.data.data),
  auditLogs: (): Promise<AuditLogDto[]> => apiClient.get('/admin/audit-logs').then((r) => r.data.data),
};

export const notificationsApi = {
  list: (): Promise<NotificationDto[]> => apiClient.get('/notifications').then((r) => r.data.data),
  unreadCount: (): Promise<number> => apiClient.get('/notifications/unread-count').then((r) => r.data.data.count),
  markRead: (id: number): Promise<NotificationDto> => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: (): Promise<void> => apiClient.patch('/notifications/read-all').then(() => undefined),
};
