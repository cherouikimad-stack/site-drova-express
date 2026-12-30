import React, { useState, useEffect } from 'react';
import { BrandLogo } from '../components/common/BrandLogo.tsx';
import {
  auth,
  googleSignInBasic,
  googleSignInWithSheets,
  emailPasswordSignIn,
  sendAdminPasswordReset,
  sendAdminVerificationEmail,
  getSheetsAccessToken,
  clearSheetsAccessToken,
} from '../lib/firebase.ts';
import { signOut, onAuthStateChanged, User } from 'firebase/auth';
import { GoogleSheetsPanel } from '../components/admin/GoogleSheetsPanel.tsx';
import { AgenciesManagerPanel } from '../components/admin/AgenciesManagerPanel.tsx';
import { AdminsManagerPanel } from '../components/admin/AdminsManagerPanel.tsx';
import { GoogleSignInButton } from '../components/common/GoogleSignInButton.tsx';
import { useSiteContent, mergeCoverageWithDefaults, DEFAULT_PUBLIC_SETTINGS } from '../context/SiteContentContext.tsx';
import { WilayaStatus } from '../config/coverage.ts';
import { AgencyMarker } from '../config/agencies.ts';
import {
  ShieldCheck,
  LogOut,
  Users,
  Download,
  Filter,
  Search,
  CheckCircle2,
  Clock,
  Eye,
  Settings,
  MapPin,
  Mail,
  RefreshCw,
  Phone,
  Building,
  AlertCircle,
  ExternalLink,
  Calculator,
  FileSpreadsheet,
  Save,
  Building2,
  History,
} from 'lucide-react';
import { DEFAULT_TARIFFS, TariffZoneConfig } from '../config/tariffs.ts';

interface ApplicationItem {
  id: number;
  storeName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  wilaya: string;
  commune: string;
  businessType: string;
  productCategory: string;
  estimatedDailyParcels: number;
  currentDeliveryCompany?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  websiteUrl?: string;
  notes?: string;
  status: 'NEW' | 'REVIEWING' | 'CONTACTED' | 'APPROVED' | 'REJECTED';
  adminNotes?: string;
  createdAt: string;
}

interface ContactMessage {
  id: number;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface AuditLogItem {
  id: number;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  summary: string;
  ipAddress?: string | null;
  createdAt: string;
}

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
}

function mapFirebaseSignInError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'تم حظر النافذة المنبثقة من المتصفح. يمكنك تسجيل الدخول مباشرة عبر البريد الإلكتروني وكلمة المرور بالأسفل.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'تم إلغاء تسجيل الدخول عبر Google.';
    case 'auth/unauthorized-domain':
      return 'هذا النطاق غير مضاف بعد في Firebase Authentication (Authorized domains).';
    case 'auth/network-request-failed':
      return 'خطأ في الشبكة أثناء تسجيل الدخول. تحقق من اتصالك بالإنترنت.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل بعد في Firebase Console (Authentication → Sign-in method → Email/Password).';
    case 'auth/too-many-requests':
      return 'محاولات دخول كثيرة. يرجى الانتظار قليلاً ثم إعادة المحاولة.';
    default:
      return 'تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.';
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [sheetsAccessToken, setSheetsAccessToken] = useState<string | null>(() => getSheetsAccessToken());
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [emailSubmitting, setEmailSubmitting] = useState(false);

  const {
    agencies: liveAgencies,
    tariffs: liveTariffs,
    refreshSiteContent,
    updateSettingsLocal,
    setAgenciesLocal,
    setWilayasLocal,
    setTariffsLocal,
  } = useSiteContent();

  type AdminTab = 'applications' | 'contacts' | 'agencies' | 'coverage' | 'tariffs' | 'sheets' | 'settings' | 'audit' | 'admins';
  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    const requestedTab = new URLSearchParams(window.location.search).get('tab');
    const validTabs = new Set(['applications', 'contacts', 'agencies', 'coverage', 'tariffs', 'sheets', 'settings', 'audit', 'admins']);
    return requestedTab && validTabs.has(requestedTab)
      ? (requestedTab as AdminTab)
      : 'applications';
  });

  // Tariffs state
  const [tariffs, setTariffs] = useState<TariffZoneConfig>(liveTariffs || DEFAULT_TARIFFS);
  const [savingTariffs, setSavingTariffs] = useState(false);
  const [tariffSavedSuccess, setTariffSavedSuccess] = useState(false);
  const [tariffError, setTariffError] = useState<string | null>(null);

  const handleSaveTariffs = async () => {
    if (!authToken) return;
    setSavingTariffs(true);
    setTariffSavedSuccess(false);
    setTariffError(null);
    try {
      const res = await fetch('/api/admin/tariffs', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ tariffs }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'فشل حفظ الأسعار');
      }
      const saved: TariffZoneConfig = data?.tariffs || tariffs;
      setTariffs(saved);
      setTariffsLocal(saved);
      await refreshSiteContent();
      setTariffSavedSuccess(true);
      setTimeout(() => setTariffSavedSuccess(false), 3500);
    } catch (err) {
      setTariffError(err instanceof Error ? err.message : 'تعذر حفظ الأسعار على الخادم.');
    } finally {
      setSavingTariffs(false);
    }
  };

  // Applications state
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [stats, setStats] = useState({ TOTAL: 0, NEW: 0, REVIEWING: 0, CONTACTED: 0, APPROVED: 0, REJECTED: 0 });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [adminNotesDraft, setAdminNotesDraft] = useState('');
  const [savingAppNotes, setSavingAppNotes] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Contact messages state
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [contactStatusFilter, setContactStatusFilter] = useState<'ALL' | 'NEW' | 'READ' | 'RESPONDED' | 'ARCHIVED'>('ALL');
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  // Settings state (all editable public variables)
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({
    ...DEFAULT_PUBLIC_SETTINGS,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Agencies state (synced to DB via AgenciesManagerPanel)
  const [adminAgencies, setAdminAgencies] = useState<AgencyMarker[]>(liveAgencies);

  // Coverage state
  const [coverageList, setCoverageList] = useState<any[]>([]);
  const [coverageSearch, setCoverageSearch] = useState('');
  const [coverageStatusFilter, setCoverageStatusFilter] = useState<'ALL' | WilayaStatus>('ALL');
  const [coverageFeedback, setCoverageFeedback] = useState<string | null>(null);
  const [savingWilayaCode, setSavingWilayaCode] = useState<string | null>(null);

  // Monitor Firebase Auth state (authorization is strictly enforced server-side via /api/admin/me)
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      setCurrentUser(user);
      setAccessDenied(false);

      if (user) {
        try {
          const token = await user.getIdToken();
          if (active) setAuthToken(token);
        } catch {
          if (active) setAuthToken(null);
        }
      } else {
        setAuthToken(null);
        clearSheetsAccessToken();
        setSheetsAccessToken(null);
      }

      if (active) setAuthLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    setAdminNotesDraft(selectedApp?.adminNotes || '');
  }, [selectedApp]);

  const handleSignIn = async () => {
    setAuthNotice(null);
    setAuthSuccess(null);

    try {
      setAuthLoading(true);
      const user = await googleSignInBasic();
      setAccessDenied(false);
      setCurrentUser(user);

      const idToken = await user.getIdToken(true);
      setAuthToken(idToken);
    } catch (err) {
      setAuthNotice(mapFirebaseSignInError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthNotice(null);
    setAuthSuccess(null);
    if (!loginEmail.trim() || !loginPassword) {
      setAuthNotice('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }
    try {
      setEmailSubmitting(true);
      const user = await emailPasswordSignIn(loginEmail, loginPassword);
      setAccessDenied(false);
      setCurrentUser(user);
      setLoginPassword('');
      const idToken = await user.getIdToken(true);
      setAuthToken(idToken);
    } catch (err) {
      setAuthNotice(mapFirebaseSignInError(err));
    } finally {
      setEmailSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setAuthNotice(null);
    setAuthSuccess(null);
    if (!loginEmail.trim()) {
      setAuthNotice('أدخل بريدك الإلكتروني أولاً ثم اضغط على «نسيت كلمة المرور؟».');
      return;
    }
    try {
      setEmailSubmitting(true);
      await sendAdminPasswordReset(loginEmail);
      setAuthSuccess('تم إرسال رابط إنشاء أو إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.');
    } catch (err) {
      setAuthNotice(mapFirebaseSignInError(err));
    } finally {
      setEmailSubmitting(false);
    }
  };

  const handleSendVerification = async () => {
    if (!currentUser) return;
    setAuthNotice(null);
    setAuthSuccess(null);
    try {
      await sendAdminVerificationEmail(currentUser);
      setAuthSuccess('تم إرسال رابط تأكيد البريد الإلكتروني. افتح الرسالة وأكّد بريدك ثم سجّل الدخول مجدداً.');
    } catch (err) {
      setAuthNotice(mapFirebaseSignInError(err));
    }
  };

  const handleConnectSheets = async () => {
    try {
      const { user, accessToken } = await googleSignInWithSheets();
      setAccessDenied(false);
      setSheetsAccessToken(accessToken);
      setCurrentUser(user);

      const idToken = await user.getIdToken();
      setAuthToken(idToken);
    } catch (err) {
      setAuthNotice(mapFirebaseSignInError(err));
    }
  };

  const handleSheetsAuthExpired = () => {
    clearSheetsAccessToken();
    setSheetsAccessToken(null);
  };

  const handleSignOut = async () => {
    clearSheetsAccessToken();
    setSheetsAccessToken(null);
    setAccessDenied(false);
    setAuthToken(null);
    await signOut(auth);
    setApplications([]);
    setContacts([]);
    setAuditLogs([]);
    setSelectedApp(null);
  };

  // Fetch applications & stats when authenticated
  const fetchData = async () => {
    if (!authToken) return;
    setLoadingData(true);
    try {
      // 0. Verify admin authorization server-side before loading private records
      let activeToken = authToken;
      let meRes = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (meRes.status === 401 && currentUser) {
        try {
          const refreshed = await currentUser.getIdToken(true);
          activeToken = refreshed;
          setAuthToken(refreshed);
          meRes = await fetch('/api/admin/me', {
            headers: { Authorization: `Bearer ${refreshed}` },
          });
        } catch {
          // keep original 401 handling
        }
      }
      if (meRes.status === 403) {
        setAccessDenied(true);
        setApplications([]);
        setContacts([]);
        setAuditLogs([]);
        return;
      }
      if (meRes.status === 401) {
        setAuthToken(null);
        setAuthNotice('Votre session a expiré. Veuillez vous reconnecter.');
        return;
      }
      if (!meRes.ok) {
        return;
      }
      setAccessDenied(false);

      // 1. Applications stats
      const statsRes = await fetch('/api/admin/applications/stats', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // 2. Applications list
      const queryParams = new URLSearchParams();
      if (statusFilter !== 'ALL') queryParams.append('status', statusFilter);
      if (searchTerm) queryParams.append('search', searchTerm);

      const appsRes = await fetch(`/api/admin/applications?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData);
      }

      // 3. Contacts
      const contactsRes = await fetch('/api/admin/contacts', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (contactsRes.ok) {
        const contactsData = await contactsRes.json();
        setContacts(contactsData);
      }

      // 4. Settings (authenticated endpoint includes private Google Sheets link)
      const settingsRes = await fetch('/api/admin/settings', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSiteSettings((prev) => ({ ...prev, ...settingsData }));
      }

      // 5. Coverage
      const covRes = await fetch('/api/coverage', { cache: 'no-store' });
      if (covRes.ok) {
        const covData = await covRes.json();
        setCoverageList(covData);
        setWilayasLocal(mergeCoverageWithDefaults(covData));
      }

      // 6. Agencies
      const agRes = await fetch('/api/agencies', { cache: 'no-store' });
      if (agRes.ok) {
        const agData = await agRes.json();
        if (Array.isArray(agData)) {
          setAdminAgencies(agData);
          setAgenciesLocal(agData);
        }
      }

      // 7. Tariffs
      const tarRes = await fetch('/api/tariffs', { cache: 'no-store' });
      if (tarRes.ok) {
        const tarData = await tarRes.json();
        if (tarData && typeof tarData === 'object') {
          setTariffs(tarData);
          setTariffsLocal(tarData);
        }
      }

      // 8. Persistent audit logs
      const auditRes = await fetch('/api/admin/audit-logs?limit=100', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (auditRes.ok) {
        const auditData = await auditRes.json();
        if (Array.isArray(auditData)) {
          setAuditLogs(auditData);
        }
      }
    } catch {
      // ignore transient network errors during background refresh
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      fetchData();
    }
  }, [authToken, statusFilter, searchTerm]);

  // Handle application status change
  const handleUpdateStatus = async (appId: number, newStatus: string, adminNotes?: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/applications/${appId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: newStatus, adminNotes }),
      });

      if (res.ok) {
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? { ...a, status: newStatus as any, adminNotes } : a))
        );
        if (selectedApp?.id === appId) {
          setSelectedApp((prev) => (prev ? { ...prev, status: newStatus as any, adminNotes } : null));
        }
        // Refresh counts
        const statsRes = await fetch('/api/admin/applications/stats', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (statsRes.ok) setStats(await statsRes.json());
      }
    } catch {
      // ignore transient status update failure
    }
  };

  const handleSaveAppNotes = async () => {
    if (!selectedApp) return;
    setSavingAppNotes(true);
    try {
      await handleUpdateStatus(selectedApp.id, selectedApp.status, adminNotesDraft);
    } finally {
      setSavingAppNotes(false);
    }
  };

  const handleUpdateContactStatus = async (contactId: number, status: 'NEW' | 'READ' | 'RESPONDED' | 'ARCHIVED') => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/admin/contacts/${contactId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setContacts((prev) =>
          prev.map((c) => (c.id === contactId ? { ...c, status } : c))
        );
      }
    } catch {
      // ignore transient network errors
    }
  };

  // Export CSV
  const handleExportCSV = async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/admin/applications-export.csv', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `drova_merchants_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('CSV export failed:', err);
    }
  };

  // Save single setting live
  const handleSaveSetting = async (key: string, value: string) => {
    if (!authToken) return;
    setSavingSettings(true);
    setSettingsSuccess(null);
    setSettingsError(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save setting');
      }
      setSiteSettings((prev) => ({ ...prev, [key]: value }));
      updateSettingsLocal({ [key]: value });
      await refreshSiteContent();
      setSettingsSuccess(`تم حفظ ونشر "${key}" مباشرة على الموقع!`);
      setTimeout(() => setSettingsSuccess(null), 3500);
    } catch (err) {
      console.error('Failed to save setting:', err);
      setSettingsError(err instanceof Error ? err.message : 'تعذر حفظ الإعداد.');
      throw err;
    } finally {
      setSavingSettings(false);
    }
  };

  // Save ALL editable public settings in one click
  const handleSaveAllSettings = async () => {
    if (!authToken) return;
    setSavingSettings(true);
    setSettingsSuccess(null);
    setSettingsError(null);
    try {
      const payload: Record<string, string> = {};
      for (const key of Object.keys(DEFAULT_PUBLIC_SETTINGS)) {
        payload[key] = siteSettings[key] ?? '';
      }
      const res = await fetch('/api/admin/settings/bulk', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ settings: payload }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'تعذر حفظ الإعدادات');
      }
      updateSettingsLocal(payload);
      await refreshSiteContent();
      setSettingsSuccess('تم حفظ ونشر جميع إعدادات الموقع مباشرة!');
      setTimeout(() => setSettingsSuccess(null), 4000);
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : 'تعذر حفظ جميع الإعدادات.');
    } finally {
      setSavingSettings(false);
    }
  };

  // Update a wilaya's status, agency count, or delivery modes live
  const handleUpdateWilaya = async (
    code: string,
    updates: {
      status: WilayaStatus;
      agenciesCount?: number;
      homeDelivery?: boolean;
      stopDesk?: boolean;
    }
  ) => {
    if (!authToken) return;
    setSavingWilayaCode(code);
    setCoverageFeedback(null);
    try {
      const res = await fetch(`/api/admin/coverage/${code}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'فشل تحديث الولاية');
      }
      setCoverageList((prev) => {
        const next = prev.map((w) =>
          w.code === code
            ? {
                ...w,
                status: updates.status,
                agenciesCount: updates.agenciesCount ?? w.agenciesCount,
                homeDelivery: updates.homeDelivery ?? w.homeDelivery,
                stopDesk: updates.stopDesk ?? w.stopDesk,
              }
            : w
        );
        setWilayasLocal(mergeCoverageWithDefaults(next));
        return next;
      });
      setCoverageFeedback(`تم تحديث الولاية ${code} ونشر التغيير مباشرة على الخريطة!`);
      setTimeout(() => setCoverageFeedback(null), 3000);
    } catch (err) {
      console.error('Failed to update wilaya:', err);
      setCoverageFeedback(err instanceof Error ? err.message : 'تعذر تحديث الولاية.');
    } finally {
      setSavingWilayaCode(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div className="h-4 w-px bg-white/20" />
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-neutral-400">
              PORTAIL D'ADMINISTRATION DU SITE WEB
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/')}
              className="text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              ← Retour au site public
            </button>

            {currentUser && (
              <div className="flex items-center gap-2 pl-3 border-l border-white/10">
                <span className="text-xs text-neutral-300 font-mono">
                  {currentUser.email}
                </span>
                <button
                  onClick={handleSignOut}
                  className="p-1.5 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
                  title="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Auth Gate */}
        {!currentUser ? (
          <div className="max-w-md mx-auto my-12 bg-[#141414] border border-white/10 rounded-2xl p-8 sm:p-10 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-red-950/60 border border-red-800 text-[#FF0000] rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-7 h-7" />
              </div>

              <h2 className="text-xl font-bold text-white mb-2">
                دخول لوحة تحكم الإدارة
              </h2>
              <p className="text-xs text-neutral-400 leading-relaxed">
                سجّل الدخول بحساب المدير المعتمد عبر البريد الإلكتروني وكلمة المرور أو عبر Google.
              </p>
            </div>

            {authNotice && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-lg text-center">
                {authNotice}
              </div>
            )}

            {authSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg text-center">
                {authSuccess}
              </div>
            )}

            <form onSubmit={handleEmailSignIn} className="space-y-3.5 text-right" dir="rtl">
              <div>
                <label className="block text-xs text-neutral-300 mb-1.5 font-medium">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#0C0C0C] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF0000]"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-neutral-300 font-medium">
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    disabled={emailSubmitting}
                    className="text-[11px] text-[#FF0000] hover:underline cursor-pointer"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <input
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0C0C0C] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF0000]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={emailSubmitting || authLoading}
                className="w-full py-2.5 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
              >
                {emailSubmitting ? 'جاري التحقق...' : 'تسجيل الدخول'}
              </button>
            </form>

            <div className="relative my-5">
              <div className="border-t border-white/10" />
              <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-[#141414] px-3 text-[11px] text-neutral-500">
                أو
              </span>
            </div>

            <div className="space-y-3">
              <GoogleSignInButton
                onClick={handleSignIn}
                disabled={authLoading || emailSubmitting}
                label={authLoading ? 'Connexion en cours...' : 'Sign in with Google'}
                className="w-full py-3"
              />
            </div>
          </div>
        ) : accessDenied ? (
          <div className="max-w-md mx-auto my-12 bg-[#141414] border border-red-500/30 rounded-2xl p-8 sm:p-10 text-center shadow-2xl">
            <div className="w-14 h-14 bg-red-950/60 border border-red-800 text-[#FF0000] rounded-full flex items-center justify-center mx-auto mb-5">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              {currentUser.emailVerified ? 'غير مصرح بالدخول' : 'يرجى تأكيد بريدك الإلكتروني'}
            </h2>
            <p className="text-xs text-neutral-400 leading-relaxed mb-6">
              {currentUser.emailVerified
                ? 'هذا الحساب غير مصرح له بالوصول إلى لوحة تحكم DROVA Express.'
                : 'لأسباب أمنية يجب تأكيد البريد الإلكتروني قبل دخول لوحة التحكم.'}
            </p>
            {authSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg">
                {authSuccess}
              </div>
            )}
            {authNotice && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-lg">
                {authNotice}
              </div>
            )}
            <div className="space-y-2.5">
              {!currentUser.emailVerified && (
                <button
                  type="button"
                  onClick={handleSendVerification}
                  className="w-full py-2.5 bg-[#1E1E1E] hover:bg-[#2a2a2a] border border-white/15 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  إرسال رابط تأكيد البريد الإلكتروني
                </button>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 bg-[#FF0000] hover:bg-[#e00000] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                تسجيل الخروج وتغيير الحساب
              </button>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Workspace */
          <div className="space-y-8">
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              <div className="bg-[#141414] border border-white/5 p-4 rounded-xl">
                <div className="text-[11px] font-mono text-neutral-400 uppercase">Total Demandes</div>
                <div className="text-2xl font-black text-white mt-1 tabular-nums">{stats.TOTAL}</div>
              </div>
              <div className="bg-[#141414] border border-white/5 p-4 rounded-xl">
                <div className="text-[11px] font-mono text-blue-400 uppercase">Nouvelles (New)</div>
                <div className="text-2xl font-black text-blue-400 mt-1 tabular-nums">{stats.NEW}</div>
              </div>
              <div className="bg-[#141414] border border-white/5 p-4 rounded-xl">
                <div className="text-[11px] font-mono text-amber-400 uppercase">En Examen</div>
                <div className="text-2xl font-black text-amber-400 mt-1 tabular-nums">{stats.REVIEWING}</div>
              </div>
              <div className="bg-[#141414] border border-white/5 p-4 rounded-xl">
                <div className="text-[11px] font-mono text-purple-400 uppercase">Contactés</div>
                <div className="text-2xl font-black text-purple-400 mt-1 tabular-nums">{stats.CONTACTED}</div>
              </div>
              <div className="bg-[#141414] border border-white/5 p-4 rounded-xl">
                <div className="text-[11px] font-mono text-emerald-400 uppercase">Approuvés</div>
                <div className="text-2xl font-black text-emerald-400 mt-1 tabular-nums">{stats.APPROVED}</div>
              </div>
              <div className="bg-[#141414] border border-white/5 p-4 rounded-xl">
                <div className="text-[11px] font-mono text-neutral-500 uppercase">Rejetés</div>
                <div className="text-2xl font-black text-neutral-400 mt-1 tabular-nums">{stats.REJECTED}</div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
              <button
                onClick={() => setActiveTab('applications')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'applications'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Candidatures Marchands ({applications.length})
              </button>

              <button
                onClick={() => setActiveTab('contacts')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'contacts'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Messages de Contact ({contacts.length})
              </button>

              <button
                onClick={() => setActiveTab('agencies')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'agencies'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>المكاتب والخريطة ({adminAgencies.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('coverage')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'coverage'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                الولايات (58)
              </button>

              <button
                onClick={() => setActiveTab('tariffs')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'tariffs'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>إدارة أسعار التوصيل (Tarifs)</span>
              </button>

              <button
                onClick={() => setActiveTab('sheets')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'sheets'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Google Sheets</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Configuration du Site
              </button>

              <button
                onClick={() => setActiveTab('audit')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'audit'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>سجل العمليات ({auditLogs.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('admins')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'admins'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>إدارة المديرين</span>
              </button>

              <button
                onClick={fetchData}
                disabled={loadingData}
                className="ml-auto p-2 text-neutral-400 hover:text-white rounded-md transition-colors cursor-pointer"
                title="Actualiser"
              >
                <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* TAB 1: APPLICATIONS */}
            {activeTab === 'applications' && (
              <div className="space-y-4">
                {/* Search & Actions Strip */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Rechercher boutique, nom, tél..."
                        className="w-full bg-[#141414] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF0000]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1 bg-[#141414] border border-white/10 rounded-lg p-1 text-xs">
                      <Filter className="w-3.5 h-3.5 text-neutral-400 mx-1.5" />
                      {['ALL', 'NEW', 'REVIEWING', 'CONTACTED', 'APPROVED', 'REJECTED'].map((st) => (
                        <button
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                            statusFilter === st ? 'bg-white/15 text-white' : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleExportCSV}
                    className="w-full sm:w-auto px-4 py-2 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4 text-[#FF0000]" />
                    <span>Exporter CSV</span>
                  </button>
                </div>

                {/* Applications Table */}
                <div className="bg-[#141414] border border-white/10 rounded-xl overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#181818] border-b border-white/10 text-neutral-400 font-mono text-[11px] uppercase">
                        <tr>
                          <th className="py-3 px-4">Boutique / Entreprise</th>
                          <th className="py-3 px-4">Responsable</th>
                          <th className="py-3 px-4">Téléphone</th>
                          <th className="py-3 px-4">Wilaya</th>
                          <th className="py-3 px-4">Volume/Jour</th>
                          <th className="py-3 px-4">Statut</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {applications.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-12 text-center text-neutral-500">
                              Aucune candidature trouvée.
                            </td>
                          </tr>
                        ) : (
                          applications.map((app) => {
                            const badgeColor = {
                              NEW: 'bg-blue-950/60 text-blue-400 border-blue-800/40',
                              REVIEWING: 'bg-amber-950/60 text-amber-400 border-amber-800/40',
                              CONTACTED: 'bg-purple-950/60 text-purple-400 border-purple-800/40',
                              APPROVED: 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40',
                              REJECTED: 'bg-neutral-800 text-neutral-400 border-neutral-700',
                            }[app.status] || 'bg-neutral-800 text-neutral-400';

                            return (
                              <tr key={app.id} className="hover:bg-white/5 transition-colors">
                                <td className="py-3 px-4 font-bold text-white">
                                  {app.storeName}
                                  <div className="text-[10px] font-normal text-neutral-500">{app.businessType}</div>
                                </td>
                                <td className="py-3 px-4 text-neutral-300">{app.contactPerson}</td>
                                <td className="py-3 px-4 font-mono text-neutral-300">{app.phone}</td>
                                <td className="py-3 px-4 text-neutral-300">{app.wilaya}</td>
                                <td className="py-3 px-4 font-mono font-bold text-white tabular-nums">
                                  {app.estimatedDailyParcels}
                                </td>
                                <td className="py-3 px-4">
                                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${badgeColor}`}>
                                    {app.status}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-mono text-neutral-500 text-[11px]">
                                  {new Date(app.createdAt).toLocaleDateString()}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    onClick={() => setSelectedApp(app)}
                                    className="p-1.5 hover:bg-white/10 rounded text-neutral-300 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Voir</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Application Detail Modal */}
                {selectedApp && (
                  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-[#161616] border border-white/15 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
                      <div className="flex items-start justify-between border-b border-white/10 pb-4">
                        <div>
                          <div className="text-xs font-mono text-[#FF0000]">CANDIDATURE N° #{selectedApp.id}</div>
                          <h3 className="text-xl font-bold text-white mt-1">{selectedApp.storeName}</h3>
                          <div className="text-xs text-neutral-400">{selectedApp.contactPerson} · {selectedApp.wilaya}</div>
                        </div>
                        <button
                          onClick={() => setSelectedApp(null)}
                          className="p-2 text-neutral-400 hover:text-white cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="p-3 bg-[#111] rounded-lg border border-white/5">
                          <span className="text-neutral-500 block mb-1">Téléphone Principal</span>
                          <span className="text-white font-mono font-bold text-sm">{selectedApp.phone}</span>
                        </div>
                        <div className="p-3 bg-[#111] rounded-lg border border-white/5">
                          <span className="text-neutral-500 block mb-1">WhatsApp</span>
                          <span className="text-white font-mono">{selectedApp.whatsapp || 'Non renseigné'}</span>
                        </div>
                        <div className="p-3 bg-[#111] rounded-lg border border-white/5">
                          <span className="text-neutral-500 block mb-1">Commune</span>
                          <span className="text-white">{selectedApp.commune}</span>
                        </div>
                        <div className="p-3 bg-[#111] rounded-lg border border-white/5">
                          <span className="text-neutral-500 block mb-1">Colis / Jour Estimés</span>
                          <span className="text-[#FF0000] font-mono font-bold text-sm">{selectedApp.estimatedDailyParcels}</span>
                        </div>
                        <div className="p-3 bg-[#111] rounded-lg border border-white/5">
                          <span className="text-neutral-500 block mb-1">Type d'Activité</span>
                          <span className="text-white">{selectedApp.businessType}</span>
                        </div>
                        <div className="p-3 bg-[#111] rounded-lg border border-white/5">
                          <span className="text-neutral-500 block mb-1">Catégorie Produits</span>
                          <span className="text-white">{selectedApp.productCategory}</span>
                        </div>
                      </div>

                      {/* Web & Social Links */}
                      {(selectedApp.facebookUrl || selectedApp.instagramUrl || selectedApp.websiteUrl) && (
                        <div className="p-3.5 bg-[#111] rounded-lg border border-white/5 text-xs space-y-1.5">
                          <span className="text-neutral-500 block text-[10px] uppercase font-mono">Présence en ligne</span>
                          <div className="flex flex-wrap gap-3">
                            {selectedApp.facebookUrl && (
                              <a href={selectedApp.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                                Facebook <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {selectedApp.instagramUrl && (
                              <a href={selectedApp.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline flex items-center gap-1">
                                Instagram <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            {selectedApp.websiteUrl && (
                              <a href={selectedApp.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1">
                                Site Web <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {selectedApp.notes && (
                        <div className="p-3.5 bg-[#111] rounded-lg border border-white/5 text-xs">
                          <span className="text-neutral-500 block text-[10px] uppercase font-mono mb-1">Notes du Commerçant</span>
                          <p className="text-neutral-300 leading-relaxed">{selectedApp.notes}</p>
                        </div>
                      )}

                      {/* Internal Admin Notes Editor */}
                      <div className="border-t border-white/10 pt-4 space-y-2">
                        <label className="text-xs font-mono text-neutral-400 block uppercase">
                          Notes internes (Administration) :
                        </label>
                        <textarea
                          rows={3}
                          value={adminNotesDraft}
                          onChange={(e) => setAdminNotesDraft(e.target.value)}
                          placeholder="Ajouter une note de suivi interne..."
                          className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#FF0000]"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={savingAppNotes}
                            onClick={handleSaveAppNotes}
                            className="px-4 py-1.5 bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            {savingAppNotes ? 'Enregistrement...' : 'Enregistrer la note'}
                          </button>
                        </div>
                      </div>

                      {/* Status Change Strip */}
                      <div className="border-t border-white/10 pt-4 space-y-2">
                        <span className="text-xs font-mono text-neutral-400 block uppercase">Modifier le statut de la demande :</span>
                        <div className="flex flex-wrap gap-2">
                          {(['NEW', 'REVIEWING', 'CONTACTED', 'APPROVED', 'REJECTED'] as const).map((st) => (
                            <button
                              key={st}
                              onClick={() => handleUpdateStatus(selectedApp.id, st, adminNotesDraft)}
                              className={`px-3 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer ${
                                selectedApp.status === st
                                  ? 'bg-[#FF0000] text-white shadow'
                                  : 'bg-[#222] text-neutral-400 hover:text-white'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CONTACTS */}
            {activeTab === 'contacts' && (
              <div className="bg-[#141414] border border-white/10 rounded-xl overflow-hidden shadow-xl">
                <div className="p-4 bg-[#181818] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono text-neutral-400">
                    MESSAGES DE CONTACT ENREGISTRÉS ({contacts.length})
                  </span>
                  <div className="flex flex-wrap items-center gap-1 bg-[#0E0E0E] border border-white/10 rounded-lg p-1 text-[11px]">
                    {(['ALL', 'NEW', 'READ', 'RESPONDED', 'ARCHIVED'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setContactStatusFilter(st)}
                        className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                          contactStatusFilter === st ? 'bg-[#FF0000] text-white' : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="divide-y divide-white/5">
                  {contacts.filter((c) => contactStatusFilter === 'ALL' || c.status === contactStatusFilter).length === 0 ? (
                    <div className="p-8 text-center text-xs text-neutral-500">
                      Aucun message de contact.
                    </div>
                  ) : (
                    contacts
                      .filter((c) => contactStatusFilter === 'ALL' || c.status === contactStatusFilter)
                      .map((msg) => (
                        <div key={msg.id} className="p-5 space-y-2.5 hover:bg-white/5 transition-colors">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-white text-sm">{msg.subject}</span>
                            <div className="flex items-center gap-2.5">
                              <select
                                value={msg.status}
                                onChange={(e) =>
                                  handleUpdateContactStatus(
                                    msg.id,
                                    e.target.value as 'NEW' | 'READ' | 'RESPONDED' | 'ARCHIVED'
                                  )
                                }
                                className="bg-[#0A0A0A] border border-white/15 rounded px-2 py-1 text-[10px] font-mono font-bold text-white focus:outline-none focus:border-[#FF0000] cursor-pointer"
                              >
                                <option value="NEW">NEW</option>
                                <option value="READ">READ</option>
                                <option value="RESPONDED">RESPONDED</option>
                                <option value="ARCHIVED">ARCHIVED</option>
                              </select>
                              <span className="text-[11px] font-mono text-neutral-500">
                                {new Date(msg.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <div className="text-xs text-neutral-400 flex flex-wrap items-center gap-3">
                            <span className="text-white">{msg.name}</span>
                            <span>·</span>
                            <span className="font-mono" dir="ltr">{msg.phone}</span>
                            {msg.email && (
                              <>
                                <span>·</span>
                                <span dir="ltr">{msg.email}</span>
                              </>
                            )}
                          </div>
                          <p className="text-xs text-neutral-300 leading-relaxed pt-1 bg-[#0F0F0F] p-3 rounded-lg border border-white/5">
                            {msg.message}
                          </p>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {/* TAB: AGENCIES & MAP PINS MANAGER */}
            {activeTab === 'agencies' && (
              <AgenciesManagerPanel
                authToken={authToken}
                initialAgencies={adminAgencies}
                onSaved={(saved) => {
                  setAdminAgencies(saved);
                  setAgenciesLocal(saved);
                  refreshSiteContent();
                }}
              />
            )}

            {/* TAB 3: COVERAGE MANAGEMENT (58 WILAYAS) */}
            {activeTab === 'coverage' && (
              <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white">إدارة تغطية الولايات (58 Wilayas)</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      غيّر حالة كل ولاية (مغطاة / قريباً / غير متاحة حالياً)، عدد المكاتب، وخيارات التوصيل للمنزل أو المكتب — ينشر مباشرة على الخريطة.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="text-emerald-400">
                      مغطاة: {coverageList.filter((w) => w.status === 'ACTIVE').length}
                    </span>
                    <span className="text-amber-400">
                      قريباً: {coverageList.filter((w) => w.status === 'COMING_SOON').length}
                    </span>
                    <span className="text-neutral-400">
                      غير متاحة: {coverageList.filter((w) => w.status === 'INACTIVE').length}
                    </span>
                  </div>
                </div>

                {coverageFeedback && (
                  <div className="p-3 bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{coverageFeedback}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={coverageSearch}
                      onChange={(e) => setCoverageSearch(e.target.value)}
                      placeholder="ابحث باسم الولاية أو الرقم (مثال: 16 أو Alger أو أفلو)..."
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF0000]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 bg-[#0A0A0A] border border-white/10 rounded-lg p-1 text-xs">
                    {(['ALL', 'ACTIVE', 'COMING_SOON', 'INACTIVE'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCoverageStatusFilter(st)}
                        className={`px-3 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                          coverageStatusFilter === st ? 'bg-[#FF0000] text-white' : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        {st === 'ALL'
                          ? 'الكل'
                          : st === 'ACTIVE'
                          ? 'مغطاة'
                          : st === 'COMING_SOON'
                          ? 'قريباً'
                          : 'غير متاحة'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[650px] overflow-y-auto pr-1">
                  {coverageList
                    .filter((w) => {
                      const matchesStatus =
                        coverageStatusFilter === 'ALL' || w.status === coverageStatusFilter;
                      const q = coverageSearch.trim().toLowerCase();
                      const matchesText =
                        !q ||
                        String(w.code).includes(q) ||
                        String(w.nameAr || '').toLowerCase().includes(q) ||
                        String(w.nameFr || '').toLowerCase().includes(q);
                      return matchesStatus && matchesText;
                    })
                    .map((w) => {
                      const isSaving = savingWilayaCode === w.code;
                      return (
                        <div
                          key={w.code}
                          className="p-3.5 bg-[#181818] rounded-xl border border-white/10 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold text-white">
                                <span className="font-mono text-[#FF0000] mr-2">{w.code}</span>
                                <span>{w.nameFr}</span>
                              </div>
                              <div className="text-[11px] text-neutral-400">{w.nameAr}</div>
                            </div>

                            <select
                              value={w.status}
                              disabled={isSaving}
                              onChange={(e) =>
                                handleUpdateWilaya(w.code, {
                                  status: e.target.value as WilayaStatus,
                                  agenciesCount: w.agenciesCount ?? 0,
                                  homeDelivery: Boolean(w.homeDelivery),
                                  stopDesk: Boolean(w.stopDesk),
                                })
                              }
                              className={`text-[10px] font-bold px-2 py-1 rounded border cursor-pointer focus:outline-none ${
                                w.status === 'ACTIVE'
                                  ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                  : w.status === 'COMING_SOON'
                                  ? 'bg-amber-950/70 text-amber-400 border-amber-700/60'
                                  : 'bg-neutral-800 text-neutral-300 border-neutral-600/60'
                              }`}
                            >
                              <option value="ACTIVE" className="bg-[#111] text-white">مغطاة (ACTIVE)</option>
                              <option value="COMING_SOON" className="bg-[#111] text-white">قريباً (COMING_SOON)</option>
                              <option value="INACTIVE" className="bg-[#111] text-white">غير متاحة (INACTIVE)</option>
                            </select>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-[11px]">
                            <label className="flex items-center gap-1.5 text-neutral-300">
                              <span>مكاتب:</span>
                              <input
                                type="number"
                                min={0}
                                max={500}
                                value={w.agenciesCount ?? 0}
                                disabled={isSaving}
                                onChange={(e) => {
                                  const count = Math.max(0, Number(e.target.value) || 0);
                                  setCoverageList((prev) =>
                                    prev.map((row) =>
                                      row.code === w.code ? { ...row, agenciesCount: count } : row
                                    )
                                  );
                                }}
                                onBlur={(e) =>
                                  handleUpdateWilaya(w.code, {
                                    status: (w.status as WilayaStatus) || 'COMING_SOON',
                                    agenciesCount: Math.max(0, Number(e.target.value) || 0),
                                    homeDelivery: Boolean(w.homeDelivery),
                                    stopDesk: Boolean(w.stopDesk),
                                  })
                                }
                                className="w-14 bg-[#0A0A0A] border border-white/15 rounded px-1.5 py-0.5 font-mono text-white text-center"
                              />
                            </label>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() =>
                                  handleUpdateWilaya(w.code, {
                                    status: (w.status as WilayaStatus) || 'COMING_SOON',
                                    agenciesCount: w.agenciesCount ?? 0,
                                    homeDelivery: !w.homeDelivery,
                                    stopDesk: Boolean(w.stopDesk),
                                  })
                                }
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer border ${
                                  w.homeDelivery
                                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/40'
                                    : 'bg-neutral-900 text-neutral-500 border-white/10'
                                }`}
                              >
                                منزل
                              </button>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() =>
                                  handleUpdateWilaya(w.code, {
                                    status: (w.status as WilayaStatus) || 'COMING_SOON',
                                    agenciesCount: w.agenciesCount ?? 0,
                                    homeDelivery: Boolean(w.homeDelivery),
                                    stopDesk: !w.stopDesk,
                                  })
                                }
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer border ${
                                  w.stopDesk
                                    ? 'bg-blue-950/60 text-blue-400 border-blue-700/40'
                                    : 'bg-neutral-900 text-neutral-500 border-white/10'
                                }`}
                              >
                                مكتب
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* TAB 4: WEBSITE SETTINGS (ALL EDITABLE VARIABLES) */}
            {activeTab === 'settings' && (
              <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Settings className="w-5 h-5 text-[#FF0000]" />
                      <span>إعدادات الموقع الكاملة (نشر مباشر)</span>
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      عدّل أي رقم أو هاتف أو بريد أو مقر أو عنوان رئيسي أو رابط تواصل اجتماعي — عند الضغط على حفظ، ينشر التعديل فوراً على جميع صفحات الموقع.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={handleSaveAllSettings}
                    className="px-6 py-2.5 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingSettings ? 'جاري النشر...' : 'حفظ ونشر الكل مباشرة'}</span>
                  </button>
                </div>

                {settingsSuccess && (
                  <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{settingsSuccess}</span>
                  </div>
                )}

                {settingsError && (
                  <div className="p-3 bg-red-950/60 border border-red-800 text-red-200 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{settingsError}</span>
                  </div>
                )}

                {(
                  [
                    {
                      title: 'الإحصائيات والأرقام الرئيسية (الصفحة الرئيسية)',
                      fields: [
                        { key: 'NUMBER_OF_WILAYAS', label: 'عدد الولايات المغطاة', dir: 'ltr' },
                        { key: 'NUMBER_OF_AGENCIES', label: 'عدد المكاتب المفتوحة', dir: 'ltr' },
                        { key: 'NUMBER_OF_SHIPMENTS', label: 'عدد الشحنات المعالجة', dir: 'ltr' },
                        { key: 'NUMBER_OF_PARTNERS', label: 'عدد الشركاء والمتاجر', dir: 'ltr' },
                      ],
                    },
                    {
                      title: 'بيانات الاتصال والمقر الرسمي',
                      fields: [
                        { key: 'SUPPORT_PHONE', label: 'أرقام الهاتف الرسمية', dir: 'ltr' },
                        { key: 'WHATSAPP_SUPPORT', label: 'رقم واتساب الدعم والشكاوى', dir: 'ltr' },
                        { key: 'SUPPORT_EMAIL', label: 'البريد الإلكتروني الرسمي', dir: 'ltr' },
                        { key: 'RECLAMATION_EMAIL', label: 'بريد الشكاوى (Réclamations)', dir: 'ltr' },
                        { key: 'HEADQUARTERS', label: 'عنوان المقر الرئيسي', dir: 'ltr' },
                        { key: 'WORKING_HOURS', label: 'أوقات العمل', dir: 'auto' },
                      ],
                    },
                    {
                      title: 'أرقام مصلحة الشكاوى حسب الجهة (Service Réclamation)',
                      fields: [
                        { key: 'RECLAMATION_PHONE_EAST', label: 'الشكاوى — الشرق (Est)', dir: 'ltr' },
                        { key: 'RECLAMATION_PHONE_CENTER_SOUTH', label: 'الشكاوى — الوسط والجنوب (Centre & Sud)', dir: 'ltr' },
                        { key: 'RECLAMATION_PHONE_WEST', label: 'الشكاوى — الغرب (Ouest)', dir: 'ltr' },
                      ],
                    },
                    {
                      title: 'بطاقة المحور الرئيسي والولايات (أعلى الصفحة الرئيسية)',
                      fields: [
                        { key: 'HERO_HUB_AR', label: 'عنوان المحور الرئيسي (عربي)', dir: 'rtl' },
                        { key: 'HERO_HUB_FR', label: 'Titre Axe Central (Français)', dir: 'ltr' },
                        { key: 'HERO_ORIGIN_AR', label: 'نقطة الانطلاق (عربي)', dir: 'rtl' },
                        { key: 'HERO_ORIGIN_FR', label: 'Origine (Français)', dir: 'ltr' },
                        { key: 'HERO_ROUTES_AR', label: 'الولايات الرئيسية (عربي)', dir: 'rtl' },
                        { key: 'HERO_ROUTES_FR', label: 'Routes principales (Français)', dir: 'ltr' },
                        { key: 'HERO_BADGE_AR', label: 'شارة النقل (عربي)', dir: 'rtl' },
                        { key: 'HERO_BADGE_FR', label: 'Badge transit (Français)', dir: 'ltr' },
                        { key: 'HERO_SLA', label: 'مدة التوصيل (SLA)', dir: 'ltr' },
                      ],
                    },
                    {
                      title: 'روابط التواصل الاجتماعي ورابط التتبع Ecotrack',
                      fields: [
                        { key: 'SOCIAL_FACEBOOK', label: 'رابط Facebook', dir: 'ltr' },
                        { key: 'SOCIAL_INSTAGRAM', label: 'رابط Instagram', dir: 'ltr' },
                        { key: 'SOCIAL_LINKEDIN', label: 'رابط LinkedIn', dir: 'ltr' },
                        { key: 'SOCIAL_TIKTOK', label: 'رابط TikTok', dir: 'ltr' },
                        { key: 'ECOTRACK_BASE_URL', label: 'رابط تتبع الطرود (Ecotrack Base URL)', dir: 'ltr' },
                      ],
                    },
                    {
                      title: 'تحسين محركات البحث (SEO) والبانر الترويجي والتذييل',
                      fields: [
                        { key: 'SEO_TITLE', label: 'عنوان الموقع لمحركات البحث (SEO Title)', dir: 'auto' },
                        { key: 'SEO_DESCRIPTION', label: 'وصف الموقع (Meta Description)', dir: 'auto' },
                        { key: 'FOOTER_DESC_AR', label: 'وصف الشركة في التذييل (عربي)', dir: 'rtl' },
                        { key: 'FOOTER_DESC_FR', label: 'Description pied de page (Français)', dir: 'ltr' },
                        { key: 'PROMO_BANNER_ENABLED', label: 'تفعيل الشريط الترويجي (true / false)', dir: 'ltr' },
                        { key: 'PROMO_BANNER_TEXT_AR', label: 'نص الشريط الترويجي (عربي)', dir: 'rtl' },
                        { key: 'PROMO_BANNER_TEXT_FR', label: 'Texte bannière promo (Français)', dir: 'ltr' },
                      ],
                    },
                  ] as const
                ).map((group) => (
                  <div key={group.title} className="bg-[#181818] border border-white/5 rounded-xl p-5 space-y-4">
                    <h4 className="text-sm font-bold text-white border-b border-white/10 pb-2">
                      {group.title}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {group.fields.map((field) => (
                        <div key={field.key}>
                          <label className="block text-xs text-neutral-300 mb-1">
                            {field.label}{' '}
                            <span className="font-mono text-[10px] text-neutral-500">[{field.key}]</span>
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              dir={field.dir}
                              value={siteSettings[field.key] ?? ''}
                              onChange={(e) =>
                                setSiteSettings({ ...siteSettings, [field.key]: e.target.value })
                              }
                              className="flex-1 min-w-0 bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FF0000]"
                            />
                            <button
                              type="button"
                              disabled={savingSettings}
                              onClick={() => handleSaveSetting(field.key, siteSettings[field.key] ?? '')}
                              className="px-3.5 py-2 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0"
                            >
                              حفظ
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: TARIFFS & DELIVERY PRICING MANAGEMENT */}
            {activeTab === 'tariffs' && (
              <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-[#FF0000]" />
                      <span>إدارة أسعار وتكاليف التوصيل (Tarifs de Livraison)</span>
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      يتم حفظ الأسعار مباشرة في قاعدة البيانات وتطبيقها فوراً على حاسبة الأسعار لجميع زوار الموقع.
                    </p>
                  </div>

                  <button
                    onClick={handleSaveTariffs}
                    disabled={savingTariffs}
                    className="px-6 py-2.5 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white font-bold text-xs uppercase rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2 self-start sm:self-auto"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{savingTariffs ? 'جاري النشر...' : 'حفظ ونشر الأسعار مباشرة'}</span>
                  </button>
                </div>

                {tariffSavedSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>تم حفظ ونشر أسعار التوصيل بنجاح لجميع الزوار. حاسبة الموقع تطبقها الآن فوراً.</span>
                  </div>
                )}

                {tariffError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{tariffError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Intra-Wilaya Rate */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      التوصيل الداخلي (Intra-Wilaya)
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      سعر التوصيل داخل نفس الولاية (مثال: الجزائر إلى الجزائر)
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.intraWilaya}
                        onChange={(e) => setTariffs({ ...tariffs, intraWilaya: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Capital to North */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      الجزائر العاصمة ← ولايات الوسط القريبة
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      البليدة (09)، بومرداس (35)، تيبازة (42)
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.capitalToNorth}
                        onChange={(e) => setTariffs({ ...tariffs, capitalToNorth: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Standard National Rate */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      الجزائر العاصمة ← ولايات الشرق والغرب
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      وهران، سطيف، قسنطينة، عنابة، تلمسان، باتنة، إلخ.
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.capitalToEastWest}
                        onChange={(e) => setTariffs({ ...tariffs, capitalToEastWest: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Inter-Wilayas Rate */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      بين الولايات مباشرة (Inter-Wilayas)
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      شحن بين ولايتين بدون المرور بمركز العاصمة (مثال: وهران ← قسنطينة)
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.interWilayas}
                        onChange={(e) => setTariffs({ ...tariffs, interWilayas: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Sud Near Rate */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      ولايات الجنوب الأقرب (Sud Proche)
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      بسكرة، الوادي، ورقلة، غرداية، الأغواط، بشار، توقرت
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.sudNear}
                        onChange={(e) => setTariffs({ ...tariffs, sudNear: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Grand Sud Rate */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      الجنوب الكبير (Grand Sud)
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      تمنراست، تندوف، إليزي، جانت، عين قزام، برج باجي مختار
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.grandSud}
                        onChange={(e) => setTariffs({ ...tariffs, grandSud: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Stop-Desk Discount */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      تخفيض الاستلام من المكتب (Stop-Desk)
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      المبلغ الذي يتم خصمه عند اختيار الزبون الاستلام من وكالة DROVA
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.stopDeskDiscount}
                        onChange={(e) => setTariffs({ ...tariffs, stopDeskDiscount: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* Weight Surcharge per extra KG */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      الزيادة لكل كغ إضافي فوق 5 كغ
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      تكلفة كل كيلوغرام زائد فوق الوزن الأساسي المتضمن
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.extraKgPrice}
                        onChange={(e) => setTariffs({ ...tariffs, extraKgPrice: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD/KG</span>
                    </div>
                  </div>

                  {/* COD Free Threshold */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      سقف التحصيل المجاني (COD)
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      المبلغ الأقصى لتحصيل COD مجاناً بدون عمولة إضافية
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tariffs.codFreeThreshold}
                        onChange={(e) => setTariffs({ ...tariffs, codFreeThreshold: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">DZD</span>
                    </div>
                  </div>

                  {/* COD Percentage Fee */}
                  <div className="bg-[#1A1A1A] p-4 rounded-xl border border-white/5 space-y-2">
                    <label className="block text-xs font-semibold text-neutral-300">
                      نسبة عمولة COD فوق السقف
                    </label>
                    <p className="text-[11px] text-neutral-400">
                      النسبة العشرية (مثال: 0.01 تعني 1%)
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.001"
                        min="0"
                        max="1"
                        value={tariffs.codPercentageFee}
                        onChange={(e) => setTariffs({ ...tariffs, codPercentageFee: Number(e.target.value) })}
                        className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <span className="text-xs font-mono text-neutral-400">{(tariffs.codPercentageFee * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <button
                    onClick={handleSaveTariffs}
                    disabled={savingTariffs}
                    className="px-6 py-3 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white font-bold text-xs uppercase rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{savingTariffs ? 'جاري النشر...' : 'حفظ ونشر الأسعار على الموقع فوراً'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB: GOOGLE SHEETS SYNC */}
            {activeTab === 'sheets' && (
              <GoogleSheetsPanel
                authToken={authToken}
                sheetsAccessToken={sheetsAccessToken}
                userEmail={currentUser?.email}
                totalApplicationsCount={stats.TOTAL}
                contactsCount={contacts.length}
                siteSettings={siteSettings}
                onConnectSheets={handleConnectSheets}
                onAuthExpired={handleSheetsAuthExpired}
                onSaveSetting={handleSaveSetting}
              />
            )}

            {/* TAB: AUDIT LOGS */}
            {activeTab === 'audit' && (
              <div className="bg-[#141414] border border-white/10 rounded-xl overflow-hidden shadow-xl">
                <div className="p-4 bg-[#181818] border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-300">
                    <History className="w-4 h-4 text-[#FF0000]" />
                    <span>JOURNAL D&apos;AUDIT ADMINISTRATEUR ({auditLogs.length})</span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#161616] border-b border-white/10 text-neutral-400 font-mono text-[11px] uppercase">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Administrateur</th>
                        <th className="py-3 px-4">Action</th>
                        <th className="py-3 px-4">Cible</th>
                        <th className="py-3 px-4">Détails</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {auditLogs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-neutral-500">
                            Aucune opération enregistrée pour le moment.
                          </td>
                        </tr>
                      ) : (
                        auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-white/5">
                            <td className="py-3 px-4 font-mono text-[11px] text-neutral-400 whitespace-nowrap">
                              {new Date(log.createdAt).toLocaleString()}
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-300">{log.adminEmail}</td>
                            <td className="py-3 px-4 font-mono text-[11px] font-bold text-[#FF0000]">
                              {log.action}
                            </td>
                            <td className="py-3 px-4 text-neutral-300 font-mono text-[11px]">
                              {log.targetType}
                              {log.targetId ? ` #${log.targetId}` : ''}
                            </td>
                            <td className="py-3 px-4 text-neutral-300">{log.summary}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: ADMINS MANAGEMENT */}
            {activeTab === 'admins' && (
              <AdminsManagerPanel
                authToken={authToken}
                onChanged={fetchData}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
