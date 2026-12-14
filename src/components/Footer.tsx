import { Language, TRANSLATIONS } from '../i18n/translations';

interface FooterProps {
  lang: Language;
  onOpenCookieSettings?: () => void;
}

export function Footer({ lang, onOpenCookieSettings }: FooterProps) {
  const bundle = TRANSLATIONS[lang];

  return (
    <footer className="bg-[#0B0F17] text-[#94A3B8] py-12">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#1E293B]">
          <div>
            <a
              href="#sakums"
              className="font-display text-lg font-bold tracking-tight text-white inline-block"
            >
              Kodsflow
            </a>
            <p className="text-xs text-[#94A3B8] mt-1.5">
              {bundle.footer.tagline}
            </p>
          </div>

          <nav aria-label="Kājenes navigācija" className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#CBD5E1]">
            <a href="#pakalpojumi" className="hover:text-white transition-colors">
              {bundle.nav.services}
            </a>
            <a href="#automatizacija" className="hover:text-white transition-colors">
              {bundle.nav.automation}
            </a>
            <a href="#anketa" className="hover:text-white transition-colors">
              {bundle.nav.brief}
            </a>
            <a href="#projekti" className="hover:text-white transition-colors">
              {bundle.nav.projects}
            </a>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>{bundle.footer.copyright}</span>
          <div className="flex flex-wrap items-center gap-4">
            <span>Freelancer Gints Damalts</span>
            <span aria-hidden="true">·</span>
            <a href="mailto:info@clipagentstudio.eu" className="hover:text-[#CBD5E1] transition-colors">
              info@clipagentstudio.eu
            </a>
            {onOpenCookieSettings && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="hover:text-[#CBD5E1] transition-colors cursor-pointer"
                >
                  {bundle.footer.cookieSettingsBtn}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
