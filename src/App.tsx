import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesBento } from './components/ServicesBento';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ProjectConfiguratorForm } from './components/ProjectConfiguratorForm';
import { Footer } from './components/Footer';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { AddonCategory, BASE_PACKAGES, BasePackageId } from './data/catalog';
import { detectInitialLanguage, Language, TRANSLATIONS } from './i18n/translations';
import {
  getSavedConsent,
  initTrackingAndConsent,
  trackPackageSelected,
} from './utils/tracking';

export default function App() {
  const [lang, setLang] = useState<Language>(() => detectInitialLanguage());
  const [selectedPackageId, setSelectedPackageId] = useState<BasePackageId>('landing');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<AddonCategory | 'all'>('all');
  const [showCookieBanner, setShowCookieBanner] = useState<boolean>(() => getSavedConsent() === null);

  useEffect(() => {
    initTrackingAndConsent();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].meta.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', TRANSLATIONS[lang].meta.description);
    }
  }, [lang]);

  const handleChangeLang = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem('nordkods_lang', nextLang);
    } catch {
      // Ignore storage errors
    }
  };

  const scrollToForm = () => {
    const formSection = document.getElementById('anketa');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPackage = (packageId: BasePackageId, preselectAutomation = false) => {
    setSelectedPackageId(packageId);
    const pkg = BASE_PACKAGES.find((item) => item.id === packageId);
    if (pkg) {
      trackPackageSelected(pkg.id, TRANSLATIONS[lang].packages[pkg.id].title, pkg.basePrice);
    }
    if (preselectAutomation) {
      setActiveCategoryFilter('automation');
    }
    scrollToForm();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      <Header lang={lang} onChangeLang={handleChangeLang} onOpenBrief={scrollToForm} />

      <main className="flex-1">
        <HeroSection lang={lang} onSelectPackage={(id) => handleSelectPackage(id)} />
        <ServicesBento lang={lang} onSelectPackage={handleSelectPackage} />
        <ProjectConfiguratorForm
          lang={lang}
          selectedPackageId={selectedPackageId}
          onChangePackage={setSelectedPackageId}
          activeCategoryFilter={activeCategoryFilter}
          onChangeCategoryFilter={setActiveCategoryFilter}
        />
        <CaseStudiesSection lang={lang} />
      </main>

      <Footer lang={lang} onOpenCookieSettings={() => setShowCookieBanner(true)} />

      <CookieConsentBanner
        lang={lang}
        isOpen={showCookieBanner}
        onClose={() => setShowCookieBanner(false)}
      />
    </div>
  );
}
