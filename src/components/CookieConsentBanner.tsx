import { useState } from 'react';
import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { getSavedConsent, saveConsent } from '../utils/tracking';

interface CookieConsentBannerProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
}

export function CookieConsentBanner({ lang, isOpen, onClose }: CookieConsentBannerProps) {
  const t = TRANSLATIONS[lang].cookies;
  const saved = getSavedConsent();

  const [showDetails, setShowDetails] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(saved?.analytics ?? true);
  const [marketingEnabled, setMarketingEnabled] = useState(saved?.marketing ?? true);

  if (!isOpen) return null;

  const handleAcceptAll = () => {
    saveConsent({ analytics: true, marketing: true });
    onClose();
  };

  const handleNecessaryOnly = () => {
    saveConsent({ analytics: false, marketing: false });
    onClose();
  };

  const handleSaveCustom = () => {
    saveConsent({ analytics: analyticsEnabled, marketing: marketingEnabled });
    onClose();
  };

  return (
    <aside
      role="dialog"
      aria-label={t.title}
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[420px] z-50 bg-white border border-[#E4E7EC] rounded-xl shadow-lg p-5 no-print"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-[#0F172A]">{t.title}</h3>
          <p className="text-xs text-[#475467] mt-1 leading-relaxed">{t.description}</p>
        </div>
      </div>

      {showDetails && (
        <div className="mb-4 pt-3 border-t border-[#E4E7EC] space-y-2.5 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-semibold text-[#0F172A] block">{t.necessaryLabel}</span>
              <span className="text-[#64748B]">{t.necessaryDesc}</span>
            </div>
            <input
              type="checkbox"
              checked
              disabled
              aria-label={t.necessaryLabel}
              className="mt-0.5 h-4 w-4 accent-[#1D4ED8]"
            />
          </div>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <span className="font-semibold text-[#0F172A] block">{t.analyticsLabel}</span>
              <span className="text-[#64748B]">{t.analyticsDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1D4ED8] cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <span className="font-semibold text-[#0F172A] block">{t.marketingLabel}</span>
              <span className="text-[#64748B]">{t.marketingDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={marketingEnabled}
              onChange={(e) => setMarketingEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1D4ED8] cursor-pointer"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleAcceptAll}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
        >
          {t.acceptAllBtn}
        </button>

        {showDetails ? (
          <button
            type="button"
            onClick={handleSaveCustom}
            className="px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
          >
            {t.savePrefsBtn}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNecessaryOnly}
            className="px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
          >
            {t.necessaryOnlyBtn}
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[#475467] hover:text-[#0F172A] transition-colors cursor-pointer ml-auto"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.customizeBtn}</span>
        </button>
      </div>
    </aside>
  );
}
