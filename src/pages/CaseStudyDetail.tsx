import { ArrowLeft, ArrowUpRight, CheckCircle2, Lightbulb, Target, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ButtonLink } from "../components/ButtonLink";
import { CaseStudyCard } from "../components/CaseStudyCard";
import { Reveal } from "../components/Reveal";
import { Seo } from "../components/Seo";
import { caseStudies as seededCaseStudies, type CaseStudy } from "../data/content";
import { getBackendCaseStudies } from "../utils/api";
import { caseStudyPath, useInitialData } from "../utils/renderContext";
import { NotFound } from "./NotFound";

export function CaseStudyDetail() {
  const { slug } = useParams();
  const initialStudies = useInitialData().caseStudies;
  const [studies, setStudies] = useState<CaseStudy[] | undefined>(initialStudies);

  useEffect(() => {
    if (initialStudies) return;
    getBackendCaseStudies("Published").then(setStudies).catch(() => setStudies(seededCaseStudies));
  }, [initialStudies]);

  if (!studies) {
    return <div className="grid min-h-[50vh] place-items-center bg-white font-semibold text-rysen-charcoal/60">Loading case study…</div>;
  }

  const study = studies.find((item) => caseStudyPath(item) === `/case-studies/${slug}` || item.id === slug);
  if (!study) return <NotFound />;

  const sections = [
    { title: "The challenge", items: study.challenge, icon: Target, dark: false },
    { title: "The solution", items: study.solution, icon: Lightbulb, dark: false },
    { title: "Measured impact", items: study.impact, icon: TrendingUp, dark: true },
  ];
  const related = studies.filter((item) => item.id !== study.id).slice(0, 2);

  return (
    <>
      <Seo
        title={study.title}
        description={`${study.practiceArea} case study. ${study.challenge[0] ?? ""} Impact: ${study.impact[0] ?? ""}`}
        path={caseStudyPath(study)}
        image={study.image}
      />
      <section className="page-hero">
        <div className="mx-auto grid max-w-7xl items-end gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <Reveal>
            <p className="eyebrow">{study.practiceArea}</p>
            <h1 className="hero-title max-w-5xl">{study.title}</h1>
          </Reveal>
          <Reveal delay={0.1}>
            <img src={study.image} alt={study.imageAlt} className="aspect-[16/10] w-full rounded-lg object-cover shadow-executive" />
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ButtonLink to="/case-studies" variant="secondary" showIcon={false}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All case studies</ButtonLink>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {sections.map(({ title, items, icon: Icon, dark }) => (
              <Reveal key={title}>
                <section className={`h-full min-w-0 rounded-xl p-6 sm:p-7 ${dark ? "bg-rysen-ink text-white" : "bg-rysen-soft text-rysen-ink"}`}>
                  <Icon className="mb-4 h-6 w-6 text-rysen-orange" aria-hidden="true" />
                  <h2 className="text-2xl font-semibold">{title}</h2>
                  <ul className="mt-5 space-y-5">
                    {items.map((item, index) => <li key={index} className="flex items-start gap-3"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-rysen-orange" aria-hidden="true" /><span className={`break-words text-base leading-7 ${dark ? "text-white/85" : "text-rysen-charcoal/80"}`}>{item}</span></li>)}
                  </ul>
                </section>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex justify-end border-t border-rysen-ink/10 pt-8">
            <Link to="/contact" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-rysen-orange px-6 py-3 text-sm font-bold text-white transition hover:bg-rysen-ink">Discuss a similar challenge <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-rysen-soft">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <p className="eyebrow">More Case Studies</p>
              <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight text-rysen-ink md:text-5xl">More transformation stories.</h2>
            </Reveal>
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {related.map((item) => <CaseStudyCard key={item.id} study={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
