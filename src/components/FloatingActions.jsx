import { FaBriefcase, FaFilePdf } from "react-icons/fa";
import { useProfile } from "../context/ProfileContext";
import { useLanguage } from "../context/LanguageContext";

const FloatingActions = () => {
  const { cvLink } = useProfile();
  const { t } = useLanguage();

  return (
    <div
      role="region"
      aria-label={t.floating.label}
      className="no-print fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6"
    >
      <a
        href="#portfolio"
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 dark:hover:border-brand-500 dark:hover:text-brand-300 sm:text-sm"
      >
        <FaBriefcase
          aria-hidden="true"
          className="text-brand-600 dark:text-brand-400"
        />
        <span>{t.floating.portfolio}</span>
      </a>

      <a
        href={cvLink || "#"}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 sm:text-sm"
      >
        <FaFilePdf aria-hidden="true" />
        <span>{t.floating.downloadCv}</span>
      </a>
    </div>
  );
};

export default FloatingActions;
