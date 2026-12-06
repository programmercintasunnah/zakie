import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  buildPortfolioData,
  filterPortfolioData,
} from "../utils/portfolioData";
import PortfolioDocument from "./PortfolioDocument";

const PortfolioPrint = ({ lang, selectedProjectIds, onDone }) => {
  const data = useMemo(() => {
    const fullData = buildPortfolioData(lang);
    return filterPortfolioData(fullData, selectedProjectIds);
  }, [lang, selectedProjectIds]);

  useEffect(() => {
    const previousTitle = document.title;
    const safeName = (data.name || "Portfolio").replace(/\s+/g, "-");
    document.title = `${safeName}-Portfolio-${lang.toUpperCase()}`;

    const handleAfterPrint = () => {
      document.title = previousTitle;
      onDone?.();
    };

    window.addEventListener("afterprint", handleAfterPrint);
    const timeout = window.setTimeout(() => window.print(), 150);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("afterprint", handleAfterPrint);
      document.title = previousTitle;
    };
  }, [data.name, lang, onDone]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="print-only print-document" aria-hidden="true">
      <PortfolioDocument data={data} t={data.t} />
    </div>,
    document.body
  );
};

export default PortfolioPrint;
