import { ArrowRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { BasePackageId } from '../data/catalog';
import { Language, TRANSLATIONS } from '../i18n/translations';
import heroStudioJpg from '../assets/images/hero_studio_showcase_1794654652425.jpg';

interface HeroSectionProps {
  lang: Language;
  onSelectPackage: (packageId: BasePackageId) => void;
}

export function HeroSection({ lang, onSelectPackage }: HeroSectionProps) {
  const t = TRANSLATIONS[lang].hero;

  return (
    <section id="sakums" className="pt-10 pb-16 md:pt-16 md:pb-24 border-b border-[#E4E7EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* 2-Column Asymmetric Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-[#475467] tracking-wide mb-5">
                {t.kicker}
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-bold tracking-tight text-[#0F172A] text-balance mb-6">
                {t.headline}
              </h1>

              <p className="text-base md:text-[17px] leading-[1.65] text-[#475467] max-w-[54ch] mb-8">
                {t.leadPre}
                <strong className="font-semibold text-[#0F172A]">€390</strong>
                {t.leadMid}
                <strong className="font-semibold text-[#0F172A]">€1 290</strong>
                {t.leadPost}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectPackage('landing')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                >
                  <span>{t.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href="#pakalpojumi"
                  className="inline-flex items-center justify-center px-5 py-3.5 text-sm font-semibold text-[#0F172A] bg-white border border-[#E4E7EC] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {t.secondaryCta}
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E4E7EC] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475467]">
              <span>{t.trustItems[0]}</span>
              <span aria-hidden="true">·</span>
              <span>{t.trustItems[1]}</span>
              <span aria-hidden="true">·</span>
              <span>{t.trustItems[2]}</span>
            </div>
          </div>

          {/* Right Column: Dominant 16:9 Studio Visual (priority eager load, full original quality) */}
          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-xl overflow-hidden border border-[#E4E7EC] bg-white min-h-[260px]">
              <ResilientImage
                priority
                src={heroStudioJpg}
                alt={t.imageAlt}
                className="w-full h-64 sm:h-80 lg:h-full object-cover"
                fallbackTitle={t.imageFallback}
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Pricing & Key Metrics Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E4E7EC] bg-white rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E4E7EC]">
          <button
            type="button"
            onClick={() => onSelectPackage('landing')}
            className="p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
          >
            <span className="block text-xs font-medium text-[#475467] mb-1.5">
              {t.strip.landingLabel}
            </span>
            <span className="font-mono-num text-2xl md:text-3xl font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
              €390
            </span>
            <span className="block text-xs text-[#64748B] mt-1">
              {t.strip.landingSub}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPackage('ecommerce')}
            className="p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
          >
            <span className="block text-xs font-medium text-[#475467] mb-1.5">
              {t.strip.ecomLabel}
            </span>
            <span className="font-mono-num text-2xl md:text-3xl font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
              €1 290
            </span>
            <span className="block text-xs text-[#64748B] mt-1">
              {t.strip.ecomSub}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPackage('custom')}
            className="p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
          >
            <span className="block text-xs font-medium text-[#475467] mb-1.5">
              {t.strip.customLabel}
            </span>
            <span className="font-display text-xl md:text-2xl font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors leading-[1.3]">
              {t.strip.customPrice}
            </span>
            <span className="block text-xs text-[#64748B] mt-1.5">
              {t.strip.customSub}
            </span>
          </button>

          <a
            href="#automatizacija"
            className="p-6 text-left hover:bg-[#F8FAFC] transition-colors group block"
          >
            <span className="block text-xs font-medium text-[#475467] mb-1.5">
              {t.strip.autoLabel}
            </span>
            <span className="font-mono-num text-2xl md:text-3xl font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
              + €160
            </span>
            <span className="block text-xs text-[#64748B] mt-1">
              {t.strip.autoSub}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
