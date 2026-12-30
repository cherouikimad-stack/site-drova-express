import React, { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Trash2,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface AdminAccount {
  id: number | null;
  uid: string | null;
  email: string;
  role: string;
  source: 'database' | 'env';
  protectedByEnv: boolean;
  isCurrentUser: boolean;
  createdAt: string | null;
}

interface AdminsManagerPanelProps {
  authToken: string | null;
  onChanged?: () => void;
}

export const AdminsManagerPanel: React.FC<AdminsManagerPanelProps> = ({
  authToken,
  onChanged,
}) => {
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAdmins = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/admins', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'تعذر تحميل قائمة المديرين.');
      }
      setAdmins(Array.isArray(data?.admins) ? data.admins : []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر تحميل قائمة المديرين.',
      });
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFeedback({ type: 'error', text: 'يرجى إدخال بريد إلكتروني صحيح.' });
      return;
    }
    if (password.length < 8) {
      setFeedback({ type: 'error', text: 'كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'تعذر إنشاء حساب المدير.');
      }

      setEmail('');
      setPassword('');
      setShowPassword(false);
      setFeedback({
        type: 'success',
        text: data?.message || `تم إنشاء وتفعيل حساب المدير (${trimmedEmail}) بنجاح!`,
      });
      await loadAdmins();
      onChanged?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر إنشاء حساب المدير.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAdmin = async (admin: AdminAccount) => {
    if (!authToken || admin.id === null) return;
    setDeletingId(admin.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/admins/${admin.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'تعذر حذف صلاحية المدير.');
      }
      setConfirmDeleteId(null);
      setFeedback({
        type: 'success',
        text: `تم إزالة صلاحية المدير من (${admin.email}) بنجاح.`,
      });
      await loadAdmins();
      onChanged?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حذف صلاحية المدير.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-200'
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

      {/* Create Admin Form */}
      <div className="bg-[#141414] border border-white/10 rounded-xl p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-2">
          <UserPlus className="w-5 h-5 text-[#FF0000]" />
          <h3 className="text-base font-bold text-white">إضافة مدير جديد بالبريد الإلكتروني وكلمة المرور</h3>
        </div>
        <p className="text-xs text-neutral-400 mb-5">
          سيتم إنشاء حساب جديد وتفعيله مباشرةً ليتمكن المدير من تسجيل الدخول فوراً عبر البريد الإلكتروني وكلمة المرور من صفحة <span className="font-mono text-neutral-200" dir="ltr">/admin</span>.
        </p>

        <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                dir="ltr"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@drovaexpress.com"
                required
                className="w-full bg-[#0C0C0C] border border-white/15 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF0000]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              كلمة المرور (8 أحرف على الأقل)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#0C0C0C] border border-white/15 rounded-lg pl-9 pr-10 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF0000]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-5 bg-[#FF0000] hover:bg-[#e00000] disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{submitting ? 'جاري الإنشاء...' : 'إنشاء وتفعيل حساب المدير'}</span>
          </button>
        </form>
      </div>

      {/* Admins List */}
      <div className="bg-[#141414] border border-white/10 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 bg-[#181818] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-neutral-200">
            <ShieldCheck className="w-4 h-4 text-[#FF0000]" />
            <span>المديرون المصرح لهم ({admins.length})</span>
          </div>
          <button
            type="button"
            onClick={loadAdmins}
            disabled={loading}
            className="p-1.5 text-neutral-400 hover:text-white rounded-md transition-colors cursor-pointer"
            title="تحديث القائمة"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#161616] border-b border-white/10 text-neutral-400 text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">البريد الإلكتروني</th>
                <th className="py-3 px-4">المصدر</th>
                <th className="py-3 px-4">تاريخ الإضافة</th>
                <th className="py-3 px-4 text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading && admins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-neutral-500">
                    جاري تحميل قائمة المديرين...
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-neutral-500">
                    لا يوجد مديرون مسجلون حالياً.
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={`${admin.email}-${admin.id ?? 'env'}`} className="hover:bg-white/5">
                    <td className="py-3 px-4 font-mono text-white" dir="ltr">
                      <span>{admin.email}</span>
                      {admin.isCurrentUser && (
                        <span className="mr-2 ml-2 text-[10px] font-sans font-bold text-emerald-400">
                          (حسابك الحالي)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-neutral-300">
                      {admin.protectedByEnv ? 'مالك محمي (إعدادات الخادم)' : 'قاعدة البيانات'}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-neutral-400" dir="ltr">
                      {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-left">
                      {admin.isCurrentUser || admin.protectedByEnv || admin.id === null ? (
                        <span className="text-[11px] text-neutral-500">محمي</span>
                      ) : confirmDeleteId === admin.id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(admin)}
                            disabled={deletingId === admin.id}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded text-[11px] font-bold cursor-pointer"
                          >
                            {deletingId === admin.id ? 'جاري...' : 'تأكيد الحذف'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded text-[11px] cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(admin.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>إزالة</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
