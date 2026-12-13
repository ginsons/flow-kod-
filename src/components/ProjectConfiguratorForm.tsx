import { useEffect, useRef, useState, FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  ADDON_CATEGORIES,
  ADDON_SERVICES,
  AddonCategory,
  BASE_PACKAGES,
  BasePackageId,
} from '../data/catalog';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  trackLeadSubmitted,
  trackOnlinePaymentClick,
  trackTransferConfirmed,
} from '../utils/tracking';

interface ProjectConfiguratorFormProps {
  lang: Language;
  selectedPackageId: BasePackageId;
  onChangePackage: (id: BasePackageId) => void;
  activeCategoryFilter: AddonCategory | 'all';
  onChangeCategoryFilter: (cat: AddonCategory | 'all') => void;
}

interface InvoiceDetails {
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

interface SubmittedReceipt {
  referenceId: string;
  createdAt: string;
  packageTitle: string;
  basePrice: number | null;
  selectedAddons: Array<{
    id: string;
    title: string;
    price: number;
    quantity: number;
  }>;
  estimatedTotal: number | null;
  contactName: string;
  companyName: string;
  email: string;
  phone: string;
  industry: string;
  designStyle: string;
  timeline: string;
  projectDescription: string;
  invoice: InvoiceDetails;
  clientInvoiceSent?: boolean;
  paymentStatus?: 'unpaid' | 'pending_verification' | 'paid';
  transferToken?: string;
}

type ErrorKey = 'contactName' | 'email' | 'phone' | 'projectDescription';

const DEPOSIT_AMOUNT = 99;

export function ProjectConfiguratorForm({
  lang,
  selectedPackageId,
  onChangePackage,
  activeCategoryFilter,
  onChangeCategoryFilter,
}: ProjectConfiguratorFormProps) {
  const bundle = TRANSLATIONS[lang];
  const t = bundle.form;

  const [addonQuantities, setAddonQuantities] = useState<Record<string, number>>({});
  const [contactName, setContactName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [industryIndex, setIndustryIndex] = useState(0);
  const [designStyleIndex, setDesignStyleIndex] = useState(0);
  const [timelineIndex, setTimelineIndex] = useState(1);
  const [projectDescription, setProjectDescription] = useState('');
  const [companyFaxHp, setCompanyFaxHp] = useState('');

  const [formErrors, setFormErrors] = useState<Partial<Record<ErrorKey, true>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<SubmittedReceipt | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [isReportingTransfer, setIsReportingTransfer] = useState(false);
  const abandonedSentRef = useRef(false);

  const selectedPackage =
    BASE_PACKAGES.find((pkg) => pkg.id === selectedPackageId) || BASE_PACKAGES[0];
  const selectedPkgCopy = bundle.packages[selectedPackage.id];

  const isIncludedInBase = (addonId: string): boolean => {
    const addon = ADDON_SERVICES.find((item) => item.id === addonId);
    return Boolean(addon?.includedIn?.includes(selectedPackageId));
  };

  const toggleAddon = (addonId: string) => {
    if (isIncludedInBase(addonId)) return;
    setAddonQuantities((prev) => {
      const current = prev[addonId] || 0;
      if (current > 0) {
        const next = { ...prev };
        delete next[addonId];
        return next;
      }
      return { ...prev, [addonId]: 1 };
    });
  };

  const updateAddonQuantity = (addonId: string, delta: number, max = 10) => {
    setAddonQuantities((prev) => {
      const current = prev[addonId] || 0;
      const nextVal = Math.max(0, Math.min(max, current + delta));
      if (nextVal === 0) {
        const next = { ...prev };
        delete next[addonId];
        return next;
      }
      return { ...prev, [addonId]: nextVal };
    });
  };

  const activeAddonsList = ADDON_SERVICES.filter((addon) => {
    if (isIncludedInBase(addon.id)) return false;
    return (addonQuantities[addon.id] || 0) > 0;
  }).map((addon) => {
    const quantity = addonQuantities[addon.id] || 1;
    const localizedAddon = bundle.addons[addon.id];
    return {
      id: addon.id,
      title: localizedAddon?.title || addon.title,
      price: addon.price,
      quantity,
      subtotal: addon.price * quantity,
    };
  });

  const addonsTotal = activeAddonsList.reduce((acc, item) => acc + item.subtotal, 0);
  const estimatedTotal =
    selectedPackage.basePrice !== null ? selectedPackage.basePrice + addonsTotal : null;
  const remainingBalance =
    estimatedTotal !== null ? Math.max(0, estimatedTotal - DEPOSIT_AMOUNT) : null;

  const visibleAddons =
    activeCategoryFilter === 'all'
      ? ADDON_SERVICES
      : ADDON_SERVICES.filter((item) => item.category === activeCategoryFilter);

  const latestDraftRef = useRef({
    lang,
    packageId: selectedPackage.id,
    packageTitle: selectedPkgCopy.title,
    basePrice: selectedPackage.basePrice,
    selectedAddons: activeAddonsList.map(({ id, title, price, quantity }) => ({
      id,
      title,
      price,
      quantity,
    })),
    estimatedTotal,
    contactName,
    companyName,
    email,
    phone,
    websiteUrl,
    industry: t.industries[industryIndex] || t.industries[0],
    designStyle: t.designStyles[designStyleIndex] || t.designStyles[0],
    timeline: t.timelines[timelineIndex] || t.timelines[1],
    projectDescription,
    isSubmitted: Boolean(submittedReceipt),
  });

  latestDraftRef.current = {
    lang,
    packageId: selectedPackage.id,
    packageTitle: selectedPkgCopy.title,
    basePrice: selectedPackage.basePrice,
    selectedAddons: activeAddonsList.map(({ id, title, price, quantity }) => ({
      id,
      title,
      price,
      quantity,
    })),
    estimatedTotal,
    contactName,
    companyName,
    email,
    phone,
    websiteUrl,
    industry: t.industries[industryIndex] || t.industries[0],
    designStyle: t.designStyles[designStyleIndex] || t.designStyles[0],
    timeline: t.timelines[timelineIndex] || t.timelines[1],
    projectDescription,
    isSubmitted: Boolean(submittedReceipt),
  };

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('nordkods_abandoned_sent') === '1') {
        abandonedSentRef.current = true;
      }
    } catch {
      // Ignore storage restrictions
    }

    const sendAbandonedDraftIfEligible = () => {
      return;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendAbandonedDraftIfEligible();
      }
    };

    window.addEventListener('pagehide', sendAbandonedDraftIfEligible);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', sendAbandonedDraftIfEligible);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const validateForm = (): boolean => {
    const errors: Partial<Record<ErrorKey, true>> = {};
    if (contactName.trim().length < 2) {
      errors.contactName = true;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      errors.email = true;
    }
    if (phone.trim().replace(/\D/g, '').length < 7) {
      errors.phone = true;
    }
    if (projectDescription.trim().length < 10) {
      errors.projectDescription = true;
    }
    setFormErrors(errors);

    const firstInvalidId = (
      ['contactName', 'email', 'phone', 'projectDescription'] as const
    ).find((key) => errors[key]);
    if (firstInvalidId) {
      const el = document.getElementById(firstInvalidId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus({ preventScroll: true });
      }
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    try {
      const now = new Date();
      const due = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      const fmtDate = (dt: Date) => dt.toISOString().slice(0, 10);
      const referenceId = `KF-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const invoiceNumber = `INV-${now.getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const addonsList = activeAddonsList.map(({ id, title, price, quantity }) => ({
        id,
        title,
        price,
        quantity,
      }));
      const industryVal = t.industries[industryIndex] || t.industries[0];
      const designStyleVal = t.designStyles[designStyleIndex] || t.designStyles[0];
      const timelineVal = t.timelines[timelineIndex] || t.timelines[1];

      const response = await fetch('https://formsubmit.co/ajax/info@clipagentstudio.eu', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `Jauns pieteikums (${referenceId}): ${selectedPkgCopy.title} — ${contactName.trim()}`,
          _replyto: email.trim(),
          _template: 'table',
          _honey: companyFaxHp,
          Reference: referenceId,
          Invoice: invoiceNumber,
          Package: selectedPkgCopy.title,
          Base_Price_EUR: selectedPackage.basePrice ?? 'Individual',
          Addons:
            addonsList.length > 0
              ? addonsList.map((a) => `${a.title} x${a.quantity} (€${a.price * a.quantity})`).join(', ')
              : 'None',
          Estimated_Total_EUR: estimatedTotal ?? 'Individual',
          Deposit_EUR: DEPOSIT_AMOUNT,
          Contact_Name: contactName.trim(),
          Company: companyName.trim() || '-',
          Email: email.trim(),
          Phone: phone.trim(),
          Website: websiteUrl.trim() || '-',
          Industry: industryVal,
          Design_Style: designStyleVal,
          Timeline: timelineVal,
          Language: lang.toUpperCase(),
          Project_Description: projectDescription.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === 'false' || data.success === false) {
        setServerError(data.message || t.errors.serverGeneric);
        return;
      }
      const receipt: SubmittedReceipt = {
        referenceId,
        createdAt: now.toISOString(),
        packageTitle: selectedPkgCopy.title,
        basePrice: selectedPackage.basePrice,
        selectedAddons: addonsList,
        estimatedTotal,
        contactName: contactName.trim(),
        companyName: companyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        industry: industryVal,
        designStyle: designStyleVal,
        timeline: timelineVal,
        projectDescription: projectDescription.trim(),
        invoice: {
          invoiceNumber,
          issueDate: fmtDate(now),
          dueDate: fmtDate(due),
          depositAmount: DEPOSIT_AMOUNT,
          balanceOnDelivery:
            typeof estimatedTotal === 'number' ? Math.max(0, estimatedTotal - DEPOSIT_AMOUNT) : null,
          sellerName: 'Kodsflow',
          sellerReg: '',
          sellerBank: '',
          sellerIban: '',
          paymentUrl: 'https://checkout.revolut.com/pay/ac3b8bbe-6292-4bc4-8c35-0da62d838788',
        },
        clientInvoiceSent: false,
        paymentStatus: 'unpaid',
        transferToken: referenceId,
      };
      abandonedSentRef.current = true;
      trackLeadSubmitted({
        referenceId: receipt.referenceId,
        invoiceNumber: receipt.invoice.invoiceNumber,
        packageTitle: receipt.packageTitle,
        estimatedTotal: receipt.estimatedTotal,
        depositAmount: receipt.invoice.depositAmount,
      });
      setSubmittedReceipt(receipt);
    } catch {
      setServerError(t.errors.networkError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedReceipt(null);
    setAddonQuantities({});
    setContactName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setWebsiteUrl('');
    setProjectDescription('');
    setFormErrors({});
    setServerError(null);
    setCopiedSummary(false);
  };

  const handleCopySummary = async () => {
    if (!submittedReceipt) return;
    const cl = t.receipt.copyLines;
    const inv = submittedReceipt.invoice;
    const lines = [
      `${cl.ref}: ${submittedReceipt.referenceId}`,
      `${cl.invoice}: ${inv.invoiceNumber}`,
      `${cl.base}: ${submittedReceipt.packageTitle} (${
        submittedReceipt.basePrice !== null ? `€${submittedReceipt.basePrice}` : t.summary.customPriceText
      })`,
      ...submittedReceipt.selectedAddons.map(
        (a) => `- ${a.title}${a.quantity > 1 ? ` × ${a.quantity}` : ''}: +€${a.price * a.quantity}`
      ),
      `${cl.total}: ${
        submittedReceipt.estimatedTotal !== null
          ? `€${submittedReceipt.estimatedTotal}`
          : t.summary.customPriceText
      }`,
      `${cl.deposit}: €${inv.depositAmount}`,
      `${cl.balance}: ${
        inv.balanceOnDelivery !== null ? `€${inv.balanceOnDelivery}` : t.summary.balanceCustomText
      }`,
      `${cl.client}: ${submittedReceipt.contactName}${
        submittedReceipt.companyName ? ` (${submittedReceipt.companyName})` : ''
      }`,
      `${cl.email}: ${submittedReceipt.email} | ${cl.phone}: ${submittedReceipt.phone}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleConfirmTransfer = async () => {
    if (!submittedReceipt?.transferToken || isReportingTransfer) return;
    setIsReportingTransfer(true);
    try {
      const res = await fetch('https://formsubmit.co/ajax/info@clipagentstudio.eu', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `[PĀRSKAITĪJUMS APSTIPRINĀTS] ${submittedReceipt.referenceId} (${submittedReceipt.invoice.invoiceNumber}) — ${submittedReceipt.contactName}`,
          _replyto: submittedReceipt.email,
          _template: 'table',
          Reference: submittedReceipt.referenceId,
          Invoice: submittedReceipt.invoice.invoiceNumber,
          Contact_Name: submittedReceipt.contactName,
          Email: submittedReceipt.email,
          Phone: submittedReceipt.phone,
          Deposit_EUR: submittedReceipt.invoice.depositAmount,
        }),
      });
      if (res.ok) {
        trackTransferConfirmed({
          referenceId: submittedReceipt.referenceId,
          invoiceNumber: submittedReceipt.invoice.invoiceNumber,
          depositAmount: submittedReceipt.invoice.depositAmount,
        });
        setSubmittedReceipt((prev) =>
          prev ? { ...prev, paymentStatus: 'pending_verification' } : prev
        );
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setIsReportingTransfer(false);
    }
  };

  if (submittedReceipt) {
    const inv = submittedReceipt.invoice;
    return (
      <section id="anketa" className="py-16 md:py-24 bg-white">
        <div className="max-w-[820px] mx-auto px-6">
          <div className="border border-[#E4E7EC] rounded-xl bg-[#F7F8FA] p-6 sm:p-8 md:p-10">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-11 h-11 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0 no-print">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono-num text-xs font-medium text-[#15803D] mb-1">
                  {t.receipt.registeredLabel} {submittedReceipt.referenceId}
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#0F172A]">
                  {t.receipt.titlePrefix}
                  {submittedReceipt.contactName}
                  {t.receipt.titleSuffix}
                </h2>
                <p className="text-sm text-[#475467] mt-2 leading-relaxed">
                  {t.receipt.introPre}{' '}
                  <strong className="font-medium text-[#0F172A]">{submittedReceipt.email}</strong>{' '}
                  {t.receipt.introOr}{' '}
                  <strong className="font-medium text-[#0F172A]">{submittedReceipt.phone}</strong>.
                </p>
                {submittedReceipt.clientInvoiceSent && (
                  <p className="text-xs font-medium text-[#15803D] mt-2">
                    {t.receipt.emailSentNote}
                  </p>
                )}
              </div>
            </div>

            {/* Official Automatic €100 Advance Invoice Card */}
            <div className="bg-white border border-[#CBD5E1] rounded-xl p-6 mb-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E7EC] pb-4">
                <div>
                  <span className="text-xs font-semibold text-[#1D4ED8] uppercase tracking-wider block mb-1">
                    {t.receipt.invoiceHeading}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {t.receipt.invoiceNumberLabel} {inv.invoiceNumber}
                  </h3>
                </div>
                <div className="text-xs text-[#475467] sm:text-right space-y-0.5">
                  <div>
                    <span className="text-[#64748B]">{t.receipt.issueDateLabel}:</span>{' '}
                    <span className="font-mono-num font-medium text-[#0F172A]">{inv.issueDate}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">{t.receipt.dueDateLabel}:</span>{' '}
                    <span className="font-mono-num font-medium text-[#0F172A]">{inv.dueDate}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 border-b border-[#E4E7EC] pb-4">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-xs text-[#64748B] block">{t.receipt.baseLabel}</span>
                    <span className="font-semibold text-[#0F172A]">{submittedReceipt.packageTitle}</span>
                  </div>
                  <span className="font-mono-num font-semibold text-[#0F172A]">
                    {submittedReceipt.basePrice !== null
                      ? `€${submittedReceipt.basePrice}`
                      : t.summary.customPriceText}
                  </span>
                </div>

                {submittedReceipt.selectedAddons.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <span className="text-xs text-[#64748B] block">{t.receipt.addonsLabel}</span>
                    {submittedReceipt.selectedAddons.map((addon) => (
                      <div key={addon.id} className="flex items-center justify-between text-sm">
                        <span className="text-[#334155]">
                          {addon.title}
                          {addon.quantity > 1 ? ` (× ${addon.quantity})` : ''}
                        </span>
                        <span className="font-mono-num text-[#0F172A]">
                          + €{addon.price * addon.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Split Highlight */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-sm text-[#475467]">
                  <span>{t.receipt.totalLabel}</span>
                  <span className="font-mono-num font-semibold text-[#0F172A]">
                    {submittedReceipt.estimatedTotal !== null
                      ? `€${submittedReceipt.estimatedTotal}`
                      : t.summary.customPriceText}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2.5 px-3.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE]">
                  <span className="text-sm font-bold text-[#1E3A8A]">{t.receipt.depositDueLabel}</span>
                  <span className="font-mono-num text-xl font-bold text-[#1D4ED8]">
                    €{inv.depositAmount}.00
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#475467]">{t.receipt.balanceDueLabel}</span>
                  <span className="font-mono-num font-semibold text-[#0F172A]">
                    {inv.balanceOnDelivery !== null
                      ? `€${inv.balanceOnDelivery}.00`
                      : t.summary.balanceCustomText}
                  </span>
                </div>
              </div>

              {/* Bank Transfer & Direct Card Pay Link */}
              <div className="pt-4 border-t border-[#E4E7EC] text-xs text-[#334155] space-y-1.5">
                <div>
                  <span className="text-[#64748B]">{t.receipt.sellerLabel}:</span>{' '}
                  <strong className="text-[#0F172A]">{inv.sellerName}</strong>
                  {inv.sellerReg ? ` (${inv.sellerReg})` : ''}
                </div>
                {inv.sellerBank && (
                  <div>
                    <span className="text-[#64748B]">Banka:</span>{' '}
                    <span className="font-medium text-[#0F172A]">{inv.sellerBank}</span>
                  </div>
                )}
                {inv.sellerIban ? (
                  <div>
                    <span className="text-[#64748B]">{t.receipt.ibanLabel}:</span>{' '}
                    <span className="font-mono-num font-semibold text-[#0F172A]">{inv.sellerIban}</span>
                  </div>
                ) : (
                  <div className="text-[#64748B]">{t.receipt.pendingBankNote}</div>
                )}
                <div>
                  <span className="text-[#64748B]">{t.receipt.paymentPurposeLabel}:</span>{' '}
                  <span className="font-mono-num font-medium text-[#0F172A]">
                    {inv.invoiceNumber} ({submittedReceipt.referenceId})
                  </span>
                </div>

                <div className="pt-3 mt-3 border-t border-[#E4E7EC] no-print space-y-3">
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
                      submittedReceipt.paymentStatus === 'pending_verification'
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {submittedReceipt.paymentStatus === 'pending_verification' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {submittedReceipt.paymentStatus === 'pending_verification'
                          ? t.receipt.paymentStatusPending
                          : t.receipt.paymentStatusUnpaid}
                      </span>
                    </span>
                  </div>

                  {submittedReceipt.paymentStatus === 'pending_verification' ? (
                    <p className="text-xs text-[#15803D] font-medium">
                      {t.receipt.confirmTransferDone}
                    </p>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      {inv.paymentUrl && (
                        <a
                          href={inv.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackOnlinePaymentClick({
                              referenceId: submittedReceipt.referenceId,
                              invoiceNumber: inv.invoiceNumber,
                              depositAmount: inv.depositAmount,
                            })
                          }
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors"
                        >
                          <span>{t.receipt.payOnlineBtn}</span>
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                      )}
                      {submittedReceipt.transferToken && (
                        <button
                          type="button"
                          onClick={handleConfirmTransfer}
                          disabled={isReportingTransfer}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {isReportingTransfer
                              ? t.receipt.confirmTransferSending
                              : t.receipt.confirmTransferBtn}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E4E7EC] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#475467]">
                <div>
                  <span className="text-[#64748B] block">{t.receipt.industryLabel}</span>
                  <span className="font-medium text-[#0F172A]">{submittedReceipt.industry}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">{t.receipt.styleLabel}</span>
                  <span className="font-medium text-[#0F172A]">{submittedReceipt.designStyle}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">{t.receipt.timelineLabel}</span>
                  <span className="font-medium text-[#0F172A]">{submittedReceipt.timeline}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 no-print">
              <button
                type="button"
                onClick={handlePrintInvoice}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-white border border-[#E4E7EC] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t.receipt.printInvoiceBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-white border border-[#E4E7EC] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{copiedSummary ? t.receipt.copiedBtn : t.receipt.copyBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{t.receipt.newBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="anketa" className="py-16 md:py-24 bg-white border-b border-[#E4E7EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#1D4ED8] mb-2">
            {t.kicker}
          </p>
          <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-[#0F172A] text-balance mb-3">
            {t.heading}
          </h2>
          <p className="text-base text-[#475467] leading-relaxed">
            {t.lead}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 3-Step Configuration & Questionnaire */}
          <div className="lg:col-span-8 space-y-10">
            {/* Step 1: Base Package Selection */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  {t.step1Title}
                </h3>
                <span className="text-xs text-[#64748B]">{t.step1Subtitle}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {BASE_PACKAGES.map((pkg) => {
                  const isSelected = pkg.id === selectedPackageId;
                  const pkgCopy = bundle.packages[pkg.id];
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => onChangePackage(pkg.id)}
                      aria-pressed={isSelected}
                      className={`text-left p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/60 ring-1 ring-[#1D4ED8]'
                          : 'border-[#E4E7EC] bg-[#F7F8FA] hover:border-[#CBD5E1] hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono-num text-xs text-[#64748B]">{pkg.indexLabel}.</span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                              isSelected
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                : 'border-[#CBD5E1] bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" aria-hidden="true" />}
                          </span>
                        </div>
                        <span className="font-display text-base font-bold text-[#0F172A] block mb-1">
                          {pkgCopy.title}
                        </span>
                        <span className="text-xs text-[#64748B] block mb-4">{pkgCopy.subtitle}</span>
                      </div>

                      <div className="pt-3 border-t border-[#E4E7EC]">
                        <span className="font-mono-num text-xl font-semibold text-[#0F172A]">
                          {pkgCopy.priceDisplay}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Add-on Services & Automations */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {t.step2Title}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    {t.step2Subtitle}
                  </p>
                </div>

                {/* Interactive Category Filter Segmented Control */}
                <div
                  role="tablist"
                  aria-label={t.step2Title}
                  className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg self-start overflow-x-auto max-w-full"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeCategoryFilter === 'all'}
                    onClick={() => onChangeCategoryFilter('all')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeCategoryFilter === 'all'
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475467] hover:text-[#0F172A]'
                    }`}
                  >
                    {t.filterAll}
                  </button>
                  {ADDON_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={activeCategoryFilter === cat.id}
                      onClick={() => onChangeCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeCategoryFilter === cat.id
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#475467] hover:text-[#0F172A]'
                      }`}
                    >
                      {bundle.addonCategories[cat.id]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {visibleAddons.map((addon) => {
                  const included = isIncludedInBase(addon.id);
                  const qty = addonQuantities[addon.id] || 0;
                  const active = qty > 0 && !included;
                  const addonCopy = bundle.addons[addon.id];

                  return (
                    <div
                      key={addon.id}
                      className={`p-4 rounded-xl border transition-colors flex flex-col justify-between ${
                        included
                          ? 'border-[#E4E7EC] bg-[#F8FAFC]'
                          : active
                          ? 'border-[#1D4ED8] bg-[#EFF6FF]/50'
                          : 'border-[#E4E7EC] bg-white hover:border-[#CBD5E1]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold text-[#0F172A] leading-snug">
                            {addonCopy?.title || addon.title}
                          </h4>
                          <p className="text-xs text-[#475467] mt-1 leading-relaxed">
                            {addonCopy?.description || addon.description}
                          </p>
                        </div>

                        {included ? (
                          <span className="text-xs font-medium text-[#15803D] whitespace-nowrap shrink-0 pt-0.5">
                            {t.includedBadge}
                          </span>
                        ) : (
                          <span className="font-mono-num text-sm font-semibold text-[#0F172A] whitespace-nowrap shrink-0">
                            + €{addon.price}
                          </span>
                        )}
                      </div>

                      {!included && (
                        <div className="pt-3 mt-2 border-t border-[#E4E7EC]/80 flex items-center justify-between gap-3">
                          {addon.allowQuantity ? (
                            <div className="flex items-center justify-between w-full">
                              <span className="text-xs text-[#64748B]">
                                {qty > 0
                                  ? `${t.selectedCountPrefix} ${qty} ${t.selectedUnit} (+ €${qty * addon.price})`
                                  : `${t.defaultUnitPrefix} ${addonCopy?.unitLabel || t.defaultUnitFallback}`}
                              </span>
                              <div className="inline-flex items-center border border-[#E4E7EC] bg-white rounded-lg">
                                <button
                                  type="button"
                                  onClick={() => updateAddonQuantity(addon.id, -1, addon.maxQuantity)}
                                  aria-label={`- ${addonCopy?.title || addon.title}`}
                                  disabled={qty === 0}
                                  className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-35 rounded-l-lg cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <span className="font-mono-num text-xs font-semibold w-8 text-center text-[#0F172A]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateAddonQuantity(addon.id, 1, addon.maxQuantity)}
                                  aria-label={`+ ${addonCopy?.title || addon.title}`}
                                  disabled={qty >= (addon.maxQuantity || 10)}
                                  className="w-8 h-8 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-35 rounded-r-lg cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleAddon(addon.id)}
                              aria-pressed={active}
                              className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                active
                                  ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                                  : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]'
                              }`}
                            >
                              {active ? (
                                <>
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t.addedBtn}</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>
                                    {t.addBtnPrefix} (+ €{addon.price})
                                  </span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Client Brief Questionnaire */}
            <div className="pt-4 border-t border-[#E4E7EC]">
              <h3 className="font-display text-lg font-bold text-[#0F172A] mb-1">
                {t.step3Title}
              </h3>
              <p className="text-xs text-[#64748B] mb-6">
                {t.step3Subtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                {/* Hidden Honeypot Anti-Spam Input */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="companyFaxHp">Fax</label>
                  <input
                    id="companyFaxHp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={companyFaxHp}
                    onChange={(e) => setCompanyFaxHp(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="contactName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.fields.contactNameLabel}
                  </label>
                  <input
                    id="contactName"
                    type="text"
                    autoComplete="name"
                    aria-invalid={Boolean(formErrors.contactName)}
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      if (formErrors.contactName) setFormErrors((p) => ({ ...p, contactName: undefined }));
                    }}
                    placeholder={t.fields.contactNamePlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                      formErrors.contactName ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                    }`}
                  />
                  {formErrors.contactName && (
                    <p className="text-xs text-[#DC2626] mt-1">{t.errors.contactName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="companyName" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.fields.companyNameLabel}
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    autoComplete="organization"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={t.fields.companyNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.fields.emailLabel}
                  </label>
                  <input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    aria-invalid={Boolean(formErrors.email)}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formErrors.email) setFormErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder={t.fields.emailPlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                      formErrors.email ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                    }`}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-[#DC2626] mt-1">{t.errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.fields.phoneLabel}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(formErrors.phone)}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    placeholder={t.fields.phonePlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                      formErrors.phone ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                    }`}
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-[#DC2626] mt-1">{t.errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="industry" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.fields.industryLabel}
                  </label>
                  <select
                    id="industry"
                    value={industryIndex}
                    onChange={(e) => setIndustryIndex(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  >
                    {t.industries.map((ind, idx) => (
                      <option key={ind} value={idx}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="websiteUrl" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.fields.websiteLabel}
                  </label>
                  <input
                    id="websiteUrl"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder={t.fields.websitePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {/* Design Style & Timeline selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <span className="block text-xs font-semibold text-[#0F172A] mb-2">
                    {t.fields.designStyleLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {t.designStyles.map((style, idx) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setDesignStyleIndex(idx)}
                        aria-pressed={designStyleIndex === idx}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                          designStyleIndex === idx
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'border-[#E4E7EC] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1]'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#0F172A] mb-2">
                    {t.fields.timelineLabel}
                  </span>
                  <div className="flex flex-col gap-2">
                    {t.timelines.map((item, idx) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTimelineIndex(idx)}
                        aria-pressed={timelineIndex === idx}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                          timelineIndex === idx
                            ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'border-[#E4E7EC] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1]'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="projectDescription" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  {t.fields.descriptionLabel}
                </label>
                <textarea
                  id="projectDescription"
                  rows={4}
                  value={projectDescription}
                  onChange={(e) => {
                    setProjectDescription(e.target.value);
                    if (formErrors.projectDescription) {
                      setFormErrors((p) => ({ ...p, projectDescription: undefined }));
                    }
                  }}
                  placeholder={t.fields.descriptionPlaceholder}
                  className={`w-full px-3.5 py-3 text-sm bg-white border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] ${
                    formErrors.projectDescription ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                  }`}
                />
                {formErrors.projectDescription && (
                  <p className="text-xs text-[#DC2626] mt-1">{t.errors.projectDescription}</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Sticky Column: Live Price Breakdown, €100 Deposit Split & Submit */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-[#F7F8FA] border border-[#E4E7EC] rounded-xl p-6">
              <h3 className="font-display text-base font-bold text-[#0F172A] pb-4 border-b border-[#E4E7EC]">
                {t.summary.title}
              </h3>

              {/* Base Package Line */}
              <div className="py-4 border-b border-[#E4E7EC]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs text-[#64748B] block">{t.summary.baseLabel}</span>
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {selectedPkgCopy.title}
                    </span>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-[#0F172A] whitespace-nowrap">
                    {selectedPkgCopy.priceDisplay}
                  </span>
                </div>
                <span className="text-xs text-[#64748B] mt-1 block">
                  {t.summary.termLabel} {selectedPkgCopy.deliveryEstimate}
                </span>
              </div>

              {/* Selected Add-ons Breakdown */}
              <div className="py-4 border-b border-[#E4E7EC]">
                <span className="text-xs text-[#64748B] block mb-2.5">
                  {t.summary.addonsLabel} ({activeAddonsList.length})
                </span>

                {activeAddonsList.length === 0 ? (
                  <p className="text-xs text-[#64748B] italic">
                    {t.summary.noAddons}
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {activeAddonsList.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-2 text-xs">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => updateAddonQuantity(item.id, -item.quantity)}
                            aria-label={`${t.summary.removeAddonAria} ${item.title}`}
                            className="text-[#64748B] hover:text-[#DC2626] mt-0.5 shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="text-[#334155]">
                            {item.title}
                            {item.quantity > 1 ? ` × ${item.quantity}` : ''}
                          </span>
                        </div>
                        <span className="font-mono-num font-medium text-[#0F172A] whitespace-nowrap shrink-0">
                          + €{item.subtotal}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Total & €100 Deposit Calculation */}
              <div className="py-5">
                <div className="flex items-baseline justify-between gap-3 mb-3">
                  <span className="text-sm font-semibold text-[#0F172A]">{t.summary.totalLabel}</span>
                  {estimatedTotal !== null ? (
                    <span className="font-mono-num text-3xl font-bold text-[#0F172A]">
                      €{estimatedTotal}
                    </span>
                  ) : (
                    <span className="font-display text-lg font-bold text-[#0F172A]">
                      {t.summary.customPriceText}
                    </span>
                  )}
                </div>

                {estimatedTotal === null && addonsTotal > 0 && (
                  <p className="text-xs text-[#475467] text-right font-mono-num mb-3">
                    {t.summary.customAddonsPrefix} + €{addonsTotal}
                  </p>
                )}

                {/* €100 Kickoff Deposit + Balance Split Box */}
                <div className="p-3.5 rounded-lg bg-white border border-[#E4E7EC] space-y-2 mb-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1D4ED8]">{t.summary.depositLabel}</span>
                    <span className="font-mono-num text-sm font-bold text-[#1D4ED8]">
                      {t.summary.depositValue}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#E4E7EC]">
                    <span className="text-[#475467]">{t.summary.balanceLabel}</span>
                    <span className="font-mono-num font-semibold text-[#0F172A]">
                      {remainingBalance !== null ? `€${remainingBalance}` : t.summary.balanceCustomText}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t.summary.disclaimer}
                </p>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
                >
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{isSubmitting ? t.summary.submittingBtn : t.summary.submitBtn}</span>
              </button>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
    }
