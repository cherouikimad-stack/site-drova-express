import React, { useState, useEffect } from 'react';
import { AgencyMarker, AgencyStatus, sanitizeHttpUrl } from '../../config/agencies.ts';
import { ALGERIA_WILAYAS } from '../../config/coverage.ts';
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  Phone,
} from 'lucide-react';

interface AgenciesManagerPanelProps {
  authToken: string | null;
  initialAgencies: AgencyMarker[];
  onSaved: (agencies: AgencyMarker[]) => void;
}

const STATUS_OPTIONS: Array<{ value: AgencyStatus; label: string; badgeClass: string }> = [
  {
    value: 'OPEN',
    label: 'مفتوح (Ouvert)',
    badgeClass: 'bg-emerald-950/70 text-emerald-400 border-emerald-700/50',
  },
  {
    value: 'COMING_SOON',
    label: 'قريباً (Bientôt)',
    badgeClass: 'bg-amber-950/70 text-amber-400 border-amber-700/50',
  },
  {
    value: 'CLOSED',
    label: 'غير متاح حالياً (Indisponible)',
    badgeClass: 'bg-neutral-800 text-neutral-400 border-neutral-600/50',
  },
];

function createEmptyAgency(): AgencyMarker {
  const defaultWilaya = ALGERIA_WILAYAS.find((w) => w.code === '16') || ALGERIA_WILAYAS[0];
  return {
    id: `office-${Date.now()}`,
    nameAr: '',
    nameFr: '',
    wilayaCode: defaultWilaya.code,
    wilayaAr: defaultWilaya.nameAr,
    wilayaFr: defaultWilaya.nameFr,
    lat: defaultWilaya.lat,
    lng: defaultWilaya.lng,
    status: 'OPEN',
    mapsUrl: '',
    phone: '',
    address: '',
  };
}

export const AgenciesManagerPanel: React.FC<AgenciesManagerPanelProps> = ({
  authToken,
  initialAgencies,
  onSaved,
}) => {
  const [agencies, setAgencies] = useState<AgencyMarker[]>(initialAgencies);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AgencyStatus>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AgencyMarker | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setAgencies(initialAgencies);
    }
  }, [initialAgencies, hasUnsavedChanges]);

  const persistList = async (nextList: AgencyMarker[], successMessage: string) => {
    if (!authToken) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/agencies', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ agencies: nextList }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'فشل حفظ المكاتب');
      }

      const savedList: AgencyMarker[] = Array.isArray(data?.agencies) ? data.agencies : nextList;
      setAgencies(savedList);
      setHasUnsavedChanges(false);
      onSaved(savedList);
      setFeedback({ type: 'success', text: successMessage });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ التغييرات. يرجى المحاولة مرة أخرى.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStartAdd = () => {
    setFeedback(null);
    setEditingId(null);
    setIsAddingNew(true);
    setDraft(createEmptyAgency());
  };

  const handleStartEdit = (agency: AgencyMarker) => {
    setFeedback(null);
    setIsAddingNew(false);
    setEditingId(agency.id);
    setDraft({
      ...agency,
      mapsUrl: agency.mapsUrl || '',
      phone: agency.phone || '',
      address: agency.address || '',
    });
  };

  const handleCancelDraft = () => {
    setDraft(null);
    setEditingId(null);
    setIsAddingNew(false);
  };

  const handleWilayaChange = (code: string) => {
    if (!draft) return;
    const found = ALGERIA_WILAYAS.find((w) => w.code === code);
    if (!found) return;
    setDraft({
      ...draft,
      wilayaCode: found.code,
      wilayaAr: found.nameAr,
      wilayaFr: found.nameFr,
      ...(isAddingNew ? { lat: found.lat, lng: found.lng } : {}),
    });
  };

  const handleApplyDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    const nameAr = draft.nameAr.trim();
    const nameFr = draft.nameFr.trim();
    if (!nameAr && !nameFr) {
      setFeedback({ type: 'error', text: 'يرجى إدخال اسم المكتب بالعربية أو الفرنسية.' });
      return;
    }

    const lat = Number(draft.lat);
    const lng = Number(draft.lng);
    if (!Number.isFinite(lat) || lat < 18 || lat > 38 || !Number.isFinite(lng) || lng < -9 || lng > 13) {
      setFeedback({ type: 'error', text: 'إحداثيات الخريطة غير صالحة (خط العرض 18–38، خط الطول -9–13).' });
      return;
    }

    const rawUrl = (draft.mapsUrl || '').trim();
    const safeUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : undefined;
    if (rawUrl && !safeUrl) {
      setFeedback({ type: 'error', text: 'رابط Google Maps يجب أن يبدأ بـ https:// أو http://' });
      return;
    }

    const cleaned: AgencyMarker = {
      id: draft.id.trim() || `office-${Date.now()}`,
      nameAr: nameAr || nameFr,
      nameFr: nameFr || nameAr,
      wilayaCode: draft.wilayaCode,
      wilayaAr: draft.wilayaAr,
      wilayaFr: draft.wilayaFr,
      lat,
      lng,
      status: draft.status,
      ...(safeUrl ? { mapsUrl: safeUrl } : {}),
      ...(draft.phone?.trim() ? { phone: draft.phone.trim() } : {}),
      ...(draft.address?.trim() ? { address: draft.address.trim() } : {}),
    };

    const nextList = isAddingNew
      ? [cleaned, ...agencies]
      : agencies.map((a) => (a.id === editingId ? cleaned : a));

    setDraft(null);
    setEditingId(null);
    setIsAddingNew(false);
    setHasUnsavedChanges(true);

    await persistList(
      nextList,
      isAddingNew
        ? 'تمت إضافة المكتب ونشره مباشرة على الموقع والخريطة!'
        : 'تم تعديل المكتب ونشر التحديث مباشرة على الموقع والخريطة!'
    );
  };

  const handleQuickStatus = async (id: string, nextStatus: AgencyStatus) => {
    const nextList = agencies.map((a) => (a.id === id ? { ...a, status: nextStatus } : a));
    setAgencies(nextList);
    setHasUnsavedChanges(true);
    await persistList(nextList, 'تم تحديث حالة المكتب ونشرها مباشرة!');
  };

  const handleDelete = async (id: string) => {
    const nextList = agencies.filter((a) => a.id !== id);
    setConfirmDeleteId(null);
    setAgencies(nextList);
    setHasUnsavedChanges(true);
    await persistList(nextList, 'تم حذف المكتب وتحديث الخريطة مباشرة!');
  };

  const filtered = agencies.filter((a) => {
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.nameAr.toLowerCase().includes(q) ||
      a.nameFr.toLowerCase().includes(q) ||
      a.wilayaAr.toLowerCase().includes(q) ||
      a.wilayaFr.toLowerCase().includes(q) ||
      a.wilayaCode.includes(q);
    return matchesStatus && matchesSearch;
  });

  const openCount = agencies.filter((a) => a.status === 'OPEN').length;
  const soonCount = agencies.filter((a) => a.status === 'COMING_SOON').length;
  const closedCount = agencies.filter((a) => a.status === 'CLOSED').length;

  return (
    <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#FF0000]" />
            <span>إدارة المكاتب ومواقع الخريطة (Agences & Carte GPS)</span>
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            أضف أو عدّل أو احذف أي مكتب، حدد حالته (مفتوح / قريباً / غير متاح حالياً)، وغيّر رابط Google Maps والإحداثيات — أي حفظ ينشر فوراً على الموقع العام.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-2.5 text-[11px] font-mono">
            <span className="text-emerald-400">مفتوح: {openCount}</span>
            <span className="text-neutral-600">·</span>
            <span className="text-amber-400">قريباً: {soonCount}</span>
            <span className="text-neutral-600">·</span>
            <span className="text-neutral-400">غير متاح: {closedCount}</span>
            <span className="text-neutral-600">·</span>
            <span className="text-white">الإجمالي: {agencies.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleStartAdd}
            disabled={saving}
            className="px-4 py-2.5 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مكتب جديد</span>
          </button>

          <button
            type="button"
            onClick={() => persistList(agencies, 'تم حفظ ونشر قائمة المكاتب والخريطة بنجاح!')}
            disabled={saving}
            className="px-4 py-2.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-white/15 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#FF0000]" />
            <span>{saving ? 'جاري النشر...' : 'حفظ ونشر الكل'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
              : 'bg-red-950/60 border-red-700/60 text-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Add / Edit Form Card */}
      {draft && (
        <form
          onSubmit={handleApplyDraft}
          className="bg-[#1B1B1B] border-2 border-[#FF0000]/40 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h4 className="text-sm font-bold text-white">
              {isAddingNew ? 'إضافة مكتب جديد على الموقع والخريطة' : `تعديل المكتب: ${draft.nameAr || draft.nameFr}`}
            </h4>
            <button
              type="button"
              onClick={handleCancelDraft}
              className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-neutral-400 mb-1">اسم المكتب (عربي) *</label>
              <input
                type="text"
                value={draft.nameAr}
                onChange={(e) => setDraft({ ...draft, nameAr: e.target.value })}
                placeholder="مثال: مكتب وهران"
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">Nom du bureau (Français)</label>
              <input
                type="text"
                value={draft.nameFr}
                onChange={(e) => setDraft({ ...draft, nameFr: e.target.value })}
                placeholder="Ex: Bureau Oran"
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">الولاية *</label>
              <select
                value={draft.wilayaCode}
                onChange={(e) => handleWilayaChange(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FF0000]"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {w.nameAr} ({w.nameFr})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">حالة المكتب على الموقع *</label>
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as AgencyStatus })}
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FF0000]"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">خط العرض (Latitude) *</label>
              <input
                type="number"
                step="0.0001"
                value={draft.lat}
                onChange={(e) => setDraft({ ...draft, lat: Number(e.target.value) })}
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 font-mono text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">خط الطول (Longitude) *</label>
              <input
                type="number"
                step="0.0001"
                value={draft.lng}
                onChange={(e) => setDraft({ ...draft, lng: Number(e.target.value) })}
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 font-mono text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-neutral-400 mb-1">رابط Google Maps (اختياري)</label>
              <input
                type="url"
                dir="ltr"
                value={draft.mapsUrl || ''}
                onChange={(e) => setDraft({ ...draft, mapsUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 font-mono text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">هاتف المكتب (اختياري)</label>
              <input
                type="text"
                dir="ltr"
                value={draft.phone || ''}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                placeholder="0564..."
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 font-mono text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-neutral-400 mb-1">العنوان التفصيلي (اختياري)</label>
              <input
                type="text"
                value={draft.address || ''}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                placeholder="الحي، الشارع، علامة بارزة..."
                className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FF0000]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleCancelDraft}
              className="px-4 py-2 text-xs text-neutral-300 hover:text-white bg-neutral-800 rounded-lg cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-bold text-white bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'جاري الحفظ...' : 'حفظ ونشر مباشرة'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم المكتب أو الولاية أو الرقم..."
            className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF0000]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-[#0A0A0A] border border-white/10 rounded-lg p-1 text-xs">
          {(['ALL', 'OPEN', 'COMING_SOON', 'CLOSED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                statusFilter === st ? 'bg-[#FF0000] text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {st === 'ALL'
                ? 'الكل'
                : st === 'OPEN'
                ? 'مفتوح'
                : st === 'COMING_SOON'
                ? 'قريباً'
                : 'غير متاح'}
            </button>
          ))}
        </div>
      </div>

      {/* Agencies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((agency) => {
          const safeUrl = sanitizeHttpUrl(agency.mapsUrl);
          return (
            <div
              key={agency.id}
              className="p-4 bg-[#181818] border border-white/10 rounded-xl flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-[#FF0000] bg-red-500/10 px-2 py-0.5 rounded">
                    W.{agency.wilayaCode}
                  </span>
                  <select
                    value={agency.status}
                    disabled={saving}
                    onChange={(e) => handleQuickStatus(agency.id, e.target.value as AgencyStatus)}
                    className={`text-[10px] font-bold px-2 py-1 rounded border cursor-pointer focus:outline-none ${
                      agency.status === 'OPEN'
                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/50'
                        : agency.status === 'COMING_SOON'
                        ? 'bg-amber-950/70 text-amber-400 border-amber-700/50'
                        : 'bg-neutral-800 text-neutral-300 border-neutral-600/50'
                    }`}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[#111] text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="text-sm font-bold text-white">{agency.nameAr}</div>
                  <div className="text-[11px] text-neutral-400">{agency.nameFr}</div>
                </div>

                <div className="text-[11px] text-neutral-300 flex items-center gap-1.5">
                  {agency.status === 'OPEN' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : agency.status === 'COMING_SOON' ? (
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  )}
                  <span>
                    {agency.wilayaAr} ({agency.wilayaFr})
                  </span>
                </div>

                {agency.address && (
                  <p className="text-[11px] text-neutral-400 leading-relaxed">{agency.address}</p>
                )}

                {agency.phone && (
                  <p dir="ltr" className="text-[11px] font-mono text-neutral-300 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#FF0000]" />
                    <span>{agency.phone}</span>
                  </p>
                )}

                <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 pt-1">
                  <span>
                    {agency.lat.toFixed(4)}, {agency.lng.toFixed(4)}
                  </span>
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF0000] hover:underline flex items-center gap-1"
                    >
                      <span>Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-neutral-500">بدون رابط</span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleStartEdit(agency)}
                  disabled={saving}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#FF0000]" />
                  <span>تعديل</span>
                </button>

                {confirmDeleteId === agency.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(agency.id)}
                      disabled={saving}
                      className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded cursor-pointer"
                    >
                      تأكيد الحذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1 bg-neutral-700 text-white text-[11px] rounded cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(agency.id)}
                    disabled={saving}
                    className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                    title="حذف المكتب"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-10 text-center text-xs text-neutral-500">
          لا توجد مكاتب مطابقة لخيارات البحث الحالية.
        </div>
      )}
    </div>
  );
};
