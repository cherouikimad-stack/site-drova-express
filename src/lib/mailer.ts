import nodemailer, { Transporter } from 'nodemailer';
import { sanitizeHttpUrl } from '../config/agencies.ts';

export interface MerchantApplicationNotification {
  id: number;
  storeName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string | null;
  wilaya: string;
  commune: string;
  businessType: string;
  productCategory: string;
  estimatedDailyParcels: number;
  currentDeliveryCompany?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  websiteUrl?: string | null;
  notes?: string | null;
  createdAt?: Date | string | null;
}

export interface ContactSubmissionNotification {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  subject: string;
  message: string;
  createdAt?: Date | string | null;
}

let cachedTransporter: Transporter | null = null;
let hasWarnedMissingSmtp = false;

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSimpleEmail(email: string): boolean {
  const cleaned = stripHeaderBreaks(email);
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(cleaned);
}

function getNotificationRecipient(): string | null {
  const raw = process.env.NOTIFICATION_EMAIL?.trim();
  if (raw) {
    const valid = raw
      .split(',')
      .map((entry) => stripHeaderBreaks(entry))
      .filter((entry) => isSimpleEmail(entry));
    if (valid.length > 0) {
      return valid.join(', ');
    }
  }
  const smtpUser = process.env.SMTP_USER?.trim();
  if (smtpUser && isSimpleEmail(smtpUser)) {
    return stripHeaderBreaks(smtpUser);
  }
  return null;
}

function getSmtpTransporter(): Transporter | null {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const explicitHost = process.env.SMTP_HOST?.trim();

  if (!user || !pass) {
    if (!hasWarnedMissingSmtp) {
      hasWarnedMissingSmtp = true;
      console.info('Email notifications disabled: SMTP_USER and SMTP_PASS are not configured.');
    }
    return null;
  }

  if (cachedTransporter) {
    return cachedTransporter;
  }

  const isGmail = user.toLowerCase().endsWith('@gmail.com');
  const host = explicitHost || (isGmail ? 'smtp.gmail.com' : '');
  if (!host) {
    if (!hasWarnedMissingSmtp) {
      hasWarnedMissingSmtp = true;
      console.info('Email notifications disabled: SMTP_HOST is required for non-Gmail SMTP_USER.');
    }
    return null;
  }

  const parsedPort = process.env.SMTP_PORT
    ? Number.parseInt(process.env.SMTP_PORT, 10)
    : 465;
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : port === 465;

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  return cachedTransporter;
}

export function isEmailNotificationConfigured(): boolean {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim() || (user?.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '');
  return Boolean(user && pass && host);
}

function getFromHeader(): string {
  const explicitFrom = process.env.SMTP_FROM?.trim();
  if (explicitFrom) {
    return stripHeaderBreaks(explicitFrom);
  }
  const user = stripHeaderBreaks(process.env.SMTP_USER || '');
  return `DROVA Express <${user}>`;
}

function getAdminUrl(): string {
  const base = (process.env.APP_URL || 'https://www.drovaexpress.com').trim().replace(/\/+$/, '');
  const safeBase = sanitizeHttpUrl(base) || 'https://www.drovaexpress.com';
  return `${safeBase}/admin`;
}

function renderRow(label: string, value: string | number | null | undefined, ltr = false): string {
  if (value === null || value === undefined || String(value).trim() === '') return '';
  return `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #eeeeee;font-weight:700;color:#444444;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eeeeee;color:#111111;vertical-align:top;${ltr ? 'direction:ltr;text-align:right;' : ''}">${escapeHtml(value)}</td>
    </tr>
  `;
}

function renderLinkRow(label: string, rawUrl: string | null | undefined): string {
  if (!rawUrl) return '';
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return '';
  return `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #eeeeee;font-weight:700;color:#444444;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eeeeee;direction:ltr;text-align:right;">
        <a href="${escapeHtml(safe)}" style="color:#FF0000;text-decoration:none;">${escapeHtml(safe)}</a>
      </td>
    </tr>
  `;
}

function wrapEmailHtml(title: string, badge: string, rowsHtml: string, footerNote: string): string {
  const adminUrl = getAdminUrl();
  return `<!doctype html>
<html lang="ar" dir="rtl">
  <body style="margin:0;padding:20px;background-color:#f4f4f5;font-family:Arial,'Segoe UI',Tahoma,sans-serif;direction:rtl;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #e4e4e7;">
      <div style="background:#0C0C0C;color:#ffffff;padding:18px 24px;border-bottom:3px solid #FF0000;">
        <div style="font-size:11px;letter-spacing:1.5px;color:#FF0000;font-weight:700;text-transform:uppercase;">${escapeHtml(badge)}</div>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:800;">${escapeHtml(title)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${rowsHtml}
        </table>
        <div style="margin-top:22px;text-align:center;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#FF0000;color:#ffffff;text-decoration:none;font-weight:700;padding:10px 22px;border-radius:6px;font-size:14px;">
            فتح لوحة التحكم
          </a>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#71717a;text-align:center;">${escapeHtml(footerNote)}</p>
      </div>
    </div>
  </body>
</html>`;
}

export async function sendMerchantApplicationEmail(
  app: MerchantApplicationNotification
): Promise<boolean> {
  const transporter = getSmtpTransporter();
  if (!transporter) return false;

  const to = getNotificationRecipient();
  if (!to) return false;
  const safeStore = stripHeaderBreaks(app.storeName);
  const subject = `[DROVA Express] طلب انضمام شريك جديد #${app.id} — ${safeStore}`;

  const rowsHtml = [
    renderRow('رقم الطلب', `#${app.id}`, true),
    renderRow('اسم المتجر / الشركة', app.storeName),
    renderRow('الشخص المسؤول', app.contactPerson),
    renderRow('الهاتف', app.phone, true),
    renderRow('واتساب', app.whatsapp, true),
    renderRow('الولاية', app.wilaya),
    renderRow('البلدية', app.commune),
    renderRow('نوع النشاط', app.businessType),
    renderRow('فئة المنتجات', app.productCategory),
    renderRow('عدد الطرود اليومية المتوقع', app.estimatedDailyParcels, true),
    renderRow('شركة التوصيل الحالية', app.currentDeliveryCompany),
    renderLinkRow('فيسبوك', app.facebookUrl),
    renderLinkRow('إنستغرام', app.instagramUrl),
    renderLinkRow('الموقع الإلكتروني', app.websiteUrl),
    renderRow('ملاحظات', app.notes),
  ].join('');

  const text = [
    `طلب انضمام شريك جديد #${app.id}`,
    `المتجر: ${app.storeName}`,
    `المسؤول: ${app.contactPerson}`,
    `الهاتف: ${app.phone}`,
    app.whatsapp ? `واتساب: ${app.whatsapp}` : '',
    `الولاية / البلدية: ${app.wilaya} - ${app.commune}`,
    `النشاط: ${app.businessType} | المنتجات: ${app.productCategory}`,
    `الطرود اليومية: ${app.estimatedDailyParcels}`,
    app.notes ? `ملاحظات: ${app.notes}` : '',
    `لوحة التحكم: ${getAdminUrl()}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    await transporter.sendMail({
      from: getFromHeader(),
      to,
      subject,
      text,
      html: wrapEmailHtml(
        `طلب انضمام شريك جديد: ${app.storeName}`,
        'DROVA EXPRESS • MERCHANT APPLICATION',
        rowsHtml,
        'تم حفظ هذا الطلب أيضاً في قاعدة البيانات ويمكنك متابعته من لوحة التحكم.'
      ),
    });
    return true;
  } catch {
    console.error(`Failed to send email notification for merchant application #${app.id}.`);
    return false;
  }
}

export async function sendContactSubmissionEmail(
  msg: ContactSubmissionNotification
): Promise<boolean> {
  const transporter = getSmtpTransporter();
  if (!transporter) return false;

  const to = getNotificationRecipient();
  if (!to) return false;
  const safeSubject = stripHeaderBreaks(msg.subject);
  const subject = `[DROVA Express] رسالة تواصل جديدة #${msg.id} — ${safeSubject}`;

  const rowsHtml = [
    renderRow('رقم الرسالة', `#${msg.id}`, true),
    renderRow('الاسم', msg.name),
    renderRow('الهاتف', msg.phone, true),
    renderRow('البريد الإلكتروني', msg.email, true),
    renderRow('الموضوع', msg.subject),
    renderRow('الرسالة', msg.message),
  ].join('');

  const text = [
    `رسالة تواصل جديدة #${msg.id}`,
    `الاسم: ${msg.name}`,
    `الهاتف: ${msg.phone}`,
    msg.email ? `البريد الإلكتروني: ${msg.email}` : '',
    `الموضوع: ${msg.subject}`,
    `الرسالة:\n${msg.message}`,
    `لوحة التحكم: ${getAdminUrl()}`,
  ]
    .filter(Boolean)
    .join('\n');

  const replyTo = msg.email && isSimpleEmail(msg.email) ? stripHeaderBreaks(msg.email) : undefined;

  try {
    await transporter.sendMail({
      from: getFromHeader(),
      to,
      ...(replyTo ? { replyTo } : {}),
      subject,
      text,
      html: wrapEmailHtml(
        `رسالة جديدة من: ${msg.name}`,
        'DROVA EXPRESS • CONTACT MESSAGE',
        rowsHtml,
        'تم حفظ هذه الرسالة أيضاً في قاعدة البيانات ويمكنك متابعتها من لوحة التحكم.'
      ),
    });
    return true;
  } catch {
    console.error(`Failed to send email notification for contact message #${msg.id}.`);
    return false;
  }
}
