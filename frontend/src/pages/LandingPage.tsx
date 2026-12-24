import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  Mail,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { publicApi } from '../services/api';
import type { IssueDetailDto, PublicStatsDto } from '../types/civic';
import {
  CategoryIcon,
  CivicConnectLogo,
  MapPinDecor,
  PriorityBadge,
  StatusBadge,
  useCountUp,
} from '../components/CivicBrandAndBadges';
import { CityIssuesMap } from '../components/CivicMap';
import { IssueDetailModal } from '../components/IssueDetailModal';

const FAQS = [
  {
    q: 'How do I report a neighborhood pothole or broken streetlight?',
    a: 'Sign in or register as a Citizen, click Report an Issue, pin the exact street location on the interactive OpenStreetMap map, attach up to 5 photos, and submit. You receive a unique Complaint ID immediately.',
  },
  {
    q: 'Who receives and fixes my complaint?',
    a: 'Municipal administrators verify incoming reports and route them to the relevant city department (Roads & Transportation, Electricity & Streetlights, Water Supply, Sanitation, Drainage, or Public Infrastructure).',
  },
  {
    q: 'Is my email or phone number shown publicly on the map?',
    a: 'Never. Public map pins only display the neighborhood/area label, issue category, status, and non-sensitive updates so your personal privacy stays protected.',
  },
  {
    q: 'What if an issue is marked Resolved but the repair is incomplete?',
    a: 'Open the complaint from your Citizen Dashboard and click Reopen Issue with a short explanation, or rate the repair quality using our 1–5 star resolution feedback form.',
  },
];

const AnimatedStatCard: React.FC<{ label: string; value: number; suffix?: string; accent: string }> = ({
  label,
  value,
  suffix = '',
  accent,
}) => {
  const display = useCountUp(value);
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
      <div className={`text-3xl font-extrabold ${accent}`}>
        {display}
        {suffix}
      </div>
      <div className="text-xs font-semibold text-slate-600 mt-1">{label}</div>
    </div>
  );
};

export const LandingPage: React.FC = () => {
  const [summary, setSummary] = useState<PublicStatsDto | null>(null);
  const [mapIssues, setMapIssues] = useState<any[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<IssueDetailDto | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileNav, setMobileNav] = useState(false);

  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cSubject, setCSubject] = useState('');
  const [cMessage, setCMessage] = useState('');
  const [cBusy, setCBusy] = useState(false);
  const [cRef, setCRef] = useState('');
  const [cErr, setCErr] = useState('');

  useEffect(() => {
    publicApi.summary().then(setSummary).catch(() => null);
    publicApi.issues().then(setMapIssues).catch(() => null);
  }, []);

  const openIssueDetail = async (id: number) => {
    try {
      const detail = await publicApi.issueDetail(id);
      setSelectedIssue(detail);
    } catch {
      // Ignore network hiccup
    }
  };

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setCBusy(true);
    setCErr('');
    setCRef('');
    try {
      const res = await publicApi.contact({
        name: cName,
        email: cEmail,
        subject: cSubject,
        message: cMessage,
      });
      setCRef(res.referenceCode);
      setCName('');
      setCEmail('');
      setCSubject('');
      setCMessage('');
    } catch (err: any) {
      setCErr(err.response?.data?.message || 'Failed to send message. Check your entries.');
    } finally {
      setCBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/"><CivicConnectLogo /></Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <Link to="/map" className="hover:text-teal-700">Live Issue Map</Link>
            <a href="#categories" className="hover:text-teal-700">Categories</a>
            <a href="#how-it-works" className="hover:text-teal-700">How It Works</a>
            <a href="#faq" className="hover:text-teal-700">FAQ</a>
            <a href="#contact" className="hover:text-teal-700">Contact Us</a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link to="/login" className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100">
              Citizen Login
            </Link>
            <Link to="/admin/login" className="px-3.5 py-2 rounded-xl text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100">
              Admin Portal
            </Link>
            <Link to="/citizen/report" className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white hover:bg-teal-800 shadow-sm">
              Report an Issue
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileNav((v) => !v)}
            className="md:hidden p-2 rounded-xl bg-slate-100 text-slate-700"
            aria-label="Toggle navigation"
          >
            {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileNav && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 text-sm font-semibold">
            <Link to="/map" className="block py-1.5 text-slate-700">Live Issue Map</Link>
            <Link to="/login" className="block py-1.5 text-slate-700">Citizen Login</Link>
            <Link to="/admin/login" className="block py-1.5 text-teal-800">Admin Portal</Link>
            <Link to="/citizen/report" className="block py-2 text-center rounded-xl bg-teal-700 text-white">Report an Issue</Link>
          </div>
        )}
      </header>

      {summary && summary.announcements.length > 0 && (
        <div className="bg-teal-900 text-white text-xs py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center font-medium">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              <strong>{summary.announcements[0].title}:</strong> {summary.announcements[0].message}
            </span>
          </div>
        </div>
      )}

      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-white py-14 sm:py-20">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 border border-teal-200 shadow-md text-xs font-bold text-slate-800 absolute top-14 right-16"
        >
          <MapPin className="w-4 h-4 text-amber-500" /> Pothole Pinned · Roads Crew Assigned
        </motion.div>
        <motion.div
          animate={{ y: [0, 12, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 border border-emerald-200 shadow-md text-xs font-bold text-slate-800 absolute bottom-20 left-12"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Streetlight Restored · 5/5 Rating
        </motion.div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center space-y-5"
          >
            <MapPinDecor />
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Together, Let&apos;s Build{' '}
              <span className="text-teal-700">Better Neighborhoods.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
              Pin potholes, broken streetlights, water main leaks, and sanitation hazards directly on an interactive city map. Track municipal verification, department dispatch, and verified repairs in real time.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/citizen/report"
                className="px-6 py-3.5 rounded-2xl bg-teal-700 text-white font-bold text-sm hover:bg-teal-800 shadow-md inline-flex items-center gap-2 transition"
              >
                <MapPin className="w-4 h-4" /> Report an Issue <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/map"
                className="px-6 py-3.5 rounded-2xl bg-white border border-slate-300 text-slate-800 font-bold text-sm hover:bg-slate-50 inline-flex items-center gap-2 transition"
              >
                <Layers className="w-4 h-4 text-teal-700" /> Explore City Issue Map
              </Link>
              <Link
                to="/register"
                className="px-5 py-3.5 rounded-2xl text-teal-800 font-bold text-sm hover:bg-teal-50 transition"
              >
                Create Citizen Account
              </Link>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            <AnimatedStatCard label="Total Civic Issues Reported" value={summary?.totalReported ?? 0} accent="text-slate-900" />
            <AnimatedStatCard label="Issues Resolved & Verified" value={summary?.resolvedCount ?? 0} accent="text-emerald-600" />
            <AnimatedStatCard label="Active Crew Dispatches" value={summary?.inProgressCount ?? 0} accent="text-blue-600" />
            <AnimatedStatCard label="Pending Verification" value={summary?.pendingCount ?? 0} accent="text-amber-600" />
          </div>
        </div>
      </section>

      <section className="py-12 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Live City Issue Map</h2>
              <p className="text-sm text-slate-600 mt-1">
                Every pin reflects a verified neighborhood complaint stored in our municipal database. Click any pin for status history.
              </p>
            </div>
            <Link to="/map" className="text-sm font-bold text-teal-700 hover:underline inline-flex items-center gap-1">
              Open Full-Screen Map & Filters <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <CityIssuesMap issues={mapIssues} onSelectIssue={openIssueDetail} heightClass="h-[420px]" />
        </div>
      </section>

      <section id="categories" className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Supported Civic Categories</h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Automatically linked to city departments with trackable turnaround targets.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(summary?.categories || []).map((cat) => (
            <Link
              key={cat.id}
              to={`/map?categoryId=${cat.id}`}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: cat.colorHex }}
                  >
                    <CategoryIcon iconKey={cat.iconKey} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {cat.issueCount} reports
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 mt-3">{cat.name}</h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{cat.description}</p>
              </div>
              {cat.defaultDepartmentName && (
                <div className="text-[11px] font-semibold text-teal-700 mt-3 pt-2.5 border-t border-slate-100">
                  Dept: {cat.defaultDepartmentName}
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      <section className="py-14 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Recently Reported Issues</h2>
              <p className="text-sm text-slate-600 mt-1">Real-time neighborhood reports with field status updates.</p>
            </div>
            <Link to="/map" className="text-xs font-bold px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100">
              Browse All Reports
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {(summary?.recentIssues || []).map((issue) => (
              <div
                key={issue.id}
                onClick={() => openIssueDetail(issue.id)}
                className="cursor-pointer rounded-2xl bg-white border border-slate-200 overflow-hidden hover:shadow-md hover:border-teal-400 transition flex flex-col justify-between"
              >
                <div>
                  {issue.primaryPhotoUrl && (
                    <img src={issue.primaryPhotoUrl} alt={issue.title} className="w-full h-40 object-cover border-b border-slate-100" />
                  )}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-teal-700">{issue.complaintCode}</span>
                      <StatusBadge status={issue.status} />
                    </div>
                    <h3 className="font-bold text-slate-900 line-clamp-1">{issue.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{issue.description}</p>
                  </div>
                </div>
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-teal-600" /> {issue.areaLabel}</span>
                  <PriorityBadge priority={issue.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">How CivicConnect Works</h2>
          <p className="text-sm text-slate-600 mt-1">Transparent 4-stage resolution workflow from street pin to verified repair.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: MapPin, title: '1. Pin on Map', desc: 'Drop or drag an OpenStreetMap marker at the exact utility fault and upload photos.' },
            { icon: ShieldCheck, title: '2. Admin Verification', desc: 'Municipal moderators verify severity and route the ticket to the right city department.' },
            { icon: Wrench, title: '3. Field Dispatch', desc: 'Crews update work status to In Progress with live timeline notifications.' },
            { icon: CheckCircle2, title: '4. Citizen Sign-off', desc: 'Inspect resolution photos, rate the repair 1–5 stars, or reopen if incomplete.' },
          ].map((step, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                <step.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{step.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {[
            { icon: Clock, title: 'SLA & Overdue Tracking', text: 'Departments track target turnaround hours automatically to keep neighborhoods safe.' },
            { icon: Layers, title: 'Zero Private Address Leaks', text: 'Exact home lines & contact numbers remain restricted to verified municipal officials.' },
            { icon: CheckCircle2, title: 'Real-Time Notifications', text: 'Receive instant updates at every state change from Submitted through Closed.' },
          ].map((b, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-teal-900 text-white space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-sm">
                <b.icon className="w-4 h-4 text-amber-300" /> {b.title}
              </div>
              <p className="text-xs text-teal-100 leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="py-14 bg-slate-50 border-y border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-slate-900 mb-6">Frequently Asked Questions</h2>
          {FAQS.map((item, idx) => (
            <div key={idx} className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed">{item.a}</div>}
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="py-14 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-10 grid md:grid-cols-5 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
              <Mail className="w-3.5 h-3.5" /> Municipal Helpdesk
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Contact Us</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Have a ward inquiry, accessibility request, or partnership question? Messages are persisted in our municipal inbox with a unique tracking code.
            </p>
          </div>

          <form onSubmit={handleContact} className="md:col-span-3 space-y-3">
            {cRef && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                Message received! Reference Code: <span className="font-mono font-bold">{cRef}</span>
              </div>
            )}
            {cErr && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{cErr}</div>}
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                minLength={2}
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Your Full Name"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="email"
                required
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="Email Address"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <input
              type="text"
              required
              minLength={3}
              value={cSubject}
              onChange={(e) => setCSubject(e.target.value)}
              placeholder="Subject"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <textarea
              required
              minLength={10}
              rows={3}
              value={cMessage}
              onChange={(e) => setCMessage(e.target.value)}
              placeholder="Describe your message..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              disabled={cBusy}
              className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 disabled:opacity-60"
            >
              {cBusy ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-300 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <span className="font-bold text-white">CivicConnect</span> · Smart City Utilities & Map-Pinned Issue Portal
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/map" className="hover:text-white">Issue Map</Link>
            <Link to="/login" className="hover:text-white">Citizen Login</Link>
            <Link to="/register" className="hover:text-white">Register</Link>
            <Link to="/admin/login" className="hover:text-white">Admin Portal</Link>
          </div>
        </div>
      </footer>

      {selectedIssue && (
        <IssueDetailModal issue={selectedIssue} mode="public" onClose={() => setSelectedIssue(null)} />
      )}
    </div>
  );
};
