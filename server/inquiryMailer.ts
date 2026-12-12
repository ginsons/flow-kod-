import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

export const PROJECT_DEPOSIT_EUR = 99;
export const DEFAULT_DEPOSIT_PAYMENT_URL =
  'https://checkout.revolut.com/pay/ac3b8bbe-6292-4bc4-8c35-0da62d838788';

export type PaymentStatus =
  | 'unpaid'
  | 'pending_verification'
  | 'paid'
  | 'abandoned_unpaid';

export interface SelectedAddonItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
}

export interface InquiryPayload {
  lang?: 'lv' | 'en' | 'ru';
  packageId: string;
  packageTitle: string;
  basePrice: number | null;
  selectedAddons: SelectedAddonItem[];
  estimatedTotal: number | null;
  contactName: string;
  companyName?: string;
  email: string;
  phone: string;
  websiteUrl?: string;
  industry: string;
  designStyle: string;
  timeline: string;
  projectDescription: string;
}

export interface AbandonedInquiryPayload {
  lang?: 'lv' | 'en' | 'ru';
  packageId?: string;
  packageTitle?: string;
  basePrice?: number | null;
  selectedAddons?: SelectedAddonItem[];
  estimatedTotal?: number | null;
  contactName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  websiteUrl?: string;
  industry?: string;
  designStyle?: string;
  timeline?: string;
  projectDescription?: string;
  reason?: string;
}

export interface InvoiceDetails {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  depositAmount: number;
  balanceOnDelivery: number | null;
  sellerName: string;
  sellerReg: string;
  sellerBank: string;
  sellerIban: string;
  paymentUrl: string;
}

export interface StoredInquiry extends InquiryPayload {
  referenceId: string;
  createdAt: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  transferReportedAt?: string;
  unpaidReminderSentAt?: string;
  invoice: InvoiceDetails;
}

export interface DispatchResult {
  ownerNotified: boolean;
  clientInvoiceSent: boolean;
}

const API_ERRORS = {
  lv: {
    name: 'Lūdzu, norādiet savu vārdu vai kontaktpersonu.',
    email: 'Lūdzu, ievadiet derīgu e-pasta adresi.',
    phone: 'Lūdzu, ievadiet derīgu tālruņa numuru.',
    pkg: 'Lūdzu, izvēlieties projekta bāzes risinājumu.',
  },
  en: {
    name: 'Please enter your full name.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number.',
    pkg: 'Please select a base package.',
  },
  ru: {
    name: 'Пожалуйста, укажите ваше имя.',
    email: 'Пожалуйста, введите корректный e-mail.',
    phone: 'Пожалуйста, введите корректный номер телефона.',
    pkg: 'Пожалуйста, выберите базовое решение.',
  },
} as const;

const STORE_FILE = path.join('/tmp', 'nordkods-inquiries-store.json');
const recentAbandonedDedupe = new Map<string, number>();

function getStore(): StoredInquiry[] {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as StoredInquiry[];
      }
    }
  } catch {
    // Ignore filesystem errors in read-only runtimes
  }
  return [];
}

function saveStore(items: StoredInquiry[]): void {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(items.slice(0, 100), null, 2), 'utf8');
  } catch {
    // Ignore filesystem errors in read-only runtimes
  }
}

export function upsertStoredInquiry(record: StoredInquiry): void {
  const items = getStore();
  const idx = items.findIndex((item) => item.referenceId === record.referenceId);
  if (idx >= 0) {
    items[idx] = record;
  } else {
    items.unshift(record);
  }
  saveStore(items);
}

export function findStoredInquiry(referenceId: string): StoredInquiry | undefined {
  return getStore().find((item) => item.referenceId === referenceId);
}

function getActionSecret(): string {
  const explicit = process.env.INVOICE_ACTION_SECRET?.trim();
  if (explicit) return explicit;
  const seed = [
    process.env.NOTIFY_EMAIL || '',
    process.env.RESEND_API_KEY || '',
    process.env.SMTP_USER || '',
    process.env.INVOICE_SELLER_IBAN || '',
    'nordkods-invoice-action-v1',
  ].join('|');
  return crypto.createHash('sha256').update(seed).digest('hex');
}

export function createActionSignature(referenceId: string, action: 'paid' | 'transfer'): string {
  return crypto
    .createHmac('sha256', getActionSecret())
    .update(`${action}:${referenceId}`)
    .digest('hex')
    .slice(0, 24);
}

export function verifyActionSignature(
  referenceId: string,
  action: 'paid' | 'transfer',
  sig: string
): boolean {
  if (!referenceId || !sig) return false;
  const expected = createActionSignature(referenceId, action);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(sig, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildMarkPaidUrl(referenceId: string, baseUrl?: string): string {
  const root = (baseUrl || process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (!root) return '';
  const sig = createActionSignature(referenceId, 'paid');
  return `${root}/api/mark-paid?ref=${encodeURIComponent(referenceId)}&sig=${encodeURIComponent(sig)}`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${d}.${m}.${y}`;
}

function getFollowupMailtoHref(params: {
  email: string;
  contactName: string;
  invoiceNumber?: string;
  packageTitle: string;
  lang: 'lv' | 'en' | 'ru';
  isAbandoned?: boolean;
}): string {
  if (!params.email) return '';

  const copy = {
    lv: {
      subject: params.isAbandoned
        ? `Par jūsu iesākto mājaslapas pieteikumu (${params.packageTitle})`
        : `Par rēķinu ${params.invoiceNumber || ''} — ${params.packageTitle}`,
      body: params.isAbandoned
        ? `Labdien, ${params.contactName}!\n\nPamanījām, ka mūsu mājaslapā sākāt aizpildīt projekta pieteikuma anketu (${params.packageTitle}), taču tā palika nepabeigta.\n\nVai radās kādi jautājumi par cenu, termiņu vai funkcionalitāti? Labprāt palīdzēsim pielāgot risinājumu jūsu budžetam.\n\nAr cieņu,\nKodsflow`
        : `Labdien, ${params.contactName}!\n\nNosūtījām jums €${PROJECT_DEPOSIT_EUR} projekta uzsākšanas avansa rēķinu ${params.invoiceNumber || ''} (${params.packageTitle}), taču redzam, ka maksājums vēl nav saņemts.\n\nVai palika kādi neskaidri jautājumi, vai arī pārdomājāt par projekta detaļām? Labprāt visu pārrunāsim un pielāgosim.\n\nAr cieņu,\nKodsflow`,
    },
    en: {
      subject: params.isAbandoned
        ? `Regarding your project inquiry (${params.packageTitle})`
        : `Following up on invoice ${params.invoiceNumber || ''} — ${params.packageTitle}`,
      body: params.isAbandoned
        ? `Hello ${params.contactName},\n\nWe noticed you started configuring a project (${params.packageTitle}) on our website but didn't finish submitting.\n\nDid you have any questions about pricing, timeline, or scope? We would be happy to help.\n\nBest regards,\nKodsflow`
        : `Hello ${params.contactName},\n\nWe sent your €${PROJECT_DEPOSIT_EUR} kickoff invoice ${params.invoiceNumber || ''} (${params.packageTitle}), and noticed it is still awaiting payment.\n\nDo you have any questions or would you like to adjust anything in the scope?\n\nBest regards,\nKodsflow`,
    },
    ru: {
      subject: params.isAbandoned
        ? `По поводу вашей заявки на сайт (${params.packageTitle})`
        : `По счёту ${params.invoiceNumber || ''} — ${params.packageTitle}`,
      body: params.isAbandoned
        ? `Здравствуйте, ${params.contactName}!\n\nМы заметили, что вы начали заполнять анкету проекта (${params.packageTitle}), но не завершили отправку.\n\nВозникли вопросы по стоимости или срокам? Будем рады подсказать и адаптировать решение.\n\nС уважением,\nKodsflow`
        : `Здравствуйте, ${params.contactName}!\n\nМы отправили вам авансовый счёт €${PROJECT_DEPOSIT_EUR} (${params.invoiceNumber || ''}) по проекту ${params.packageTitle}, но оплата пока не поступила.\n\nПодскажите, пожалуйста, остались ли вопросы или изменились планы?\n\nС уважением,\nKodsflow`,
    },
  }[params.lang];

  return `mailto:${encodeURIComponent(params.email)}?subject=${encodeURIComponent(
    copy.subject
  )}&body=${encodeURIComponent(copy.body)}`;
}

export function validateAndBuildInquiry(
  body: Partial<InquiryPayload> & { companyFaxHp?: string }
): { ok: true; record: StoredInquiry } | { ok: false; error: string } {
  const lang = body.lang === 'en' || body.lang === 'ru' ? body.lang : 'lv';
  const errs = API_ERRORS[lang];

  if (body.companyFaxHp && body.companyFaxHp.trim().length > 0) {
    return { ok: false, error: errs.name };
  }

  if (!body.contactName || body.contactName.trim().length < 2) {
    return { ok: false, error: errs.name };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!body.email || !emailRegex.test(body.email.trim())) {
    return { ok: false, error: errs.email };
  }

  if (!body.phone || body.phone.trim().replace(/\D/g, '').length < 7) {
    return { ok: false, error: errs.phone };
  }

  if (!body.packageId || !body.packageTitle) {
    return { ok: false, error: errs.pkg };
  }

  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const referenceId = `KF-2026-${randomCode}`;
  const invoiceNumber = `REK-2026-${randomCode}`;
  const now = new Date();
  const dueDays = Math.max(1, Number(process.env.INVOICE_DUE_DAYS || '3') || 3);
  const due = new Date(now.getTime() + dueDays * 24 * 60 * 60 * 1000);

  const estimatedTotal = body.estimatedTotal ?? null;
  const depositAmount = PROJECT_DEPOSIT_EUR;
  const balanceOnDelivery =
    estimatedTotal !== null ? Math.max(0, estimatedTotal - depositAmount) : null;

  const record: StoredInquiry = {
    lang,
    referenceId,
    createdAt: now.toISOString(),
    paymentStatus: 'unpaid',
    packageId: body.packageId,
    packageTitle: body.packageTitle,
    basePrice: body.basePrice ?? null,
    selectedAddons: Array.isArray(body.selectedAddons) ? body.selectedAddons : [],
    estimatedTotal,
    contactName: body.contactName.trim(),
    companyName: body.companyName?.trim() || '',
    email: body.email.trim(),
    phone: body.phone.trim(),
    websiteUrl: body.websiteUrl?.trim() || '',
    industry: body.industry || 'Cita nozare',
    designStyle: body.designStyle || 'Moderns minimālisms',
    timeline: body.timeline || 'Standarta',
    projectDescription: body.projectDescription?.trim() || '',
    invoice: {
      invoiceNumber,
      issueDate: formatDateYmd(now),
      dueDate: formatDateYmd(due),
      depositAmount,
      balanceOnDelivery,
      sellerName: process.env.INVOICE_SELLER_NAME?.trim() || 'Kodsflow',
      sellerReg: process.env.INVOICE_SELLER_REG?.trim() || '',
      sellerBank: process.env.INVOICE_SELLER_BANK?.trim() || '',
      sellerIban: process.env.INVOICE_SELLER_IBAN?.trim() || '',
      paymentUrl:
        process.env.DEPOSIT_PAYMENT_URL?.trim() || DEFAULT_DEPOSIT_PAYMENT_URL,
    },
  };

  return { ok: true, record };
}

function formatOwnerEmailContent(record: StoredInquiry, markPaidUrl?: string) {
  const totalText =
    record.estimatedTotal !== null ? `€${record.estimatedTotal}` : 'Pēc vienošanās';
  const baseText =
    record.basePrice !== null ? `€${record.basePrice}` : 'Pēc vienošanās';
  const balanceText =
    record.invoice.balanceOnDelivery !== null
      ? `€${record.invoice.balanceOnDelivery}`
      : 'Pēc tāmes apstiprināšanas';

  const lang = record.lang === 'en' || record.lang === 'ru' ? record.lang : 'lv';
  const followupMailto = getFollowupMailtoHref({
    email: record.email,
    contactName: record.contactName,
    invoiceNumber: record.invoice.invoiceNumber,
    packageTitle: record.packageTitle,
    lang,
  });

  const subject = `[NEAPMAKSĀTS · Gaida €${record.invoice.depositAmount}] Jauns pasūtījums ${record.referenceId} (${record.invoice.invoiceNumber}) — ${record.contactName} (${totalText})`;

  const addonsText =
    record.selectedAddons.length > 0
      ? record.selectedAddons
          .map(
            (a) =>
              `  - ${a.title}${a.quantity > 1 ? ` × ${a.quantity}` : ''}: + €${
                a.price * a.quantity
              }`
          )
          .join('\n')
      : '  - Nav izvēlēti papildu moduļi';

  const text = [
    `STATUSS: NEAPMAKSĀTS (Gaida €${record.invoice.depositAmount} uzsākšanas avansu)`,
    `Pasūtījums: ${record.referenceId} | Rēķins: ${record.invoice.invoiceNumber}`,
    `Saņemts: ${record.createdAt}`,
    ``,
    `KLIENTA KONTAKTI`,
    `Vārds: ${record.contactName}`,
    record.companyName ? `Uzņēmums: ${record.companyName}` : null,
    `E-pasts: ${record.email}`,
    `Tālrunis: ${record.phone}`,
    record.websiteUrl ? `Esošā vietne: ${record.websiteUrl}` : null,
    ``,
    `PROJEKTA APJOMS UN APMAKSAS SADALĪJUMS`,
    `Bāzes pakete: ${record.packageTitle} (${baseText})`,
    `Papildu moduļi:`,
    addonsText,
    `Kopējā prognozētā tāme: ${totalText}`,
    `Projekta uzsākšanas maksa (avanss): €${record.invoice.depositAmount} [NEAPMAKSĀTS]`,
    `Atlikums pie nodošanas: ${balanceText}`,
    ``,
    `DETAĻAS`,
    `Nozare: ${record.industry}`,
    `Dizaina virziens: ${record.designStyle}`,
    `Termiņš: ${record.timeline}`,
    `Valoda (anketā): ${lang.toUpperCase()}`,
    ``,
    `APRAKSTS:`,
    record.projectDescription || '-',
    markPaidUrl ? `\nAtzīmēt kā apmaksātu (pēc naudas saņemšanas): ${markPaidUrl}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const addonsHtml =
    record.selectedAddons.length > 0
      ? record.selectedAddons
          .map(
            (a) =>
              `<tr>
                <td style="padding:6px 0;border-bottom:1px solid #E4E7EC;color:#334155;">${escapeHtml(
                  a.title
                )}${a.quantity > 1 ? ` × ${a.quantity}` : ''}</td>
                <td style="padding:6px 0;border-bottom:1px solid #E4E7EC;text-align:right;font-family:monospace;color:#0F172A;">+ €${
                  a.price * a.quantity
                }</td>
              </tr>`
          )
          .join('')
      : `<tr><td colspan="2" style="padding:6px 0;color:#64748B;">Nav izvēlēti papildu moduļi</td></tr>`;

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#F7F8FA;color:#0F172A;">
    <div style="background:#FFFFFF;border:1px solid #E4E7EC;border-radius:12px;padding:24px;">
      <div style="background:#FEF3C7;border:1px solid #F59E0B;border-radius:8px;padding:12px 14px;margin-bottom:16px;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#92400E;">STATUSS: NEAPMAKSĀTS · Gaida €${record.invoice.depositAmount} uzsākšanas avansu</p>
        <p style="margin:4px 0 0;font-size:12px;color:#78350F;">Ja klients neapmaksās rēķinu, vari uzreiz sazināties vai sagaidīt automātisko atgādinājumu.</p>
      </div>

      <p style="margin:0 0 6px;font-size:12px;color:#1D4ED8;font-weight:600;">PASŪTĪJUMS · ${escapeHtml(
        record.referenceId
      )} · RĒĶINS ${escapeHtml(record.invoice.invoiceNumber)}</p>
      <h2 style="margin:0 0 18px;font-size:20px;color:#0F172A;">${escapeHtml(
        record.contactName
      )}${record.companyName ? ` (${escapeHtml(record.companyName)})` : ''}</h2>

      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
        <tr><td style="padding:5px 0;color:#64748B;width:150px;">E-pasts</td><td style="padding:5px 0;"><a href="mailto:${escapeHtml(
          record.email
        )}" style="color:#1D4ED8;">${escapeHtml(record.email)}</a></td></tr>
        <tr><td style="padding:5px 0;color:#64748B;">Tālrunis</td><td style="padding:5px 0;"><a href="tel:${escapeHtml(
          record.phone.replace(/\s+/g, '')
        )}" style="color:#0F172A;font-weight:600;text-decoration:none;">${escapeHtml(
          record.phone
        )}</a></td></tr>
        ${
          record.websiteUrl
            ? `<tr><td style="padding:5px 0;color:#64748B;">Esošā vietne</td><td style="padding:5px 0;">${escapeHtml(
                record.websiteUrl
              )}</td></tr>`
            : ''
        }
        <tr><td style="padding:5px 0;color:#64748B;">Nozare</td><td style="padding:5px 0;">${escapeHtml(
          record.industry
        )}</td></tr>
        <tr><td style="padding:5px 0;color:#64748B;">Dizaina stils</td><td style="padding:5px 0;">${escapeHtml(
          record.designStyle
        )}</td></tr>
        <tr><td style="padding:5px 0;color:#64748B;">Termiņš</td><td style="padding:5px 0;">${escapeHtml(
          record.timeline
        )}</td></tr>
      </table>

      <div style="background:#F7F8FA;border:1px solid #E4E7EC;border-radius:8px;padding:16px;margin-bottom:20px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:6px 0;border-bottom:1px solid #E4E7EC;font-weight:600;">${escapeHtml(
              record.packageTitle
            )}</td>
            <td style="padding:6px 0;border-bottom:1px solid #E4E7EC;text-align:right;font-family:monospace;font-weight:600;">${baseText}</td>
          </tr>
          ${addonsHtml}
          <tr>
            <td style="padding:10px 0 4px;font-weight:700;">Kopējā tāme</td>
            <td style="padding:10px 0 4px;text-align:right;font-family:monospace;font-weight:700;">${totalText}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#B45309;font-weight:700;">Uzsākšanas maksa (NEAPMAKSĀTS)</td>
            <td style="padding:4px 0;text-align:right;font-family:monospace;font-weight:700;color:#B45309;">€${
              record.invoice.depositAmount
            }</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#475467;">Atlikums pie nodošanas</td>
            <td style="padding:4px 0;text-align:right;font-family:monospace;color:#0F172A;">${balanceText}</td>
          </tr>
        </table>
      </div>

      <div style="margin-bottom:20px;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#64748B;">PROJEKTA APRAKSTS</p>
        <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;white-space:pre-wrap;">${escapeHtml(
          record.projectDescription
        )}</p>
      </div>

      <div style="border-top:1px solid #E4E7EC;padding-top:16px;">
        ${
          followupMailto
            ? `<a href="${escapeHtml(
                followupMailto
              )}" style="display:inline-block;margin-right:8px;margin-bottom:8px;padding:10px 16px;background:#1D4ED8;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">Uzrakstīt klientam par apmaksu</a>`
            : ''
        }
        ${
          markPaidUrl
            ? `<a href="${escapeHtml(
                markPaidUrl
              )}" style="display:inline-block;margin-bottom:8px;padding:10px 16px;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">Atzīmēt kā APMAKSĀTU (€${record.invoice.depositAmount})</a>`
            : ''
        }
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

function formatOwnerUnpaidReminderEmail(record: StoredInquiry, markPaidUrl?: string) {
  const lang = record.lang === 'en' || record.lang === 'ru' ? record.lang : 'lv';
  const totalText =
    record.estimatedTotal !== null ? `€${record.estimatedTotal}` : 'Pēc vienošanās';
  const followupMailto = getFollowupMailtoHref({
    email: record.email,
    contactName: record.contactName,
    invoiceNumber: record.invoice.invoiceNumber,
    packageTitle: record.packageTitle,
    lang,
  });

  const subject = `[NEAPMAKSĀTS — Sazināties] ${record.contactName} nav apmaksājis €${record.invoice.depositAmount} (${record.invoice.invoiceNumber})`;

  const text = [
    `ATGĀDINĀJUMS: RĒĶINS JOPROJĀM NAV APMAKSĀTS`,
    ``,
    `Klients ${record.contactName}${record.companyName ? ` (${record.companyName})` : ''} aizpildīja anketu un saņēma €${record.invoice.depositAmount} avansa rēķinu ${record.invoice.invoiceNumber}, taču maksājums vēl nav atzīmēts kā saņemts.`,
    ``,
    `Projekts: ${record.packageTitle} (Kopējā tāme: ${totalText})`,
    `E-pasts: ${record.email}`,
    `Tālrunis: ${record.phone}`,
    `Iesniegts: ${record.createdAt}`,
    ``,
    `Ieteikums: Sazinies vai pajautā, vai radās tehniski jautājumi un vai nepieciešams pielāgot piedāvājumu.`,
    markPaidUrl ? `\nJa €${record.invoice.depositAmount} jau ir ienākuši kontā, atzīmē kā apmaksātu: ${markPaidUrl}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#F7F8FA;color:#0F172A;">
    <div style="background:#FFFFFF;border:1px solid #F59E0B;border-radius:12px;padding:24px;">
      <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#B45309;">NEAPMAKSĀTS PASŪTĪJUMS · ${escapeHtml(
        record.invoice.invoiceNumber
      )}</p>
      <h2 style="margin:0 0 12px;font-size:20px;color:#0F172A;">${escapeHtml(
        record.contactName
      )} vēl nav apmaksājis €${record.invoice.depositAmount} avansu</h2>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475467;">
        Klients aizpildīja projekta anketu (<strong>${escapeHtml(
          record.packageTitle
        )}</strong>, tāme <strong>${escapeHtml(
    totalText
  )}</strong>), bet apmaksa nav veikta. Varat sazināties, lai noskaidrotu, vai palika kādi jautājumi vai pārdomāja.
      </p>

      <div style="background:#F7F8FA;border:1px solid #E4E7EC;border-radius:8px;padding:14px;margin-bottom:18px;font-size:14px;">
        <p style="margin:0 0 6px;"><strong>E-pasts:</strong> <a href="mailto:${escapeHtml(
          record.email
        )}" style="color:#1D4ED8;">${escapeHtml(record.email)}</a></p>
        <p style="margin:0 0 6px;"><strong>Tālrunis:</strong> <a href="tel:${escapeHtml(
          record.phone.replace(/\s+/g, '')
        )}" style="color:#0F172A;text-decoration:none;">${escapeHtml(record.phone)}</a></p>
        <p style="margin:0;"><strong>Apraksts:</strong> ${escapeHtml(
          record.projectDescription || '-'
        )}</p>
      </div>

      <div>
        ${
          followupMailto
            ? `<a href="${escapeHtml(
                followupMailto
              )}" style="display:inline-block;margin-right:8px;margin-bottom:8px;padding:11px 18px;background:#1D4ED8;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">Nosūtīt klientam e-pastu (gatava ziņa)</a>`
            : ''
        }
        ${
          markPaidUrl
            ? `<a href="${escapeHtml(
                markPaidUrl
              )}" style="display:inline-block;margin-bottom:8px;padding:11px 18px;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">Jau apmaksāts — apturēt atgādinājumus</a>`
            : ''
        }
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

function formatOwnerAbandonedDraftEmail(draft: AbandonedInquiryPayload) {
  const lang = draft.lang === 'en' || draft.lang === 'ru' ? draft.lang : 'lv';
  const contactName = (draft.contactName || 'Klients').trim();
  const packageTitle = draft.packageTitle || 'Nav norādīts';
  const totalText =
    typeof draft.estimatedTotal === 'number' ? `€${draft.estimatedTotal}` : 'Pēc vienošanās';
  const addons = Array.isArray(draft.selectedAddons) ? draft.selectedAddons : [];
  const followupMailto = getFollowupMailtoHref({
    email: draft.email?.trim() || '',
    contactName,
    packageTitle,
    lang,
    isAbandoned: true,
  });

  const subject = `[NEAPMAKSĀTS · Nepabeigta anketa] ${contactName} aizpildīja datus (${totalText}), bet nenosūtīja`;

  const addonsText =
    addons.length > 0
      ? addons
          .map(
            (a) =>
              `  - ${a.title}${a.quantity > 1 ? ` × ${a.quantity}` : ''}: + €${
                a.price * a.quantity
              }`
          )
          .join('\n')
      : '  - Nav izvēlēti papildu moduļi';

  const text = [
    `STATUSS: NEAPMAKSĀTS · NEPABEIGTA ANKETA`,
    `Klients ievadīja kontaktinformāciju konfiguratorā, bet pameta lapu pirms pasūtījuma pabeigšanas vai apmaksas.`,
    ``,
    `KLIENTA KONTAKTI`,
    `Vārds: ${contactName}`,
    draft.companyName ? `Uzņēmums: ${draft.companyName}` : null,
    draft.email ? `E-pasts: ${draft.email}` : null,
    draft.phone ? `Tālrunis: ${draft.phone}` : null,
    draft.websiteUrl ? `Esošā vietne: ${draft.websiteUrl}` : null,
    ``,
    `IZVĒLĒTAIS PROJEKTS`,
    `Pakete: ${packageTitle}`,
    `Papildu moduļi:`,
    addonsText,
    `Prognozētā tāme: ${totalText}`,
    draft.projectDescription ? `Apraksts: ${draft.projectDescription}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#F7F8FA;color:#0F172A;">
    <div style="background:#FFFFFF;border:1px solid #FCA5A5;border-radius:12px;padding:24px;">
      <div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:8px;padding:12px 14px;margin-bottom:16px;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#991B1B;">STATUSS: NEAPMAKSĀTS · NEPABEIGTA ANKETA</p>
        <p style="margin:4px 0 0;font-size:12px;color:#7F1D1D;">Klients aizpildīja anketas kontaktus, bet aizvēra lapu pirms pasūtījuma pabeigšanas / €${PROJECT_DEPOSIT_EUR} apmaksas.</p>
      </div>

      <h2 style="margin:0 0 14px;font-size:20px;color:#0F172A;">${escapeHtml(contactName)}${
    draft.companyName ? ` (${escapeHtml(draft.companyName)})` : ''
  }</h2>

      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
        ${
          draft.email
            ? `<tr><td style="padding:5px 0;color:#64748B;width:140px;">E-pasts</td><td style="padding:5px 0;"><a href="mailto:${escapeHtml(
                draft.email
              )}" style="color:#1D4ED8;">${escapeHtml(draft.email)}</a></td></tr>`
            : ''
        }
        ${
          draft.phone
            ? `<tr><td style="padding:5px 0;color:#64748B;">Tālrunis</td><td style="padding:5px 0;"><a href="tel:${escapeHtml(
                draft.phone.replace(/\s+/g, '')
              )}" style="color:#0F172A;font-weight:600;text-decoration:none;">${escapeHtml(
                draft.phone
              )}</a></td></tr>`
            : ''
        }
        <tr><td style="padding:5px 0;color:#64748B;">Pakete</td><td style="padding:5px 0;font-weight:600;">${escapeHtml(
          packageTitle
        )} (${escapeHtml(totalText)})</td></tr>
        ${
          addons.length > 0
            ? `<tr><td style="padding:5px 0;color:#64748B;">Moduļi</td><td style="padding:5px 0;">${addons
                .map((a) => escapeHtml(a.title))
                .join(', ')}</td></tr>`
            : ''
        }
      </table>

      ${
        draft.projectDescription
          ? `<div style="background:#F7F8FA;border:1px solid #E4E7EC;border-radius:8px;padding:12px;margin-bottom:18px;font-size:13px;color:#334155;">
              <strong>Ievadītais apraksts:</strong><br/>${escapeHtml(draft.projectDescription)}
            </div>`
          : ''
      }

      ${
        followupMailto
          ? `<a href="${escapeHtml(
              followupMailto
            )}" style="display:inline-block;padding:11px 18px;background:#1D4ED8;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">Sazināties ar klientu par nepabeigto pieteikumu</a>`
          : ''
      }
    </div>
  </div>`;

  return { subject, text, html };
}

function formatOwnerTransferReportedEmail(record: StoredInquiry, markPaidUrl?: string) {
  const subject = `[PĀRSKAITĪJUMS VEIKTS — Pārbaudīt €${record.invoice.depositAmount}] ${record.invoice.invoiceNumber} — ${record.contactName}`;
  const text = [
    `Klients ${record.contactName} (${record.email}, ${record.phone}) nupat apstiprināja, ka ir veicis €${record.invoice.depositAmount} pārskaitījumu par rēķinu ${record.invoice.invoiceNumber}.`,
    `Lūdzu, pārbaudiet bankas kontu.`,
    markPaidUrl ? `\nKad nauda redzama kontā, atzīmēt kā apmaksātu: ${markPaidUrl}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#F7F8FA;color:#0F172A;">
    <div style="background:#FFFFFF;border:1px solid #93C5FD;border-radius:12px;padding:24px;">
      <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#1D4ED8;">KLIENTA APSTIPRINĀJUMS · ${escapeHtml(
        record.invoice.invoiceNumber
      )}</p>
      <h2 style="margin:0 0 12px;font-size:20px;">${escapeHtml(
        record.contactName
      )} atzīmēja, ka veicis €${record.invoice.depositAmount} pārskaitījumu</h2>
      <p style="margin:0 0 16px;font-size:14px;color:#475467;">Pārbaudiet kontu un apstipriniet maksājumu. Automātiskais neapmaksātā rēķina atgādinājums ir pauzēts.</p>
      <p style="margin:0 0 16px;font-size:14px;"><strong>E-pasts:</strong> ${escapeHtml(
        record.email
      )} · <strong>Tālrunis:</strong> ${escapeHtml(record.phone)}</p>
      ${
        markPaidUrl
          ? `<a href="${escapeHtml(
              markPaidUrl
            )}" style="display:inline-block;padding:11px 18px;background:#15803D;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;">Apstiprināt: €${record.invoice.depositAmount} ir kontā (APMAKSĀTS)</a>`
          : ''
      }
    </div>
  </div>`;

  return { subject, text, html };
}

function formatClientInvoiceEmailContent(record: StoredInquiry) {
  const lang = record.lang === 'en' || record.lang === 'ru' ? record.lang : 'lv';
  const inv = record.invoice;
  const totalText =
    record.estimatedTotal !== null
      ? `€${record.estimatedTotal}`
      : lang === 'en'
      ? 'By agreement'
      : lang === 'ru'
      ? 'По договорённости'
      : 'Pēc vienošanās';
  const balanceText =
    inv.balanceOnDelivery !== null
      ? `€${inv.balanceOnDelivery}`
      : lang === 'en'
      ? 'After scope sign-off'
      : lang === 'ru'
      ? 'После согласования сметы'
      : 'Pēc tāmes saskaņošanas';

  const copy = {
    lv: {
      subject: `Jūsu projekta apstiprinājums un €${inv.depositAmount} uzsākšanas rēķins (${inv.invoiceNumber})`,
      greeting: `Labdien, ${record.contactName}!`,
      intro: `Paldies par pieteikumu studijā ${inv.sellerName}. Jūsu pasūtījums (${record.referenceId}) ir reģistrēts, un mūsu komanda jau sāk tā izskatīšanu — sazināsimies ar jums tuvākajā laikā.`,
      invTitle: `AVANSA RĒĶINS Nr. ${inv.invoiceNumber}`,
      issueLabel: 'Izrakstīts:',
      dueLabel: 'Apmaksas termiņš:',
      packageLabel: 'Projekts:',
      totalLabel: 'Kopējā projekta tāme:',
      depositLabel: 'Projekta uzsākšanas maksa (apmaksai tagad):',
      balanceLabel: 'Atlikums pie gatava projekta nodošanas:',
      bankHeading: 'Rekvizīti apmaksai ar pārskaitījumu',
      receiverLabel: 'Saņēmējs:',
      regLabel: 'Reģ. nr.:',
      bankLabel: 'Banka:',
      ibanLabel: 'Konts (IBAN):',
      purposeLabel: 'Maksājuma mērķis:',
      purposeVal: `Projekta uzsākšana ${inv.invoiceNumber} (${record.referenceId})`,
      pendingBank: 'Precīzi bankas rekvizīti vai apmaksas saite tiks nosūtīta saziņas laikā.',
      payCardBtn: `Apmaksāt €${inv.depositAmount} uzreiz tiešsaistē`,
      outro: 'Ja jums ir papildu jautājumi vai faili, vienkārši atbildiet uz šo e-pastu.',
    },
    en: {
      subject: `Project confirmation & €${inv.depositAmount} kickoff invoice (${inv.invoiceNumber})`,
      greeting: `Hello, ${record.contactName}!`,
      intro: `Thank you for submitting your project brief to ${inv.sellerName}. Your order (${record.referenceId}) is registered and our team will contact you shortly.`,
      invTitle: `ADVANCE INVOICE No. ${inv.invoiceNumber}`,
      issueLabel: 'Issued:',
      dueLabel: 'Due date:',
      packageLabel: 'Project:',
      totalLabel: 'Estimated total:',
      depositLabel: 'Project kickoff deposit (due now):',
      balanceLabel: 'Remaining balance upon delivery:',
      bankHeading: 'Bank Transfer Details',
      receiverLabel: 'Recipient:',
      regLabel: 'Reg. No.:',
      bankLabel: 'Bank:',
      ibanLabel: 'IBAN:',
      purposeLabel: 'Payment reference:',
      purposeVal: `Project kickoff ${inv.invoiceNumber} (${record.referenceId})`,
      pendingBank: 'Exact bank details or payment link will be shared during our kickoff message.',
      payCardBtn: `Pay €${inv.depositAmount} deposit online`,
      outro: 'If you have any additional questions or files, simply reply to this email.',
    },
    ru: {
      subject: `Подтверждение заявки и счёт на запуск €${inv.depositAmount} (${inv.invoiceNumber})`,
      greeting: `Здравствуйте, ${record.contactName}!`,
      intro: `Спасибо за заявку в студию ${inv.sellerName}. Ваш заказ (${record.referenceId}) зарегистрирован, и мы свяжемся с вами в ближайшее время.`,
      invTitle: `АВАНСОВЫЙ СЧЁТ № ${inv.invoiceNumber}`,
      issueLabel: 'Выставлен:',
      dueLabel: 'Срок оплаты:',
      packageLabel: 'Проект:',
      totalLabel: 'Общая смета проекта:',
      depositLabel: 'Плата за запуск проекта (к оплате сейчас):',
      balanceLabel: 'Остаток при сдаче готового проекта:',
      bankHeading: 'Реквизиты для банковского перевода',
      receiverLabel: 'Получатель:',
      regLabel: 'Рег. №:',
      bankLabel: 'Банк:',
      ibanLabel: 'Счёт (IBAN):',
      purposeLabel: 'Назначение платежа:',
      purposeVal: `Запуск проекта ${inv.invoiceNumber} (${record.referenceId})`,
      pendingBank: 'Точные банковские реквизиты или ссылка на оплату будут отправлены в первом сообщении.',
      payCardBtn: `Оплатить €${inv.depositAmount} онлайн сейчас`,
      outro: 'Если у вас есть вопросы или дополнительные материалы, просто ответьте на это письмо.',
    },
  }[lang];

  const text = [
    copy.greeting,
    '',
    copy.intro,
    '',
    copy.invTitle,
    `${copy.issueLabel} ${inv.issueDate} | ${copy.dueLabel} ${inv.dueDate}`,
    `${copy.packageLabel} ${record.packageTitle}`,
    `${copy.totalLabel} ${totalText}`,
    `${copy.depositLabel} €${inv.depositAmount}.00`,
    `${copy.balanceLabel} ${balanceText}`,
    '',
    copy.bankHeading,
    `${copy.receiverLabel} ${inv.sellerName}`,
    inv.sellerReg ? `${copy.regLabel} ${inv.sellerReg}` : null,
    inv.sellerBank ? `${copy.bankLabel} ${inv.sellerBank}` : null,
    inv.sellerIban ? `${copy.ibanLabel} ${inv.sellerIban}` : copy.pendingBank,
    `${copy.purposeLabel} ${copy.purposeVal}`,
    inv.paymentUrl ? `${copy.payCardBtn}: ${inv.paymentUrl}` : null,
    '',
    copy.outro,
  ]
    .filter((x) => x !== null)
    .join('\n');

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#F7F8FA;color:#0F172A;">
    <div style="background:#FFFFFF;border:1px solid #E4E7EC;border-radius:12px;padding:28px;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#1D4ED8;">${escapeHtml(
        inv.sellerName
      )} · ${escapeHtml(record.referenceId)}</p>
      <h2 style="margin:0 0 12px;font-size:20px;color:#0F172A;">${escapeHtml(copy.greeting)}</h2>
      <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#475467;">${escapeHtml(
        copy.intro
      )}</p>

      <div style="background:#F7F8FA;border:1px solid #E4E7EC;border-radius:10px;padding:20px;margin-bottom:22px;">
        <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#0F172A;">${escapeHtml(
          copy.invTitle
        )}</p>
        <p style="margin:0 0 14px;font-size:12px;color:#64748B;">${escapeHtml(
          copy.issueLabel
        )} ${escapeHtml(inv.issueDate)} · ${escapeHtml(copy.dueLabel)} ${escapeHtml(
    inv.dueDate
  )}</p>

        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:7px 0;border-bottom:1px solid #E4E7EC;color:#475467;">${escapeHtml(
              copy.packageLabel
            )}</td>
            <td style="padding:7px 0;border-bottom:1px solid #E4E7EC;text-align:right;font-weight:600;color:#0F172A;">${escapeHtml(
              record.packageTitle
            )}</td>
          </tr>
          <tr>
            <td style="padding:7px 0;border-bottom:1px solid #E4E7EC;color:#475467;">${escapeHtml(
              copy.totalLabel
            )}</td>
            <td style="padding:7px 0;border-bottom:1px solid #E4E7EC;text-align:right;font-family:monospace;font-weight:600;color:#0F172A;">${escapeHtml(
              totalText
            )}</td>
          </tr>
          <tr>
            <td style="padding:10px 0 6px;font-weight:700;color:#1D4ED8;">${escapeHtml(
              copy.depositLabel
            )}</td>
            <td style="padding:10px 0 6px;text-align:right;font-family:monospace;font-size:18px;font-weight:700;color:#1D4ED8;">€${
              inv.depositAmount
            }.00</td>
          </tr>
          <tr>
            <td style="padding:4px 0 0;color:#475467;">${escapeHtml(copy.balanceLabel)}</td>
            <td style="padding:4px 0 0;text-align:right;font-family:monospace;color:#0F172A;">${escapeHtml(
              balanceText
            )}</td>
          </tr>
        </table>
      </div>

      ${
        inv.paymentUrl
          ? `<div style="margin-bottom:20px;">
              <a href="${escapeHtml(
                inv.paymentUrl
              )}" style="display:inline-block;padding:12px 20px;background:#1D4ED8;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;border-radius:8px;">${escapeHtml(
              copy.payCardBtn
            )}</a>
            </div>`
          : ''
      }

      <div style="border-top:1px solid #E4E7EC;padding-top:16px;margin-bottom:18px;font-size:13px;color:#334155;line-height:1.6;">
        <p style="margin:0 0 6px;font-weight:600;color:#0F172A;">${escapeHtml(copy.bankHeading)}</p>
        <p style="margin:0;">${escapeHtml(copy.receiverLabel)} <strong>${escapeHtml(
    inv.sellerName
  )}</strong></p>
        ${inv.sellerReg ? `<p style="margin:0;">${escapeHtml(copy.regLabel)} ${escapeHtml(inv.sellerReg)}</p>` : ''}
        ${inv.sellerBank ? `<p style="margin:0;">${escapeHtml(copy.bankLabel)} ${escapeHtml(inv.sellerBank)}</p>` : ''}
        ${
          inv.sellerIban
            ? `<p style="margin:0;">${escapeHtml(copy.ibanLabel)} <span style="font-family:monospace;font-weight:600;">${escapeHtml(
                inv.sellerIban
              )}</span></p>`
            : `<p style="margin:4px 0 0;color:#64748B;">${escapeHtml(copy.pendingBank)}</p>`
        }
        <p style="margin:4px 0 0;">${escapeHtml(copy.purposeLabel)} <strong>${escapeHtml(
    copy.purposeVal
  )}</strong></p>
      </div>

      <p style="margin:0;font-size:13px;color:#64748B;">${escapeHtml(copy.outro)}</p>
    </div>
  </div>`;

  return { subject: copy.subject, text, html };
}

function getOwnerNotifyEmail(): string {
  return process.env.NOTIFY_EMAIL?.trim() || 'ginsons767@gmail.com';
}

function getBrevoApiKey(): string | undefined {
  const explicit = (
    process.env.BREVO_API_KEY ||
    process.env.BREVO_KEY ||
    process.env.SENDINBLUE_API_KEY ||
    process.env.VITE_BREVO_API_KEY
  )?.trim();
  if (explicit) return explicit;

  const autoDetected = Object.values(process.env).find(
    (val) => typeof val === 'string' && val.trim().startsWith('xkeysib-')
  );
  return autoDetected?.trim();
}

function getResendApiKey(): string | undefined {
  const explicit = (
    process.env.RESEND_API_KEY ||
    process.env.VITE_RESEND_API_KEY
  )?.trim();
  if (explicit) return explicit;

  const autoDetected = Object.values(process.env).find(
    (val) => typeof val === 'string' && val.trim().startsWith('re_')
  );
  return autoDetected?.trim();
}

export function getEmailProviderStatus(): {
  configured: boolean;
  provider: 'brevo' | 'resend' | 'smtp' | 'web3forms' | 'none';
} {
  if (getBrevoApiKey()) return { configured: true, provider: 'brevo' };
  if (getResendApiKey()) return { configured: true, provider: 'resend' };
  if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) {
    return { configured: true, provider: 'smtp' };
  }
  if (process.env.WEB3FORMS_ACCESS_KEY?.trim()) {
    return { configured: true, provider: 'web3forms' };
  }
  return { configured: false, provider: 'none' };
}

async function sendEmailMessage(params: {
  to: string;
  replyTo?: string;
  fromName?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  // Option 1: Brevo Transactional Email API (sends to both owner & external clients using your verified Brevo sender email)
  const brevoKey = getBrevoApiKey();
  if (brevoKey) {
    const senderEmail =
      process.env.BREVO_SENDER_EMAIL?.trim() || getOwnerNotifyEmail();
    const senderName =
      params.fromName || process.env.INVOICE_SELLER_NAME?.trim() || 'Kodsflow';

    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: params.to }],
          ...(params.replyTo ? { replyTo: { email: params.replyTo } } : {}),
          subject: params.subject,
          htmlContent: params.html,
          textContent: params.text,
        }),
      });
      if (res.ok) {
        return true;
      }
      console.warn('[Brevo] Delivery failed:', await res.text());
    } catch (err) {
      console.error('[Brevo] Error:', err);
    }
  }

  // Option 2: Resend API
  const resendKey = getResendApiKey();
  if (resendKey) {
    const fromAddr = process.env.RESEND_FROM?.trim() || 'Kodsflow <onboarding@resend.dev>';
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [params.to],
          ...(params.replyTo ? { reply_to: params.replyTo } : {}),
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });
      if (res.ok) {
        return true;
      }
      console.warn('[Resend] Delivery failed:', await res.text());
    } catch (err) {
      console.error('[Resend] Error:', err);
    }
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT || '465');
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    try {
      await transporter.sendMail({
        from: `"${params.fromName || 'Kodsflow'}" <${smtpUser}>`,
        to: params.to,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      return true;
    } catch (err) {
      console.error('[SMTP] Email delivery failed:', err);
    }
  }

  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  const ownerEmail = getOwnerNotifyEmail();
  if (web3FormsKey && ownerEmail && params.to.toLowerCase() === ownerEmail.toLowerCase()) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          from_name: params.fromName || 'Kodsflow',
          subject: params.subject,
          ...(params.replyTo ? { replyto: params.replyTo } : {}),
          message: params.text,
        }),
      });
      if (res.ok) {
        return true;
      }
      console.warn('[Web3Forms] Delivery failed:', await res.text());
    } catch (err) {
      console.error('[Web3Forms] Error:', err);
    }
  }

  return false;
}

async function sendWebhookEvent(eventType: string, payload: unknown): Promise<void> {
  const webhookUrl = process.env.INQUIRY_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, payload }),
    });
    if (!res.ok) {
      console.error('[Webhook] Notification failed with status:', res.status);
    }
  } catch (err) {
    console.error('[Webhook] Notification error:', err);
  }
}

export async function dispatchInquiryNotifications(
  record: StoredInquiry,
  appBaseUrl?: string
): Promise<DispatchResult> {
  upsertStoredInquiry(record);

  const ownerEmail = getOwnerNotifyEmail();
  const markPaidUrl = buildMarkPaidUrl(record.referenceId, appBaseUrl);
  const ownerMsg = formatOwnerEmailContent(record, markPaidUrl);
  const clientMsg = formatClientInvoiceEmailContent(record);

  const ownerNotified = ownerEmail
    ? await sendEmailMessage({
        to: ownerEmail,
        replyTo: record.email,
        fromName: record.invoice.sellerName,
        subject: ownerMsg.subject,
        text: ownerMsg.text,
        html: ownerMsg.html,
      })
    : false;

  const clientInvoiceSent = await sendEmailMessage({
    to: record.email,
    ...(ownerEmail ? { replyTo: ownerEmail } : {}),
    fromName: record.invoice.sellerName,
    subject: clientMsg.subject,
    text: clientMsg.text,
    html: clientMsg.html,
  });

  await sendWebhookEvent('inquiry_created_unpaid', record);

  if (!ownerNotified && !clientInvoiceSent) {
    console.info(
      `[Inquiry] Recorded ${record.referenceId} (${record.invoice.invoiceNumber}, status: NEAPMAKSĀTS). Configure BREVO_API_KEY to deliver emails automatically.`
    );
  }

  return { ownerNotified, clientInvoiceSent };
}

export async function dispatchAbandonedDraftAlert(
  draft: AbandonedInquiryPayload
): Promise<{ sent: boolean; skipped?: string }> {
  const contactName = draft.contactName?.trim() || '';
  const email = draft.email?.trim() || '';
  const phone = draft.phone?.trim() || '';
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const hasValidPhone = phone.replace(/\D/g, '').length >= 7;

  if (contactName.length < 2 || (!hasValidEmail && !hasValidPhone)) {
    return { sent: false, skipped: 'insufficient_contact' };
  }

  const dedupeKey = `${email.toLowerCase()}|${phone.replace(/\D/g, '')}`;
  const now = Date.now();
  const prev = recentAbandonedDedupe.get(dedupeKey);
  if (prev && now - prev < 30 * 60 * 1000) {
    return { sent: false, skipped: 'deduped' };
  }

  // Skip if user already completed a full submission recently
  const alreadySubmitted = getStore().some(
    (item) =>
      (hasValidEmail && item.email.toLowerCase() === email.toLowerCase()) ||
      (hasValidPhone && item.phone.replace(/\D/g, '') === phone.replace(/\D/g, ''))
  );
  if (alreadySubmitted) {
    return { sent: false, skipped: 'already_submitted' };
  }

  recentAbandonedDedupe.set(dedupeKey, now);

  const ownerEmail = getOwnerNotifyEmail();
  const alertMsg = formatOwnerAbandonedDraftEmail(draft);

  const sent = ownerEmail
    ? await sendEmailMessage({
        to: ownerEmail,
        ...(hasValidEmail ? { replyTo: email } : {}),
        fromName: process.env.INVOICE_SELLER_NAME?.trim() || 'Kodsflow',
        subject: alertMsg.subject,
        text: alertMsg.text,
        html: alertMsg.html,
      })
    : false;

  await sendWebhookEvent('abandoned_unpaid_draft', draft);

  if (!sent) {
    console.info(`[Abandoned Lead] Captured unpaid draft for ${contactName} (${email || phone}).`);
  }

  return { sent };
}

export async function reportTransferConfirmed(
  referenceId: string,
  appBaseUrl?: string
): Promise<{ ok: boolean; record?: StoredInquiry }> {
  const record = findStoredInquiry(referenceId);
  if (!record) return { ok: false };

  if (record.paymentStatus === 'unpaid') {
    record.paymentStatus = 'pending_verification';
    record.transferReportedAt = new Date().toISOString();
    upsertStoredInquiry(record);

    const ownerEmail = getOwnerNotifyEmail();
    const markPaidUrl = buildMarkPaidUrl(record.referenceId, appBaseUrl);
    if (ownerEmail) {
      const msg = formatOwnerTransferReportedEmail(record, markPaidUrl);
      await sendEmailMessage({
        to: ownerEmail,
        replyTo: record.email,
        fromName: record.invoice.sellerName,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      });
    }
    await sendWebhookEvent('transfer_reported', record);
  }

  return { ok: true, record };
}

export function markInquiryAsPaid(referenceId: string): StoredInquiry | null {
  const record = findStoredInquiry(referenceId);
  if (!record) return null;
  record.paymentStatus = 'paid';
  record.paidAt = new Date().toISOString();
  upsertStoredInquiry(record);
  return record;
}

export async function processDueUnpaidReminders(appBaseUrl?: string): Promise<number> {
  const ownerEmail = getOwnerNotifyEmail();
  if (!ownerEmail) return 0;

  const reminderMinutes = Math.max(
    1,
    Number(process.env.UNPAID_REMINDER_MINUTES || '60') || 60
  );
  const cutoffMs = reminderMinutes * 60 * 1000;
  const now = Date.now();
  const items = getStore();
  let sentCount = 0;

  for (const record of items) {
    if (record.paymentStatus !== 'unpaid' || record.unpaidReminderSentAt) {
      continue;
    }
    const createdMs = new Date(record.createdAt).getTime();
    if (Number.isNaN(createdMs) || now - createdMs < cutoffMs) {
      continue;
    }

    const markPaidUrl = buildMarkPaidUrl(record.referenceId, appBaseUrl);
    const msg = formatOwnerUnpaidReminderEmail(record, markPaidUrl);
    const sent = await sendEmailMessage({
      to: ownerEmail,
      replyTo: record.email,
      fromName: record.invoice.sellerName,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
    });

    if (sent) {
      record.unpaidReminderSentAt = new Date().toISOString();
      upsertStoredInquiry(record);
      await sendWebhookEvent('unpaid_followup_reminder', record);
      sentCount += 1;
    }
  }

  return sentCount;
}
