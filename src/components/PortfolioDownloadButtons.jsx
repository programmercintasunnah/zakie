import { useCallback, useState } from "react";
import { FaFilePdf } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import PortfolioPrint from "./PortfolioPrint";

const PortfolioDownloadButtons = ({ className = "" }) => {
  const { t } = useLanguage();
  const [printLang, setPrintLang] = useState(null);

  const handleDone = useCallback(() => setPrintLang(null), []);

  return (
    <div className={`no-print flex flex-wrap items-center gap-2 ${className}`}>
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <FaFilePdf
          className="text-brand-600 dark:text-brand-400"
          aria-hidden="true"
        />
        {t.portfolio.downloadPdfTitle}
      </span>
      <button
        type="button"
        onClick={() => setPrintLang("id")}
        aria-label={t.portfolio.downloadPdfId}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setPrintLang("en")}
        aria-label={t.portfolio.downloadPdfEn}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
      >
        EN
      </button>
      {printLang && <PortfolioPrint lang={printLang} onDone={handleDone} />}
    </div>
  );
};

export default PortfolioDownloadButtons;
