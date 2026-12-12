export interface CookieConsentState {
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      push?: (...args: unknown[]) => void;
      loaded?: boolean;
      version?: string;
    };
    _fbq?: Window['fbq'];
  }
}

const CONSENT_STORAGE_KEY = 'nordkods_cookie_consent';

const GA_ID = (import.meta.env.VITE_GA_ID || '').trim();
const GOOGLE_ADS_ID = (import.meta.env.VITE_GOOGLE_ADS_ID || '').trim();
const GOOGLE_ADS_CONVERSION_LABEL = (import.meta.env.VITE_GOOGLE_ADS_CONVERSION_LABEL || '').trim();
const GTM_ID = (import.meta.env.VITE_GTM_ID || '').trim();
const META_PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || '').trim();

let initialized = false;
let gtagScriptLoaded = false;
let gtmScriptLoaded = false;
let metaPixelLoaded = false;

export function getSavedConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (typeof parsed.analytics === 'boolean' && typeof parsed.marketing === 'boolean') {
      return {
        analytics: parsed.analytics,
        marketing: parsed.marketing,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function saveConsent(consent: { analytics: boolean; marketing: boolean }): CookieConsentState {
  const state: CookieConsentState = {
    analytics: consent.analytics,
    marketing: consent.marketing,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage access errors
  }
  applyConsentState(state);
  return state;
}

function ensureGtagStub(): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer.push(args);
    };
  }
}

function loadGtagScriptIfNeeded(): void {
  const primaryId = GA_ID || GOOGLE_ADS_ID;
  if (!primaryId || gtagScriptLoaded || typeof document === 'undefined') return;

  gtagScriptLoaded = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  if (GA_ID) {
    window.gtag('config', GA_ID);
  }
  if (GOOGLE_ADS_ID) {
    window.gtag('config', GOOGLE_ADS_ID);
  }
}

function loadGtmIfNeeded(): void {
  if (!GTM_ID || gtmScriptLoaded || typeof document === 'undefined') return;
  gtmScriptLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js',
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(script);
}

function loadMetaPixelIfConsented(marketingGranted: boolean): void {
  if (!META_PIXEL_ID || !marketingGranted || metaPixelLoaded || typeof window === 'undefined') {
    return;
  }
  metaPixelLoaded = true;

  const fbqFunc: NonNullable<Window['fbq']> = function (...args: unknown[]) {
    if (fbqFunc.callMethod) {
      fbqFunc.callMethod(...args);
    } else {
      fbqFunc.queue?.push(args);
    }
  };
  fbqFunc.queue = [];
  fbqFunc.loaded = true;
  fbqFunc.version = '2.0';
  fbqFunc.push = (...args: unknown[]) => fbqFunc(...args);

  window.fbq = fbqFunc;
  window._fbq = fbqFunc;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

export function applyConsentState(state: CookieConsentState): void {
  if (typeof window === 'undefined') return;
  ensureGtagStub();

  window.gtag('consent', 'update', {
    analytics_storage: state.analytics ? 'granted' : 'denied',
    ad_storage: state.marketing ? 'granted' : 'denied',
    ad_user_data: state.marketing ? 'granted' : 'denied',
    ad_personalization: state.marketing ? 'granted' : 'denied',
  });

  window.dataLayer.push({
    event: 'consent_update',
    analytics_storage: state.analytics ? 'granted' : 'denied',
    ad_storage: state.marketing ? 'granted' : 'denied',
  });

  loadGtagScriptIfNeeded();
  loadGtmIfNeeded();
  loadMetaPixelIfConsented(state.marketing);
}

export function initTrackingAndConsent(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  ensureGtagStub();

  const saved = getSavedConsent();

  // Google Consent Mode v2 default state (EU/LV GDPR compliant)
  window.gtag('consent', 'default', {
    analytics_storage: saved?.analytics ? 'granted' : 'denied',
    ad_storage: saved?.marketing ? 'granted' : 'denied',
    ad_user_data: saved?.marketing ? 'granted' : 'denied',
    ad_personalization: saved?.marketing ? 'granted' : 'denied',
    wait_for_update: 500,
  });

  loadGtagScriptIfNeeded();
  loadGtmIfNeeded();

  if (saved?.marketing) {
    loadMetaPixelIfConsented(true);
  }
}

export function trackPackageSelected(packageId: string, packageTitle: string, price: number | null): void {
  if (typeof window === 'undefined') return;
  ensureGtagStub();

  const payload = {
    item_id: packageId,
    item_name: packageTitle,
    currency: 'EUR',
    value: price ?? 0,
  };

  window.gtag('event', 'select_item', {
    items: [payload],
  });
  window.dataLayer.push({
    event: 'package_selected',
    ...payload,
  });
}

export function trackLeadSubmitted(params: {
  referenceId: string;
  invoiceNumber: string;
  packageTitle: string;
  estimatedTotal: number | null;
  depositAmount: number;
}): void {
  if (typeof window === 'undefined') return;
  ensureGtagStub();

  const leadValue = params.estimatedTotal ?? params.depositAmount;

  // GA4 standard lead & checkout events
  window.gtag('event', 'generate_lead', {
    currency: 'EUR',
    value: leadValue,
    transaction_id: params.invoiceNumber,
    item_name: params.packageTitle,
  });

  window.gtag('event', 'begin_checkout', {
    currency: 'EUR',
    value: params.depositAmount,
    transaction_id: params.invoiceNumber,
    items: [
      {
        item_id: params.referenceId,
        item_name: params.packageTitle,
        price: params.depositAmount,
        quantity: 1,
      },
    ],
  });

  // Google Ads conversion event (when both AW ID & conversion label are set)
  if (GOOGLE_ADS_ID && GOOGLE_ADS_CONVERSION_LABEL) {
    window.gtag('event', 'conversion', {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`,
      value: params.depositAmount,
      currency: 'EUR',
      transaction_id: params.invoiceNumber,
    });
  }

  // GTM dataLayer push
  window.dataLayer.push({
    event: 'inquiry_submitted',
    reference_id: params.referenceId,
    invoice_number: params.invoiceNumber,
    package_title: params.packageTitle,
    estimated_total: leadValue,
    deposit_amount: params.depositAmount,
    currency: 'EUR',
  });

  // Meta Pixel Lead event (fires only if user consented and pixel loaded)
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Lead', {
      value: params.depositAmount,
      currency: 'EUR',
      content_name: params.packageTitle,
    });
  }
}

export function trackTransferConfirmed(params: {
  referenceId: string;
  invoiceNumber: string;
  depositAmount: number;
}): void {
  if (typeof window === 'undefined') return;
  ensureGtagStub();

  window.gtag('event', 'add_payment_info', {
    currency: 'EUR',
    value: params.depositAmount,
    transaction_id: params.invoiceNumber,
    payment_type: 'bank_transfer',
  });

  window.dataLayer.push({
    event: 'transfer_confirmed',
    reference_id: params.referenceId,
    invoice_number: params.invoiceNumber,
    value: params.depositAmount,
    currency: 'EUR',
  });
}

export function trackOnlinePaymentClick(params: {
  referenceId: string;
  invoiceNumber: string;
  depositAmount: number;
}): void {
  if (typeof window === 'undefined') return;
  ensureGtagStub();

  window.gtag('event', 'add_payment_info', {
    currency: 'EUR',
    value: params.depositAmount,
    transaction_id: params.invoiceNumber,
    payment_type: 'online_checkout',
  });

  if (typeof window.fbq === 'function') {
    window.fbq('track', 'InitiateCheckout', {
      value: params.depositAmount,
      currency: 'EUR',
    });
  }
}
