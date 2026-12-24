import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, LogIn, ShieldCheck, Upload, UserPlus } from 'lucide-react';
import { authApi } from '../services/api';
import type { UserDto } from '../types/civic';
import { CivicConnectLogo } from '../components/CivicBrandAndBadges';

export const CitizenRegisterPage: React.FC<{ onAuthSuccess: (u: UserDto, access: string, refresh: string) => void }> = ({
  onAuthSuccess,
}) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    city: 'Bengaluru',
    neighborhood: '',
    password: '',
    confirmPassword: '',
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      setError('Profile picture must be JPG, PNG, or WebP.');
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('Profile picture must be under 5 MB.');
      return;
    }
    setPhoto(f);
    setPreview(URL.createObjectURL(f));
    setError('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    setLoading(true);
    try {
      let data;
      if (photo) {
        const fd = new FormData();
        fd.append('data', new Blob([JSON.stringify(form)], { type: 'application/json' }));
        fd.append('photo', photo);
        data = await authApi.registerWithPhoto(fd);
      } else {
        data = await authApi.register(form);
      }
      onAuthSuccess(data.user, data.accessToken, data.refreshToken);
      navigate('/citizen');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/"><CivicConnectLogo /></Link>
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
            CITIZEN REGISTRATION
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Create Citizen Account</h1>
          <p className="text-xs text-slate-600 mt-1">
            Report neighborhood infrastructure issues on the city map and track resolutions.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3.5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Area / Neighborhood</label>
              <input
                type="text"
                required
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                placeholder="e.g. Indiranagar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Confirm Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 pt-1">
            {preview && <img src={preview} alt="Preview" className="w-12 h-12 rounded-full object-cover border border-slate-200" />}
            <label className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-teal-700" />
              {photo ? photo.name : 'Upload Profile Photo (Optional)'}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhoto} />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-teal-700 text-white font-bold text-sm hover:bg-teal-800 inline-flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" /> {loading ? 'Creating Account...' : 'Create Citizen Account'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
          Already registered? <Link to="/login" className="font-bold text-teal-700 hover:underline">Sign In Here</Link>
        </div>
      </div>
    </div>
  );
};

export const CitizenLoginPage: React.FC<{ onAuthSuccess: (u: UserDto, access: string, refresh: string) => void }> = ({
  onAuthSuccess,
}) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('citizen@civicconnect.demo');
  const [password, setPassword] = useState('Citizen@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login(email, password);
      onAuthSuccess(data.user, data.accessToken, data.refreshToken);
      navigate('/citizen');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="rounded-2xl bg-teal-900 text-white p-6 flex flex-col justify-between">
          <div>
            <div className="inline-block bg-white px-3 py-1.5 rounded-xl"><CivicConnectLogo /></div>
            <h2 className="text-xl font-extrabold mt-6">Citizen Utilities Portal</h2>
            <p className="text-xs text-teal-100 mt-1.5 leading-relaxed">
              Pin potholes, streetlights, water main leaks, and drainage issues directly on OpenStreetMap and monitor repairs from start to finish.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmail('citizen@civicconnect.demo');
                setPassword('Citizen@2026');
                setError('');
              }}
              className="w-full mt-5 text-left p-4 rounded-2xl bg-teal-800/80 border border-teal-600 hover:bg-teal-800 transition"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Demo Citizen Account</span>
                <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-900 text-[10px]">CITIZEN</span>
              </div>
              <div className="text-xs font-mono mt-1">citizen@civicconnect.demo</div>
              <div className="text-[11px] text-teal-200 mt-0.5">Password: Citizen@2026 · Ananya Rao</div>
            </button>
          </div>
          <div className="text-xs pt-4 border-t border-teal-800 text-teal-200">
            Municipal Administrator?{' '}
            <Link to="/admin/login" className="font-bold text-white underline">
              Go to Admin Portal
            </Link>
          </div>
        </div>

        <form onSubmit={submit} className="flex flex-col justify-center space-y-4">
          <h1 className="text-2xl font-extrabold text-slate-900">Citizen Sign In</h1>
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-between text-xs">
            <Link to="/forgot-password" className="text-teal-700 hover:underline">Forgot Password?</Link>
            <Link to="/register" className="font-bold text-teal-700 hover:underline">Register Citizen Account</Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-teal-700 text-white font-bold text-sm hover:bg-teal-800 inline-flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" /> {loading ? 'Signing In...' : 'Sign In as Citizen'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const AdminLoginPage: React.FC<{ onAuthSuccess: (u: UserDto, access: string, refresh: string) => void }> = ({
  onAuthSuccess,
}) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@civicconnect.gov.demo');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter administrator email and password.');
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.adminLogin(email.trim(), password);
      onAuthSuccess(data.user, data.accessToken, data.refreshToken);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Administrator sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-7 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/"><CivicConnectLogo compact /></Link>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> MUNICIPAL ADMIN
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Portal Sign In</h1>
          <p className="text-xs text-slate-600 mt-1">
            Restricted to authorized municipal officials. Admin accounts are provisioned through backend configuration.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={submit} noValidate autoComplete="off" className="space-y-3.5">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold mb-1">Administrator Email</label>
            <input
              id="admin-email"
              name="civic-admin-email"
              type="email"
              autoComplete="section-admin username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label htmlFor="admin-pwd" className="block text-xs font-semibold mb-1">Password</label>
            <div className="relative">
              <input
                id="admin-pwd"
                name="civic-admin-password"
                type={showPwd ? 'text' : 'password'}
                autoComplete="section-admin current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="button"
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 inline-flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-teal-400" /> {loading ? 'Verifying...' : 'Sign In as Admin'}
          </button>
        </form>

        <div className="flex justify-between text-xs pt-2 border-t border-slate-100">
          <Link to="/login" className="font-bold text-teal-700 hover:underline">Citizen Login</Link>
          <Link to="/" className="text-slate-500 hover:underline">Public Portal</Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotResetPasswordPage: React.FC<{ mode: 'forgot' | 'reset' }> = ({ mode }) => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const submitForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      const data = await authApi.forgotPassword(email);
      setMsg(`Reset token generated: ${data.resetTokenPreview}`);
      setToken(data.resetTokenPreview);
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Request failed.');
    }
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await authApi.resetPassword({ token, newPassword, confirmPassword });
      setMsg('Password updated! You may now sign in.');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Reset failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-7 shadow-sm space-y-4">
        <Link to="/"><CivicConnectLogo /></Link>
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-teal-700" />
          {mode === 'forgot' ? 'Forgot Password' : 'Reset Password'}
        </h1>
        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs break-all">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}
        {mode === 'forgot' ? (
          <form onSubmit={submitForgot} className="space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Account email" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-700 text-white text-sm font-bold">Request Reset Token</button>
            <div className="text-xs text-center"><Link to="/reset-password" className="text-teal-700 font-semibold hover:underline">Have a token? Reset Password</Link></div>
          </form>
        ) : (
          <form onSubmit={submitReset} className="space-y-3">
            <input type="text" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset token" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-700 text-white text-sm font-bold">Update Password</button>
          </form>
        )}
        <div className="text-xs text-center"><Link to="/login" className="text-slate-600 hover:underline">Back to Sign In</Link></div>
      </div>
    </div>
  );
};
