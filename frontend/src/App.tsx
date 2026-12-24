import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { authApi } from './services/api';
import type { UserDto } from './types/civic';
import { LandingPage } from './pages/LandingPage';
import { CityMapPage } from './pages/CityMapPage';
import { AdminLoginPage, CitizenLoginPage, CitizenRegisterPage, ForgotResetPasswordPage } from './pages/AuthPages';
import { CitizenDashboardPage } from './pages/CitizenDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export const App: React.FC = () => {
  const [user, setUser] = useState<UserDto | null>(() => {
    try {
      const raw = localStorage.getItem('cc_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const handleAuth = (u: UserDto, access: string, refresh: string) => {
    localStorage.setItem('cc_access_token', access);
    localStorage.setItem('cc_refresh_token', refresh);
    localStorage.setItem('cc_user', JSON.stringify(u));
    setUser(u);
  };

  const handleUserChange = (u: UserDto) => {
    localStorage.setItem('cc_user', JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    authApi.logout();
    localStorage.removeItem('cc_access_token');
    localStorage.removeItem('cc_refresh_token');
    localStorage.removeItem('cc_user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/map" element={<CityMapPage />} />
        <Route path="/login" element={<CitizenLoginPage onAuthSuccess={handleAuth} />} />
        <Route path="/admin/login" element={<AdminLoginPage onAuthSuccess={handleAuth} />} />
        <Route path="/admin-login" element={<Navigate to="/admin/login" replace />} />
        <Route path="/register" element={<CitizenRegisterPage onAuthSuccess={handleAuth} />} />
        <Route path="/forgot-password" element={<ForgotResetPasswordPage mode="forgot" />} />
        <Route path="/reset-password" element={<ForgotResetPasswordPage mode="reset" />} />
        <Route
          path="/citizen/*"
          element={
            user?.role === 'CITIZEN' ? (
              <CitizenDashboardPage user={user} onUserChange={handleUserChange} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin/*"
          element={
            user?.role === 'ADMIN' ? (
              <AdminDashboardPage user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
