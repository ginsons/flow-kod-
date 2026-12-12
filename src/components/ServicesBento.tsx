import { ArrowUpRight, Check } from 'lucide-react';
import { BasePackageId } from '../data/catalog';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';
import automationJpg from '../assets/images/automation_systems_visual_1794654652802.jpg';

interface ServicesBentoProps {
  lang: Language;
  onSelectPackage: (packageId: BasePackageId, preselectAutomation?: boolean) => void;
}

export function ServicesBento({ lang, onSelectPackage }: ServicesBentoProps) {
  const bundle = TRANSLATIONS[lang];
  const t = bundle.services;
  const landing = bundle.packages.landing;
  const ecommerce = bundle.packages.ecommerce;
  const custom = bundle.packages.custom;

  return (
    <section id="pakalpojumi" className="py-16 md:py-24 border-b border-[#E4E7EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#1D4ED8] mb-2">
            {t.kicker}
          </p>
          <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-[#0F172A] text-balance mb-4">
            {t.heading}
          </h2>
          <p className="text-base text-[#475467] leading-relaxed">
            {t.lead}
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 01: Standarta Landing Page - €390 */}
          <article className="bg-white border border-[#E4E7EC] rounded-xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <span className="font-mono-num text-xs font-medium text-[#64748B]">
                  01. {landing.subtitle}
                </span>
                <span className="font-mono-num text-2xl font-semibold text-[#0F172A]">
                  {landing.priceDisplay}
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                {landing.title}
              </h3>

              <p className="text-sm text-[#475467] leading-relaxed mb-6">
                {landing.description}
              </p>

              <ul className="space-y-2.5 mb-8">
                {landing.includedFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-[#334155]">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 border-t border-[#E4E7EC] flex items-center justify-between gap-4">
              <span className="text-xs text-[#64748B]">{landing.deliveryEstimate}</span>
              <button
                type="button"
                onClick={() => onSelectPackage('landing')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.chooseLandingCta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 02: Profesionāls Interneta Veikals - €1 290 (Featured col-span-2) */}
          <article className="lg:col-span-2 bg-white border border-[#1D4ED8]/30 rounded-xl p-7 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                <span className="font-mono-num text-xs font-medium text-[#1D4ED8]">
                  02. {ecommerce.subtitle}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xs text-[#64748B]">{t.basePriceLabel}</span>
                  <span className="font-mono-num text-3xl font-semibold text-[#0F172A]">
                    {ecommerce.priceDisplay}
                  </span>
                </div>
              </div>

              <h3 className="font-display text-2xl font-bold text-[#0F172A] mb-3">
                {ecommerce.title}
              </h3>

              <p className="text-sm md:text-base text-[#475467] leading-relaxed max-w-2xl mb-6">
                {ecommerce.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                {ecommerce.includedFeatures.map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-sm text-[#334155]">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-[#64748B]">
                {ecommerce.deliveryEstimate} · {t.ecomFooterNote}
              </span>
              <button
                type="button"
                onClick={() => onSelectPackage('ecommerce')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.chooseEcomCta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 03: Biznesa Automatizācijas Sistēmas (Dark obsidian anchor col-span-2) */}
          <article
            id="automatizacija"
            className="lg:col-span-2 bg-[#0B0F17] text-[#F8FAFC] rounded-xl overflow-hidden border border-[#1E293B] grid grid-cols-1 md:grid-cols-12"
          >
            <div className="md:col-span-7 p-7 md:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#60A5FA] mb-3 tracking-wide">
                  {t.autoKicker}
                </p>
                <h3 className="font-display text-2xl font-bold text-white mb-3 text-balance">
                  {t.autoHeading}
                </h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed mb-6">
                  {t.autoLead}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">
                  {bundle.automationPillars.map((pillar) => (
                    <div key={pillar.index} className="pt-3 border-t border-[#1E293B]">
                      <span className="font-mono-num text-xs text-[#60A5FA] block mb-1">
                        {pillar.index}.
                      </span>
                      <h4 className="text-sm font-semibold text-white mb-1">{pillar.title}</h4>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">{pillar.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1E293B]">
                <span className="text-xs text-[#94A3B8]">
                  {t.autoIntegrationsNote}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectPackage('landing', true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0B0F17] bg-white hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.autoCta}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="md:col-span-5 min-h-[240px] bg-[#0F172A]">
              <ResilientImage
                src={automationJpg}
                alt={t.autoImageAlt}
                className="w-full h-full object-cover"
                fallbackTitle={t.autoImageFallback}
              />
            </div>
          </article>

          {/* Card 04: Lielāki Projekti - Pēc vienošanās */}
          <article className="bg-white border border-[#E4E7EC] rounded-xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <span className="font-mono-num text-xs font-medium text-[#64748B]">
                  03. {custom.subtitle}
                </span>
                <span className="font-display text-base font-semibold text-[#0F172A]">
                  {custom.priceDisplay}
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-3">
                {custom.title}
              </h3>

              <p className="text-sm text-[#475467] leading-relaxed mb-6">
                {custom.description}
              </p>

              <ul className="space-y-2.5 mb-8">
                {custom.includedFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-[#334155]">
                    <Check className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 border-t border-[#E4E7EC] flex items-center justify-between gap-4">
              <span className="text-xs text-[#64748B]">{custom.deliveryEstimate}</span>
              <button
                type="button"
                onClick={() => onSelectPackage('custom')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.customCta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
