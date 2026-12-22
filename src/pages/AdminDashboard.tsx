import React, { useState, useEffect } from 'react';
import { BrandLogo } from '../components/common/BrandLogo.tsx';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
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

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Tab navigation: 'applications' | 'contacts' | 'tariffs' | 'settings' | 'coverage'
  const [activeTab, setActiveTab] = useState<'applications' | 'contacts' | 'tariffs' | 'settings' | 'coverage'>('applications');

  // Tariffs state
  const [tariffs, setTariffs] = useState<TariffZoneConfig>(() => {
    try {
      const saved = localStorage.getItem('drova_custom_tariffs');
      return saved ? JSON.parse(saved) : DEFAULT_TARIFFS;
    } catch (e) {
      return DEFAULT_TARIFFS;
    }
  });
  const [tariffSavedSuccess, setTariffSavedSuccess] = useState(false);

  const handleSaveTariffs = () => {
    localStorage.setItem('drova_custom_tariffs', JSON.stringify(tariffs));
    setTariffSavedSuccess(true);
    setTimeout(() => setTariffSavedSuccess(false), 3000);
  };

  // Applications state
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [stats, setStats] = useState({ TOTAL: 0, NEW: 0, REVIEWING: 0, CONTACTED: 0, APPROVED: 0, REJECTED: 0 });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Contact messages state
  const [contacts, setContacts] = useState<ContactMessage[]>([]);

  // Settings state
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({
    NUMBER_OF_WILAYAS: '35+',
    NUMBER_OF_AGENCIES: '15',
    NUMBER_OF_SHIPMENTS: '5000+',
    NUMBER_OF_PARTNERS: '600+',
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Coverage state
  const [coverageList, setCoverageList] = useState<any[]>([]);

  // Monitor Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const token = await user.getIdToken();
          setAuthToken(token);
        } catch (err) {
          console.error('Failed to get user ID token:', err);
        }
      } else {
        setAuthToken(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      setAuthLoading(true);
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      console.error('Login error:', err);
      alert('Échec de la connexion Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setApplications([]);
    setSelectedApp(null);
  };

  // Fetch applications & stats when authenticated
  const fetchData = async () => {
    if (!authToken) return;
    setLoadingData(true);
    try {
      // 1. Applications stats
      const statsRes = await fetch('/api/admin/applications/stats', {
        headers: { Authorization: `Bearer ${authToken}` },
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

      // 4. Settings
      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSiteSettings((prev) => ({ ...prev, ...settingsData }));
      }

      // 5. Coverage
      const covRes = await fetch('/api/coverage');
      if (covRes.ok) {
        const covData = await covRes.json();
        setCoverageList(covData);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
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
    } catch (err) {
      console.error('Failed to update status:', err);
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

  // Save Settings
  const handleSaveSetting = async (key: string, value: string) => {
    if (!authToken) return;
    setSavingSettings(true);
    setSettingsSuccess(false);
    try {
      await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ key, value }),
      });
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save setting:', err);
    } finally {
      setSavingSettings(false);
    }
  };

  // Toggle Wilaya Status
  const handleToggleWilaya = async (code: string, currentStatus: string) => {
    if (!authToken) return;
    const nextStatus = currentStatus === 'ACTIVE' ? 'COMING_SOON' : 'ACTIVE';
    try {
      await fetch(`/api/admin/coverage/${code}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      setCoverageList((prev) =>
        prev.map((w) => (w.code === code ? { ...w, status: nextStatus } : w))
      );
    } catch (err) {
      console.error('Failed to update wilaya status:', err);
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
          <div className="max-w-md mx-auto my-12 bg-[#141414] border border-white/10 rounded-2xl p-8 sm:p-10 text-center shadow-2xl">
            <div className="w-14 h-14 bg-red-950/60 border border-red-800 text-[#FF0000] rounded-full flex items-center justify-center mx-auto mb-5">
              <ShieldCheck className="w-7 h-7" />
            </div>

            <h2 className="text-xl font-bold text-white mb-2">
              Accès Réservé aux Administrateurs
            </h2>
            <p className="text-xs text-neutral-400 leading-relaxed mb-8">
              Ce panneau gère exclusivement les candidatures marchands et les messages du site public DROVA Express. Il est totalement indépendant du CRM interne.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleSignIn}
                disabled={authLoading}
                className="w-full py-3.5 bg-[#FF0000] hover:bg-[#e00000] active:scale-[0.98] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                {authLoading ? (
                  <span>Connexion en cours...</span>
                ) : (
                  <span>Connexion Sécurisée (Google Auth)</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthToken('dev-admin-preview-token');
                  setCurrentUser({
                    email: 'admin@drovaexpress.com',
                    displayName: 'DROVA Operations Admin',
                  } as any);
                }}
                className="w-full py-2.5 bg-neutral-800 hover:bg-neutral-700 active:scale-[0.98] text-neutral-300 font-mono text-[11px] uppercase tracking-wider rounded-md border border-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Accès Aperçu Test (Démo Interne)</span>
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
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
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
                onClick={() => setActiveTab('coverage')}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  activeTab === 'coverage'
                    ? 'bg-[#FF0000] text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Gestion Couverture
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

                    <div className="flex items-center gap-1 bg-[#141414] border border-white/10 rounded-lg p-1 text-xs">
                      <Filter className="w-3.5 h-3.5 text-neutral-400 mx-1.5" />
                      {['ALL', 'NEW', 'REVIEWING', 'CONTACTED', 'APPROVED'].map((st) => (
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

                      {/* Status Change Strip */}
                      <div className="border-t border-white/10 pt-4 space-y-2">
                        <span className="text-xs font-mono text-neutral-400 block uppercase">Modifier le statut de la demande :</span>
                        <div className="flex flex-wrap gap-2">
                          {(['NEW', 'REVIEWING', 'CONTACTED', 'APPROVED', 'REJECTED'] as const).map((st) => (
                            <button
                              key={st}
                              onClick={() => handleUpdateStatus(selectedApp.id, st)}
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
                <div className="p-4 bg-[#181818] border-b border-white/10 text-xs font-mono text-neutral-400">
                  MESSAGES DE CONTACT ENREGISTRÉS ({contacts.length})
                </div>
                <div className="divide-y divide-white/5">
                  {contacts.length === 0 ? (
                    <div className="p-8 text-center text-xs text-neutral-500">
                      Aucun message de contact.
                    </div>
                  ) : (
                    contacts.map((msg) => (
                      <div key={msg.id} className="p-5 space-y-2 hover:bg-white/5 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-sm">{msg.subject}</span>
                          <span className="text-[11px] font-mono text-neutral-500">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 flex items-center gap-3">
                          <span className="text-white">{msg.name}</span>
                          <span>·</span>
                          <span className="font-mono">{msg.phone}</span>
                          {msg.email && (
                            <>
                              <span>·</span>
                              <span>{msg.email}</span>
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

            {/* TAB 3: COVERAGE MANAGEMENT */}
            {activeTab === 'coverage' && (
              <div className="bg-[#141414] border border-white/10 rounded-xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Gestion de la Couverture Wilayas</h3>
                    <p className="text-xs text-neutral-400">
                      Activez ou désactivez les wilayas en un clic selon l'ouverture opérationnelle des agences.
                    </p>
                  </div>
                  <div className="text-xs font-mono text-neutral-400">
                    58 WILAYAS
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto pr-2">
                  {coverageList.map((w) => (
                    <div
                      key={w.code}
                      className="p-3 bg-[#181818] rounded-lg border border-white/5 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">
                          <span className="font-mono text-[#FF0000] mr-2">{w.code}</span>
                          <span>{w.nameFr}</span>
                        </div>
                        <div className="text-[10px] text-neutral-500">{w.nameAr}</div>
                      </div>

                      <button
                        onClick={() => handleToggleWilaya(w.code, w.status)}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                          w.status === 'ACTIVE'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60'
                            : 'bg-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {w.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: WEBSITE SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-[#141414] border border-white/10 rounded-xl p-6 sm:p-8 shadow-xl max-w-2xl space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white">Configuration des Statistiques Publiques</h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Ces valeurs alimentent la section "Indicateurs clés" de la page d'accueil sans afficher de fausses statistiques.
                  </p>
                </div>

                {settingsSuccess && (
                  <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs rounded-lg">
                    Paramètres enregistrés avec succès dans la base de données !
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      [NUMBER_OF_WILAYAS]
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={siteSettings.NUMBER_OF_WILAYAS || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, NUMBER_OF_WILAYAS: e.target.value })}
                        className="flex-1 bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <button
                        onClick={() => handleSaveSetting('NUMBER_OF_WILAYAS', siteSettings.NUMBER_OF_WILAYAS)}
                        className="px-4 py-2 bg-[#FF0000] text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Sauvegarder
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      [NUMBER_OF_AGENCIES]
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={siteSettings.NUMBER_OF_AGENCIES || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, NUMBER_OF_AGENCIES: e.target.value })}
                        className="flex-1 bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <button
                        onClick={() => handleSaveSetting('NUMBER_OF_AGENCIES', siteSettings.NUMBER_OF_AGENCIES)}
                        className="px-4 py-2 bg-[#FF0000] text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Sauvegarder
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      [NUMBER_OF_SHIPMENTS]
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={siteSettings.NUMBER_OF_SHIPMENTS || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, NUMBER_OF_SHIPMENTS: e.target.value })}
                        className="flex-1 bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <button
                        onClick={() => handleSaveSetting('NUMBER_OF_SHIPMENTS', siteSettings.NUMBER_OF_SHIPMENTS)}
                        className="px-4 py-2 bg-[#FF0000] text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Sauvegarder
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-neutral-400 mb-1">
                      [NUMBER_OF_PARTNERS]
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={siteSettings.NUMBER_OF_PARTNERS || ''}
                        onChange={(e) => setSiteSettings({ ...siteSettings, NUMBER_OF_PARTNERS: e.target.value })}
                        className="flex-1 bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#FF0000]"
                      />
                      <button
                        onClick={() => handleSaveSetting('NUMBER_OF_PARTNERS', siteSettings.NUMBER_OF_PARTNERS)}
                        className="px-4 py-2 bg-[#FF0000] text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Sauvegarder
                      </button>
                    </div>
                  </div>
                </div>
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
                      يمكنك تعديل أسعار الشحن الأساسية وحاسبة التكلفة الفورية التي تظهر للزوار والتجار على الموقع.
                    </p>
                  </div>

                  <button
                    onClick={handleSaveTariffs}
                    className="px-6 py-2.5 bg-[#FF0000] hover:bg-[#e00000] text-white font-bold text-xs uppercase rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2 self-start sm:self-auto"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>حفظ كافة الأسعار (Enregistrer)</span>
                  </button>
                </div>

                {tariffSavedSuccess && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>تم حفظ وتحديث أسعار التوصيل بنجاح. حاسبة الموقع الآن تطبق هذه الأسعار فوراً.</span>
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
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <button
                    onClick={handleSaveTariffs}
                    className="px-6 py-3 bg-[#FF0000] hover:bg-[#e00000] text-white font-bold text-xs uppercase rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>حفظ وتطبيق الأسعار على الموقع فوراً</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
