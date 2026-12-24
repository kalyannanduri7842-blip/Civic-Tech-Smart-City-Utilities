import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { AdminLoginPage, CitizenLoginPage, CitizenRegisterPage } from '../pages/AuthPages';
import { CivicConnectLogo, PriorityBadge, StatusBadge } from '../components/CivicBrandAndBadges';

vi.mock('../components/CivicMap', () => ({
  CityIssuesMap: () => <div data-testid="city-map-mock">OpenStreetMap Mock</div>,
  MapPinPicker: () => <div data-testid="pin-picker-mock">Pin Picker Mock</div>,
  createCivicMarkerIcon: () => ({}),
}));

vi.mock('../services/api', () => ({
  publicApi: {
    summary: vi.fn().mockResolvedValue({
      totalReported: 12,
      resolvedCount: 5,
      pendingCount: 4,
      inProgressCount: 3,
      departmentsCount: 6,
      categoriesCount: 8,
      avgResolutionHours: 14.5,
      recentIssues: [],
      categories: [],
      announcements: [],
    }),
    issues: vi.fn().mockResolvedValue([]),
    categories: vi.fn().mockResolvedValue([]),
    contact: vi.fn(),
  },
  authApi: {
    login: vi.fn(),
    adminLogin: vi.fn(),
    register: vi.fn(),
  },
}));

describe('CivicConnect UI Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders brand logo, status badges, and priority badges', () => {
    render(
      <div>
        <CivicConnectLogo />
        <StatusBadge status="IN_PROGRESS" />
        <PriorityBadge priority="CRITICAL" />
      </div>
    );
    expect(screen.getByText(/Smart City Utilities/i)).toBeInTheDocument();
    expect(screen.getByText('IN PROGRESS')).toBeInTheDocument();
    expect(screen.getByText('CRITICAL')).toBeInTheDocument();
  });

  it('renders CivicConnect landing page hero and interactive map preview', async () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Build/i)).toBeInTheDocument();
    expect(screen.getByText(/Better Neighborhoods/i)).toBeInTheDocument();
    expect(screen.getByTestId('city-map-mock')).toBeInTheDocument();
  });

  it('renders Citizen Registration with Citizen-only fields and no admin role picker', () => {
    render(
      <MemoryRouter>
        <CitizenRegisterPage onAuthSuccess={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Create Citizen Account/i })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /ADMIN/i })).not.toBeInTheDocument();
  });

  it('renders Citizen Login and separate Admin Login portals without hardcoded admin password', () => {
    render(
      <MemoryRouter>
        <CitizenLoginPage onAuthSuccess={() => {}} />
        <AdminLoginPage onAuthSuccess={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByText('Citizen Sign In')).toBeInTheDocument();
    expect(screen.getByText('Admin Portal Sign In')).toBeInTheDocument();
    const adminPwd = screen.getByLabelText('Password', { selector: '#admin-pwd' }) as HTMLInputElement;
    expect(adminPwd.value).toBe('');
  });
});
