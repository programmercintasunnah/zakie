import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaLaptopCode } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";

const VARIANT_BOX_CLASSES = {
  card: "aspect-[16/10] bg-slate-50 dark:bg-slate-800",
  modal:
    "aspect-[16/10] max-h-[320px] rounded-xl bg-slate-100 dark:bg-slate-800",
  featured:
    "aspect-[16/10] max-h-[420px] rounded-xl bg-slate-100 dark:bg-slate-800",
};

const VARIANT_PADDING_CLASSES = {
  card: "p-4",
  modal: "p-3 sm:p-4",
  featured: "p-4 sm:p-5",
};

export const getProjectImages = (project) => {
  const list = [];
  if (project?.screenshot) list.push(project.screenshot);
  [project?.screenshots, project?.images].forEach((group) => {
    if (Array.isArray(group)) {
      group.forEach((src) => {
        if (src && !list.includes(src)) list.push(src);
      });
    }
  });
  return list;
};

const ProjectImageCarousel = ({
  project,
  variant = "card",
  autoPlayInterval = 3500,
}) => {
  const { t } = useLanguage();
  const images = getProjectImages(project);

  const [state, setState] = useState({
    projectKey: project?.id,
    index: 0,
  });
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const activeIndex =
    state.projectKey === project?.id && state.index < images.length
      ? state.index
      : 0;

  const setIndex = (updater) => {
    setState((current) => {
      const baseIndex =
        current.projectKey === project?.id && current.index < images.length
          ? current.index
          : 0;
      const nextIndex =
        typeof updater === "function" ? updater(baseIndex) : updater;
      return { projectKey: project?.id, index: nextIndex };
    });
  };

  useEffect(() => {
    if (images.length <= 1 || paused) return undefined;

    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const projectKey = project?.id;
    const totalImages = images.length;

    const timer = window.setInterval(() => {
      setState((current) => {
        const baseIndex =
          current.projectKey === projectKey && current.index < totalImages
            ? current.index
            : 0;
        return {
          projectKey,
          index: (baseIndex + 1) % totalImages,
        };
      });
    }, autoPlayInterval);

    return () => window.clearInterval(timer);
  }, [images.length, paused, autoPlayInterval, project?.id]);

  if (images.length === 0) {
    if (variant !== "card") return null;

    return (
      <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 dark:from-brand-950 dark:to-slate-800">
        <FaLaptopCode
          size={44}
          className="text-brand-300 dark:text-brand-500"
          aria-hidden="true"
        />
      </div>
    );
  }

  const boxClass = VARIANT_BOX_CLASSES[variant] || VARIANT_BOX_CLASSES.card;
  const padClass =
    VARIANT_PADDING_CLASSES[variant] || VARIANT_PADDING_CLASSES.card;

  if (images.length === 1) {
    return (
      <div
        className={`flex w-full items-center justify-center ${boxClass} ${padClass}`}
      >
        <img
          src={images[0]}
          alt={`Screenshot ${project.name}`}
          loading={variant === "card" ? "lazy" : "eager"}
          decoding="async"
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  const goPrev = () => {
    setIndex((current) => (current - 1 + images.length) % images.length);
  };

  const goNext = () => {
    setIndex((current) => (current + 1) % images.length);
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches?.[0]?.clientX;
    if (typeof endX !== "number") return;

    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (delta > 40) goPrev();
    else if (delta < -40) goNext();
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t.portfolio.carouselLabel.replace("{name}", project.name)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`group relative w-full overflow-hidden ${boxClass}`}
    >
      <div
        className="flex h-full w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {images.map((src, idx) => (
          <div
            key={src}
            className={`flex h-full w-full shrink-0 items-center justify-center ${padClass}`}
          >
            <img
              src={src}
              alt={`Screenshot ${project.name} (${idx + 1}/${images.length})`}
              loading={variant === "card" && idx > 0 ? "lazy" : "eager"}
              decoding="async"
              className="h-full w-full rounded-lg object-contain"
            />
          </div>
        ))}
      </div>

      <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-slate-900/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
        {activeIndex + 1} / {images.length}
      </span>

      <button
        type="button"
        onClick={goPrev}
        aria-label={t.portfolio.carouselPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/65 p-2 text-white shadow transition hover:bg-slate-900/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        <FaChevronLeft size={12} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label={t.portfolio.carouselNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/65 p-2 text-white shadow transition hover:bg-slate-900/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        <FaChevronRight size={12} aria-hidden="true" />
      </button>

      <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-900/60 px-2.5 py-1 backdrop-blur-sm">
        {images.map((src, idx) => (
          <button
            key={src}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={t.portfolio.carouselDot.replace(
              "{index}",
              String(idx + 1)
            )}
            aria-current={idx === activeIndex ? "true" : undefined}
            className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              idx === activeIndex
                ? "w-5 bg-white"
                : "w-2 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProjectImageCarousel;
