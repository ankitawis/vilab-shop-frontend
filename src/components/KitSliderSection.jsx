import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import KitCard from './KitCard';

export default function KitSliderSection({
  badge,
  badgeIcon,
  titlePrefix,
  titleHighlight,
  title,
  viewAllLink = '/listing',
  kits = [],
}) {
  const scrollerRef = useRef(null);

  if (!kits.length) return null;

  const scrollBy = (dir) => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#d62736]">
              {badgeIcon}
              <span>{badge}</span>
            </span>
          )}
          <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">
            {titlePrefix ? (
              <>
                {titlePrefix}{' '}
                <span className="border-b-[3px] border-[#d62736] pb-0.5 text-slate-900">
                  {titleHighlight}
                </span>
              </>
            ) : (
              <span className="border-b-[3px] border-[#d62736] pb-0.5">{title}</span>
            )}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll left"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#d62736] hover:text-[#d62736]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll right"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#d62736] hover:text-[#d62736]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <Link
            to={viewAllLink}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-sm transition hover:border-[#d62736] hover:text-[#d62736]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory"
      >
        {kits.map((kit) => (
          <div key={kit.id} className="w-[280px] shrink-0 snap-start sm:w-[300px]">
            <KitCard kit={kit} />
          </div>
        ))}
      </div>
    </section>
  );
}
