import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Language, SUPPORTED_LANGUAGES, TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenBrief: () => void;
}

export function Header({ lang, onChangeLang, onOpenBrief }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = TRANSLATIONS[lang].nav;

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8FA]/95 backdrop-blur-md border-b border-[#E4E7EC]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#sakums"
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          Kodsflow
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Galvenā navigācija"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475467]"
        >
          <a
            href="#pakalpojumi"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.services}
          </a>
          <a
            href="#automatizacija"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.automation}
          </a>
          <a
            href="#anketa"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.brief}
          </a>
          <a
            href="#projekti"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.projects}
          </a>
        </nav>

        {/* Zone 3: Language Switcher (LV / EN / RU) + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label={t.languageLabel}
            className="inline-flex items-center p-0.5 bg-[#EEF2F6] border border-[#E4E7EC] rounded-lg shrink-0"
          >
            {SUPPORTED_LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  aria-pressed={active}
                  title={item.name}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenBrief}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            {t.cta}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E7EC] bg-white text-[#0F172A] hover:bg-[#F1F5F9] transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E4E7EC] bg-white px-6 py-4 space-y-3">
          <nav aria-label="Mobilā navigācija" className="flex flex-col space-y-2.5 text-sm font-medium text-[#334155]">
            <a href="#pakalpojumi" onClick={handleLinkClick} className="py-1.5 hover:text-[#1D4ED8]">
              {t.services}
            </a>
            <a href="#automatizacija" onClick={handleLinkClick} className="py-1.5 hover:text-[#1D4ED8]">
              {t.automation}
            </a>
            <a href="#anketa" onClick={handleLinkClick} className="py-1.5 hover:text-[#1D4ED8]">
              {t.brief}
            </a>
            <a href="#projekti" onClick={handleLinkClick} className="py-1.5 hover:text-[#1D4ED8]">
              {t.projects}
            </a>
          </nav>
          <button
            type="button"
            onClick={() => {
              handleLinkClick();
              onOpenBrief();
            }}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors"
          >
            {t.cta}
          </button>
        </div>
      )}
    </header>
  );
}
