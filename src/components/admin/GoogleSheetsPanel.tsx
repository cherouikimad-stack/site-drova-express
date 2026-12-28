import React, { useState, useEffect, useCallback } from 'react';
import {
  FileSpreadsheet,
  Link2,
  Plus,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  X,
  Unlink,
  Search,
  Copy,
  Zap,
  Send,
} from 'lucide-react';
import { GoogleSignInButton } from '../common/GoogleSignInButton.tsx';
import {
  createDrovaSpreadsheet,
  extractSpreadsheetId,
  extractPublishedEmbedUrl,
  isPublishedSheetUrl,
  getSpreadsheetMeta,
  listUserSpreadsheets,
  syncDrovaDataToSheet,
  DriveSpreadsheetItem,
  SheetsAuthError,
  SheetApplicationRecord,
  SheetContactRecord,
} from '../../services/googleSheetsService.ts';

interface GoogleSheetsPanelProps {
  authToken: string | null;
  sheetsAccessToken: string | null;
  userEmail?: string | null;
  totalApplicationsCount: number;
  contactsCount: number;
  siteSettings: Record<string, string>;
  onConnectSheets: () => Promise<void>;
  onAuthExpired: () => void;
  onSaveSetting: (key: string, value: string) => Promise<void>;
}

const APPS_SCRIPT_TEMPLATE = `const SECRET_TOKEN = ''; // اختياري: ضع نفس الرمز السري الموجود في لوحة التحكم
const APP_HEADERS = ['ID','Nom Boutique','Responsable','Téléphone','WhatsApp','Wilaya','Commune','Activité','Produits','Colis/Jour','Société Actuelle','Facebook','Instagram','Site Web','Notes','Statut','Notes Admin','Date'];
const CONTACT_HEADERS = ['ID','Nom','Téléphone','Email','Sujet','Message','Statut','Date'];

function getOrInitSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents || '{}');
  if (SECRET_TOKEN && data.secret !== SECRET_TOKEN) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'unauthorized' })).setMimeType(ContentService.MimeType.JSON);
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (data.type === 'ping') {
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  }
  if (data.type === 'application' && Array.isArray(data.row)) {
    getOrInitSheet(ss, 'Candidatures', APP_HEADERS).appendRow(data.row);
  } else if (data.type === 'contact' && Array.isArray(data.row)) {
    getOrInitSheet(ss, 'Contacts', CONTACT_HEADERS).appendRow(data.row);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`;

export const GoogleSheetsPanel: React.FC<GoogleSheetsPanelProps> = ({
  authToken,
  sheetsAccessToken,
  userEmail,
  totalApplicationsCount,
  contactsCount,
  siteSettings,
  onConnectSheets,
  onAuthExpired,
  onSaveSetting,
}) => {
  const [connecting, setConnecting] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [busyAction, setBusyAction] = useState<'create' | 'link' | 'sync' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Google Drive spreadsheet browser (auto-searches for "Candidatures")
  const [driveSearch, setDriveSearch] = useState('Candidatures');
  const [driveFiles, setDriveFiles] = useState<DriveSpreadsheetItem[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [hasSearchedDrive, setHasSearchedDrive] = useState(false);

  // Mandatory confirmation modal before writing/overwriting rows in Google Sheets
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingSyncData, setPendingSyncData] = useState<{
    applications: SheetApplicationRecord[];
    contacts: SheetContactRecord[];
  } | null>(null);

  const savedSheetId = siteSettings.GOOGLE_SHEET_ID || '';
  const savedSheetTitle = siteSettings.GOOGLE_SHEET_TITLE || '';
  const savedSheetUrl =
    siteSettings.GOOGLE_SHEET_URL ||
    (savedSheetId ? `https://docs.google.com/spreadsheets/d/${savedSheetId}/edit` : '');
  const savedLastSync = siteSettings.GOOGLE_SHEET_LAST_SYNC || '';
  const savedEmbedUrl = extractPublishedEmbedUrl(siteSettings.GOOGLE_SHEET_EMBED_URL || '');

  // Real-time automatic webhook state (saves every new form submission automatically)
  const savedWebhookUrl = siteSettings.GOOGLE_SHEET_WEBHOOK_URL || '';
  const savedWebhookSecret = siteSettings.GOOGLE_SHEET_WEBHOOK_SECRET || '';
  const [webhookUrlInput, setWebhookUrlInput] = useState(savedWebhookUrl);
  const [webhookSecretInput, setWebhookSecretInput] = useState(savedWebhookSecret);
  const [webhookBusy, setWebhookBusy] = useState<'save' | 'test' | null>(null);
  const [webhookFeedback, setWebhookFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [scriptCopied, setScriptCopied] = useState(false);

  useEffect(() => {
    setWebhookUrlInput(savedWebhookUrl);
  }, [savedWebhookUrl]);

  useEffect(() => {
    setWebhookSecretInput(savedWebhookSecret);
  }, [savedWebhookSecret]);

  const handleSaveWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setWebhookFeedback(null);
    const trimmedUrl = webhookUrlInput.trim();
    if (trimmedUrl && !/^https:\/\/script\.google\.com\/macros\/s\//i.test(trimmedUrl)) {
      setWebhookFeedback({
        type: 'err',
        text: 'يرجى إدخال رابط Web App صحيح من Google Apps Script (يبدأ بـ https://script.google.com/macros/s/).',
      });
      return;
    }
    setWebhookBusy('save');
    try {
      await onSaveSetting('GOOGLE_SHEET_WEBHOOK_URL', trimmedUrl);
      await onSaveSetting('GOOGLE_SHEET_WEBHOOK_SECRET', webhookSecretInput.trim());
      setWebhookFeedback({
        type: 'ok',
        text: trimmedUrl
          ? 'تم حفظ رابط الحفظ التلقائي بنجاح! كل طلب جديد سيُضاف مباشرة إلى جدولك.'
          : 'تم إيقاف رابط الحفظ التلقائي.',
      });
    } catch (err) {
      setWebhookFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'تعذر حفظ رابط الحفظ التلقائي.',
      });
    } finally {
      setWebhookBusy(null);
    }
  };

  const handleTestWebhook = async () => {
    if (!authToken) return;
    setWebhookFeedback(null);
    setWebhookBusy('test');
    try {
      const res = await fetch('/api/admin/sheets-webhook/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          url: webhookUrlInput.trim() || savedWebhookUrl,
          secret: webhookSecretInput.trim() || savedWebhookSecret,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setWebhookFeedback({
          type: 'err',
          text: data.error || 'فشل الاتصال بـ Google Apps Script. تأكد من نشر السكربت كـ Web App بصلاحية Anyone.',
        });
        return;
      }
      setWebhookFeedback({
        type: 'ok',
        text: 'نجح الاتصال! الحفظ التلقائي الفوري في Google Sheet جاهز ويعمل.',
      });
    } catch {
      setWebhookFeedback({
        type: 'err',
        text: 'حدث خطأ أثناء اختبار الرابط.',
      });
    } finally {
      setWebhookBusy(null);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setScriptCopied(true);
      setTimeout(() => setScriptCopied(false), 2500);
    } catch {
      setWebhookFeedback({ type: 'err', text: 'تعذر النسخ التلقائي. انسخ الكود يدوياً.' });
    }
  };

  const handleConnect = async () => {
    setError(null);
    setSuccessMessage(null);
    setConnecting(true);
    try {
      await onConnectSheets();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر الاتصال بحساب Google. يرجى السماح بالنوافذ المنبثقة وإعادة المحاولة.'
      );
    } finally {
      setConnecting(false);
    }
  };

  const persistSheetMeta = async (id: string, title: string, url: string) => {
    await onSaveSetting('GOOGLE_SHEET_ID', id);
    await onSaveSetting('GOOGLE_SHEET_TITLE', title);
    await onSaveSetting('GOOGLE_SHEET_URL', url);
  };

  const handleCreateSheet = async () => {
    if (!sheetsAccessToken) return;
    setError(null);
    setSuccessMessage(null);
    setBusyAction('create');
    try {
      const meta = await createDrovaSpreadsheet(
        sheetsAccessToken,
        'DROVA Express - Inscriptions & Contacts'
      );
      await persistSheetMeta(meta.spreadsheetId, meta.title, meta.spreadsheetUrl);
      setSuccessMessage(`تم إنشاء جدول Google Sheets بنجاح: "${meta.title}"`);
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        onAuthExpired();
      }
      setError(err instanceof Error ? err.message : 'تعذر إنشاء جدول Google Sheets.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleLinkSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetsAccessToken) return;
    setError(null);
    setSuccessMessage(null);

    if (isPublishedSheetUrl(linkInput)) {
      const embed = extractPublishedEmbedUrl(linkInput);
      if (embed) {
        await onSaveSetting('GOOGLE_SHEET_EMBED_URL', embed);
        setLinkInput('');
        setSuccessMessage(
          'تم حفظ رابط العرض (للقراءة فقط) للمعاينة بالأسفل. لإرسال البيانات وتحديث الجدول تلقائياً، يرجى لصق رابط التعديل الأصلي من شريط المتصفح (.../spreadsheets/d/ID/edit).'
        );
        return;
      }
      setError(
        'هذا رابط نشر للعرض فقط (pubhtml) ولا يسمح بالكتابة فيه. يرجى نسخ رابط التعديل من شريط عنوان المتصفح (.../spreadsheets/d/ID/edit).'
      );
      return;
    }

    const parsedId = extractSpreadsheetId(linkInput);
    if (!parsedId) {
      setError('يرجى إدخال رابط Google Sheets صحيح (.../d/ID/edit) أو معرّف الجدول (Spreadsheet ID).');
      return;
    }

    setBusyAction('link');
    try {
      const meta = await getSpreadsheetMeta(sheetsAccessToken, parsedId);
      await persistSheetMeta(meta.spreadsheetId, meta.title, meta.spreadsheetUrl);
      setLinkInput('');
      setSuccessMessage(`تم ربط الجدول بنجاح: "${meta.title}"`);
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        onAuthExpired();
      }
      setError(err instanceof Error ? err.message : 'تعذر الوصول إلى هذا الجدول.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSearchDrive = useCallback(
    async (queryText: string) => {
      if (!sheetsAccessToken) return;
      setLoadingDrive(true);
      setError(null);
      try {
        let files = await listUserSpreadsheets(sheetsAccessToken, queryText);
        // If searching "Candidatures" returned no exact match, fall back to listing recent spreadsheets
        if (files.length === 0 && queryText.trim()) {
          files = await listUserSpreadsheets(sheetsAccessToken, '');
        }
        setDriveFiles(files);
        setHasSearchedDrive(true);
      } catch (err) {
        if (err instanceof SheetsAuthError) {
          onAuthExpired();
        }
        setError(err instanceof Error ? err.message : 'تعذر قراءة قائمة ملفات Google Sheets من حسابك.');
      } finally {
        setLoadingDrive(false);
      }
    },
    [sheetsAccessToken, onAuthExpired]
  );

  useEffect(() => {
    if (sheetsAccessToken && !savedSheetId && !hasSearchedDrive) {
      handleSearchDrive('Candidatures');
    }
  }, [sheetsAccessToken, savedSheetId, hasSearchedDrive, handleSearchDrive]);

  const handleSelectDriveFile = async (file: DriveSpreadsheetItem) => {
    if (!sheetsAccessToken) return;
    setError(null);
    setSuccessMessage(null);
    setBusyAction('link');
    try {
      const meta = await getSpreadsheetMeta(sheetsAccessToken, file.id);
      await persistSheetMeta(meta.spreadsheetId, meta.title, meta.spreadsheetUrl);
      setSuccessMessage(`تم ربط ملف "${meta.title}" بنجاح! اضغط الآن على "مزامنة البيانات الآن".`);
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        onAuthExpired();
      }
      setError(err instanceof Error ? err.message : 'تعذر ربط هذا الملف.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleUnlinkSheet = async () => {
    setError(null);
    setSuccessMessage(null);
    await persistSheetMeta('', '', '');
    await onSaveSetting('GOOGLE_SHEET_LAST_SYNC', '');
    setSuccessMessage('تم فصل ربط الجدول من لوحة التحكم (لم يُحذف الملف من Google Drive).');
  };

  // Load unfiltered applications & contacts before asking for confirmation
  const handlePrepareSync = async () => {
    if (!sheetsAccessToken || !savedSheetId || !authToken) return;
    setError(null);
    setSuccessMessage(null);
    setBusyAction('sync');
    try {
      const [appsRes, contactsRes] = await Promise.all([
        fetch('/api/admin/applications?limit=1000', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch('/api/admin/contacts', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

      if (!appsRes.ok || !contactsRes.ok) {
        throw new Error('تعذر جلب البيانات الحالية من قاعدة البيانات قبل المزامنة.');
      }

      const [appsData, contactsData] = await Promise.all([
        appsRes.json(),
        contactsRes.json(),
      ]);

      setPendingSyncData({
        applications: Array.isArray(appsData) ? appsData : [],
        contacts: Array.isArray(contactsData) ? contactsData : [],
      });
      setConfirmOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تجهيز بيانات المزامنة.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmSync = async () => {
    if (!sheetsAccessToken || !savedSheetId || !pendingSyncData) return;
    setConfirmOpen(false);
    setError(null);
    setSuccessMessage(null);
    setBusyAction('sync');
    try {
      const result = await syncDrovaDataToSheet(
        sheetsAccessToken,
        savedSheetId,
        pendingSyncData.applications,
        pendingSyncData.contacts
      );
      await persistSheetMeta(result.meta.spreadsheetId, result.meta.title, result.meta.spreadsheetUrl);
      await onSaveSetting('GOOGLE_SHEET_LAST_SYNC', result.syncedAt);
      setSuccessMessage(
        `تمت المزامنة بنجاح: ${result.applicationsCount} طلب تسجيل تاجر و ${result.contactsCount} رسالة تواصل.`
      );
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        onAuthExpired();
      }
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء المزامنة مع Google Sheets.');
    } finally {
      setPendingSyncData(null);
      setBusyAction(null);
    }
  };

  return (
    <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <span>ربط ومزامنة Google Sheets</span>
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            أنشئ جدول Google Sheets أو اربط جدولاً موجوداً لتصدير ومزامنة طلبات تسجيل التجار ورسائل التواصل بضغطة زر وبإذن منك.
          </p>
        </div>

        {sheetsAccessToken && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium self-start sm:self-auto">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{userEmail ? `متصل: ${userEmail}` : 'Google Sheets متصل'}</span>
          </div>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-xl flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Real-time automatic Google Sheets webhook saver (runs 24/7 on server without needing OAuth popup) */}
      <div className="bg-[#0E0E0E] border border-emerald-500/25 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>الحفظ التلقائي الفوري لكل طلب جديد في Google Sheet</span>
            </h4>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              عند تفعيل هذا الرابط، يُسجّل كل طلب تاجر أو رسالة تواصل تلقائياً في اللحظة نفسها داخل جدول Google Sheet الخاص بك (<span className="font-mono text-neutral-300">Candidatures</span> و <span className="font-mono text-neutral-300">Contacts</span>) دون الحاجة لتسجيل الدخول يدوياً.
            </p>
          </div>
          <span
            className={`text-[11px] font-mono px-2.5 py-1 rounded-full border self-start sm:self-auto shrink-0 ${
              savedWebhookUrl
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-neutral-800 border-white/10 text-neutral-400'
            }`}
          >
            {savedWebhookUrl ? 'مفعّل' : 'غير مفعّل'}
          </span>
        </div>

        {webhookFeedback && (
          <div
            className={`p-3 rounded-xl text-xs border flex items-start gap-2 ${
              webhookFeedback.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-200'
            }`}
          >
            {webhookFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#FF0000]" />
            )}
            <span>{webhookFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveWebhook} className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2 space-y-1">
              <label className="block text-[11px] text-neutral-400">
                رابط Web App من Google Apps Script
              </label>
              <input
                type="url"
                dir="ltr"
                value={webhookUrlInput}
                onChange={(e) => setWebhookUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full bg-[#161616] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-neutral-400">
                رمز سري اختياري (Secret)
              </label>
              <input
                type="password"
                dir="ltr"
                value={webhookSecretInput}
                onChange={(e) => setWebhookSecretInput(e.target.value)}
                placeholder="اختياري للحماية"
                className="w-full bg-[#161616] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={webhookBusy !== null}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
            >
              {webhookBusy === 'save' ? 'جاري الحفظ...' : 'حفظ رابط الحفظ التلقائي'}
            </button>
            <button
              type="button"
              onClick={handleTestWebhook}
              disabled={webhookBusy !== null || (!webhookUrlInput.trim() && !savedWebhookUrl)}
              className="px-4 py-2 bg-[#1C1C1C] hover:bg-[#252525] disabled:opacity-50 border border-white/10 text-white text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{webhookBusy === 'test' ? 'جاري الاختبار...' : 'اختبار الاتصال'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyScript}
              className="px-4 py-2 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-neutral-200 text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{scriptCopied ? 'تم نسخ كود Apps Script!' : 'نسخ كود Apps Script'}</span>
            </button>
          </div>
        </form>

        <ol className="text-[11px] text-neutral-400 space-y-1 list-decimal list-inside bg-[#141414] border border-white/5 rounded-xl p-3.5 leading-relaxed">
          <li>افتح جدول Google Sheet في حسابك، ثم من القائمة اختر <span className="text-neutral-200 font-semibold">Extensions → Apps Script</span>.</li>
          <li>الصق الكود المنسوخ (اضغط زر «نسخ كود Apps Script» أعلاه) واضغط <span className="text-neutral-200 font-semibold">Deploy → New deployment → Web app</span> واجعل صلاحية الوصول <span className="text-neutral-200 font-semibold">Anyone</span>.</li>
          <li>انسخ الرابط الناتج الذي ينتهي بـ <span className="font-mono text-neutral-200">/exec</span> والصقه هنا ثم اضغط «حفظ» و«اختبار الاتصال».</li>
        </ol>
      </div>

      {/* Signed-out from Google Sheets state */}
      {!sheetsAccessToken ? (
        <div className="bg-[#0E0E0E] border border-white/10 rounded-2xl p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <FileSpreadsheet className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h4 className="text-sm font-bold text-white">
              اربط حسابك في Google لتفعيل Google Sheets
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              يتطلب إنشاء الجدول أو تحديثه تسجيل الدخول بحساب Google لمنح الإذن بالوصول إلى Google Sheets فقط. تبقى بيانات الجلسة في الذاكرة المؤقتة فقط ولا تُخزن في المتصفح.
            </p>
          </div>
          <div className="pt-2">
            <GoogleSignInButton
              onClick={handleConnect}
              disabled={connecting}
              label={connecting ? 'جاري الاتصال...' : 'Sign in with Google'}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Live database summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#1A1A1A] border border-white/5 rounded-xl p-4">
              <div className="text-[11px] font-mono text-neutral-400 uppercase">Candidatures Prêtes</div>
              <div className="text-2xl font-black text-white mt-1 tabular-nums">{totalApplicationsCount}</div>
              <div className="text-[11px] text-neutral-500 mt-1">تبويب: Candidatures</div>
            </div>
            <div className="bg-[#1A1A1A] border border-white/5 rounded-xl p-4">
              <div className="text-[11px] font-mono text-neutral-400 uppercase">Messages Prêts</div>
              <div className="text-2xl font-black text-white mt-1 tabular-nums">{contactsCount}</div>
              <div className="text-[11px] text-neutral-500 mt-1">تبويب: Contacts</div>
            </div>
            <div className="bg-[#1A1A1A] border border-white/5 rounded-xl p-4">
              <div className="text-[11px] font-mono text-neutral-400 uppercase">Dernière Synchronisation</div>
              <div className="text-sm font-mono font-bold text-white mt-2">
                {savedLastSync
                  ? new Date(savedLastSync).toLocaleString()
                  : 'لم تتم المزامنة بعد'}
              </div>
            </div>
          </div>

          {/* Currently linked sheet */}
          {savedSheetId ? (
            <div className="bg-[#0E0E0E] border border-emerald-500/30 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-mono text-emerald-400 uppercase">الجدول المربوط حالياً</div>
                <div className="text-base font-bold text-white truncate">
                  {savedSheetTitle || 'DROVA Express Sheet'}
                </div>
                <div className="text-xs font-mono text-neutral-500 truncate" dir="ltr">
                  ID: {savedSheetId}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrepareSync}
                  disabled={busyAction !== null}
                  className="px-5 py-2.5 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <RefreshCw className={`w-4 h-4 ${busyAction === 'sync' ? 'animate-spin' : ''}`} />
                  <span>{busyAction === 'sync' ? 'جاري التحضير...' : 'مزامنة البيانات الآن'}</span>
                </button>

                <a
                  href={savedSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2"
                >
                  <span>فتح الجدول</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={handleUnlinkSheet}
                  disabled={busyAction !== null}
                  className="p-2.5 bg-[#1C1C1C] hover:bg-red-950/60 border border-white/10 text-neutral-400 hover:text-red-300 rounded-xl transition-colors cursor-pointer"
                  title="فصل ربط الجدول"
                >
                  <Unlink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Auto-discovered spreadsheets from user's Google Drive */}
              <div className="bg-[#0E0E0E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <Search className="w-4 h-4 text-emerald-400" />
                      <span>اختر ملفك مباشرة من حساب Google (مثل Candidatures)</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      لا حاجة للصق الرابط — ابحث عن اسم الملف واضغط «ربط هذا الملف».
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSearchDrive(driveSearch);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={driveSearch}
                      onChange={(e) => setDriveSearch(e.target.value)}
                      placeholder="Candidatures"
                      className="bg-[#161616] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400 w-44"
                    />
                    <button
                      type="submit"
                      disabled={loadingDrive}
                      className="px-3 py-1.5 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-white text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingDrive ? 'animate-spin' : ''}`} />
                      <span>بحث</span>
                    </button>
                  </form>
                </div>

                {loadingDrive ? (
                  <div className="py-6 text-center text-xs text-neutral-400">
                    جاري البحث عن ملفات Google Sheets في حسابك...
                  </div>
                ) : driveFiles.length === 0 ? (
                  <div className="py-6 text-center text-xs text-neutral-500">
                    لم يتم العثور على ملفات Google Sheets مطابقة في حسابك. يمكنك إنشاء جدول جديد بالأسفل.
                  </div>
                ) : (
                  <div className="divide-y divide-white/5 border border-white/10 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                    {driveFiles.map((file) => {
                      const isCandidaturesMatch = file.name.toLowerCase().includes('candidature');
                      return (
                        <div
                          key={file.id}
                          className={`p-3 flex items-center justify-between gap-3 transition-colors ${
                            isCandidaturesMatch ? 'bg-emerald-500/5 hover:bg-emerald-500/10' : 'hover:bg-white/5'
                          }`}
                        >
                          <div className="min-w-0 flex items-center gap-2.5">
                            <FileSpreadsheet
                              className={`w-4 h-4 shrink-0 ${
                                isCandidaturesMatch ? 'text-emerald-400' : 'text-neutral-400'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate flex items-center gap-2">
                                <span>{file.name}</span>
                                {isCandidaturesMatch && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    مقترح
                                  </span>
                                )}
                              </div>
                              {file.modifiedTime && (
                                <div className="text-[10px] font-mono text-neutral-500">
                                  آخر تعديل: {new Date(file.modifiedTime).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectDriveFile(file)}
                            disabled={busyAction !== null}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0"
                          >
                            ربط هذا الملف
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Create new spreadsheet */}
                <div className="bg-[#0E0E0E] border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <Plus className="w-4 h-4 text-emerald-400" />
                      <span>إنشاء جدول Google Sheets جديد</span>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      ينشئ تلقائياً ملفاً جديداً باسم <span className="font-mono text-neutral-300">DROVA Express - Inscriptions &amp; Contacts</span> مع تبويبين جاهزين (<span className="font-mono">Candidatures</span> و <span className="font-mono">Contacts</span>).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCreateSheet}
                    disabled={busyAction !== null}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{busyAction === 'create' ? 'جاري الإنشاء...' : 'إنشاء الجدول الآن'}</span>
                  </button>
                </div>

                {/* Link existing spreadsheet */}
                <form
                  onSubmit={handleLinkSheet}
                  className="bg-[#0E0E0E] border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-[#FF0000]" />
                      <span>أو ربط جدول عبر رابط التعديل يدوياً</span>
                    </div>
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      dir="ltr"
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="w-full bg-[#161616] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF0000]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busyAction !== null || !linkInput.trim()}
                    className="w-full py-2.5 bg-[#1C1C1C] hover:bg-[#252525] disabled:opacity-50 border border-white/10 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Link2 className="w-4 h-4" />
                    <span>{busyAction === 'link' ? 'جاري التحقق...' : 'ربط الجدول'}</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Read-only embedded preview of the published Google Sheet (admin-only) */}
      {savedEmbedUrl && (
        <div className="pt-6 border-t border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                معاينة الجدول المنشور (للقراءة فقط)
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                هذا العرض مأخوذ من رابط النشر (<span className="font-mono">pubhtml</span>). لتحديث الجدول مباشرة من الموقع، اربط رابط التعديل الأصلي (<span className="font-mono">/d/ID/edit</span>) أو أنشئ جدولاً جديداً أعلاه.
              </p>
            </div>
            <a
              href={savedEmbedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-neutral-200 text-xs rounded-lg flex items-center gap-1.5 shrink-0"
            >
              <span>فتح المعاينة</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-[420px] rounded-xl overflow-hidden border border-white/10 bg-white">
            <iframe
              src={savedEmbedUrl}
              title="DROVA Express Google Sheet Preview"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-popups"
            />
          </div>
        </div>
      )}

      {/* Mandatory Confirmation Modal for mutating Google Sheet contents */}
      {confirmOpen && pendingSyncData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161616] border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">تأكيد تحديث Google Sheet</h4>
                  <p className="text-xs text-neutral-400 truncate max-w-[260px]">
                    {savedSheetTitle || savedSheetId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setPendingSyncData(null);
                }}
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-neutral-300 leading-relaxed space-y-2">
              <p>
                سيتم استبدال محتوى التبويبين التاليين داخل الجدول بالبيانات الحالية من قاعدة بيانات الموقع:
              </p>
              <ul className="bg-[#0E0E0E] border border-white/10 rounded-xl p-3 space-y-1.5 font-mono text-[11px]">
                <li className="flex items-center justify-between">
                  <span className="text-neutral-400">Candidatures</span>
                  <span className="text-white font-bold">{pendingSyncData.applications.length} صف</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-neutral-400">Contacts</span>
                  <span className="text-white font-bold">{pendingSyncData.contacts.length} صف</span>
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setPendingSyncData(null);
                }}
                className="px-4 py-2 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-neutral-300 text-xs font-semibold rounded-xl cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmSync}
                className="px-5 py-2 bg-[#FF0000] hover:bg-[#e00000] text-white text-xs font-bold rounded-xl cursor-pointer shadow-md"
              >
                تأكيد المزامنة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
