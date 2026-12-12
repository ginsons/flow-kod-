import { CASE_STUDIES } from '../data/catalog';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

interface CaseStudiesSectionProps {
  lang: Language;
}

export function CaseStudiesSection({ lang }: CaseStudiesSectionProps) {
  const t = TRANSLATIONS[lang].cases;

  return (
    <section id="projekti" className="py-16 md:py-24 border-b border-[#E4E7EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#1D4ED8] mb-2">
              {t.kicker}
            </p>
            <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-[#0F172A] text-balance">
              {t.heading}
            </h2>
          </div>
          <p className="text-sm text-[#475467] max-w-sm leading-relaxed">
            {t.lead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {t.items.map((project) => {
            const mediaMatch = CASE_STUDIES.find((c) => c.id === project.id) || CASE_STUDIES[0];
            return (
              <article
                key={project.id}
                className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#F1F5F9] border-b border-[#E4E7EC] overflow-hidden">
                    <ResilientImage
                      src={mediaMatch.imageSrc}
                      alt={project.imageAlt}
                      className="w-full h-full object-cover"
                      fallbackTitle={project.title}
                    />
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-3">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.duration}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#0F172A] leading-snug mb-3">
                      {project.title}
                    </h3>

                    <p className="text-sm text-[#475467] leading-relaxed mb-5">
                      {project.summary}
                    </p>

                    <div className="py-3.5 border-y border-[#E4E7EC] mb-5">
                      <span className="font-mono-num text-2xl font-semibold text-[#1D4ED8] block">
                        {project.metricValue}
                      </span>
                      <span className="text-xs text-[#475467] mt-0.5 block">
                        {project.metricContext}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <blockquote className="text-xs text-[#334155] leading-relaxed italic mb-3">
                    “{project.quote}”
                  </blockquote>
                  <div className="text-xs">
                    <span className="font-semibold text-[#0F172A]">{project.author}</span>
                    <span className="text-[#64748B]"> — {project.authorRole}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
