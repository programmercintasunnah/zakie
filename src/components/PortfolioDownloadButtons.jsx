import { useCallback, useId, useState } from "react";
import { FaDownload, FaFilePdf } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import PortfolioPrint from "./PortfolioPrint";

const ALIGN_CLASSES = {
  "start-sm-end": "items-start sm:items-end sm:text-right",
  "center-sm-end": "items-center text-center sm:items-end sm:text-right",
};

const PortfolioDownloadButtons = ({
  className = "",
  selectedProjectIds,
  selectedCount = 0,
  variant = "full",
  disabled = false,
  align = "start-sm-end",
}) => {
  const { t } = useLanguage();
  const [printLang, setPrintLang] = useState(null);
  const hintId = useId();

  const handleDone = useCallback(() => setPrintLang(null), []);
  const isFiltered = variant === "filtered";
  const hint = disabled
    ? t.portfolio.downloadPdfDisabled
    : isFiltered
      ? t.portfolio.downloadPdfHintFiltered.replace(
          "{count}",
          String(selectedCount)
        )
      : t.portfolio.downloadPdfHintFull;

  return (
    <div
      className={`no-print flex flex-col gap-2 ${
        ALIGN_CLASSES[align] || ALIGN_CLASSES["start-sm-end"]
      } ${className}`}
    >
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <FaFilePdf
          className="text-brand-600 dark:text-brand-400"
          aria-hidden="true"
        />
        {t.portfolio.downloadPdfTitle}
      </span>
      <div
        role="group"
        aria-label={t.portfolio.pdfLanguage}
        className="inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={() => setPrintLang("id")}
          disabled={disabled}
          aria-label={t.portfolio.downloadPdfId}
          aria-describedby={hintId}
          className="inline-flex items-center gap-2 border-r border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300"
        >
          <FaDownload aria-hidden="true" />
          {t.portfolio.pdfIndonesia}
        </button>
        <button
          type="button"
          onClick={() => setPrintLang("en")}
          disabled={disabled}
          aria-label={t.portfolio.downloadPdfEn}
          aria-describedby={hintId}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300"
        >
          <FaDownload aria-hidden="true" />
          {t.portfolio.pdfEnglish}
        </button>
      </div>
      <p
        id={hintId}
        className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400"
      >
        {hint}
      </p>
      {printLang && (
        <PortfolioPrint
          lang={printLang}
          selectedProjectIds={selectedProjectIds}
          onDone={handleDone}
        />
      )}
    </div>
  );
};

export default PortfolioDownloadButtons;
