import { ArrowUpRight, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import type { CaseStudy } from "../data/content";
import { caseStudyPath } from "../utils/renderContext";

export function CaseStudyCard({ study }: { study: CaseStudy }) {
  return (
    <article className="h-full">
      <Link to={caseStudyPath(study)} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-rysen-ink/10 bg-white text-rysen-ink text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rysen-orange">
        <div className="relative w-full overflow-hidden bg-rysen-ink">
          <img src={study.image} alt={study.imageAlt} className="aspect-[16/9] w-full object-cover transition duration-700 group-hover:scale-[1.04] motion-reduce:transform-none" loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-rysen-ink/70 to-transparent" />
          <span className="absolute bottom-4 left-4 right-4 text-xs font-bold uppercase tracking-[0.16em] text-white">{study.practiceArea}</span>
        </div>
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <h3 className="font-display text-[1.7rem] leading-[1.15] text-rysen-ink">{study.title}</h3>
          <p className="mt-4 line-clamp-3 leading-7 text-rysen-charcoal/75">{study.challenge[0]}</p>
          {study.impact[0] && <div className="my-6 flex items-start gap-3 rounded-xl bg-rysen-soft p-4"><TrendingUp className="mt-1 h-5 w-5 shrink-0 text-rysen-orange" aria-hidden="true" /><p className="line-clamp-3 text-sm font-semibold leading-6">{study.impact[0]}</p></div>}
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-rysen-ink/10 pt-5 text-sm font-bold">
            Read the full case study
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rysen-orange text-white"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
          </div>
        </div>
      </Link>
    </article>
  );
}
