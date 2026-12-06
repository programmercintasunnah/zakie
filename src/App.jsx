import { useEffect, useState } from "react";
import { LanguageProvider } from "./context/LanguageContext";
import { ProfileProvider } from "./context/ProfileContext";
import experiencesData from "./data/experiences.json";
import Main from "./pages/Main";
import PortfolioPage from "./pages/PortfolioPage";
import CompanyPortfolioPage from "./pages/CompanyPortfolioPage";

const COMPANY_SLUGS = new Set(
  (experiencesData.experiences || [])
    .map((item) => item.slug)
    .filter(Boolean)
);

const normalizePath = (pathname = "/") => {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/portfolio") return "/portofolio";
  if (clean === "/pribadi") return "/personal";
  if (clean === "/ibnumasud") return "/ibnu-masud";
  return clean;
};

const getBrowserPath = () => {
  if (typeof window === "undefined") return "/";
  return normalizePath(window.location.pathname);
};

const App = ({ path }) => {
  const [browserPath, setBrowserPath] = useState(getBrowserPath);

  useEffect(() => {
    if (path) return undefined;

    const handlePopState = () => setBrowserPath(getBrowserPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [path]);

  const currentPath = path ? normalizePath(path) : browserPath;
  const slug = currentPath.slice(1);
  const isPortfolioPage = currentPath === "/portofolio";
  const isCompanyPage = slug === "personal" || COMPANY_SLUGS.has(slug);

  let page = <Main />;
  if (isPortfolioPage) {
    page = <PortfolioPage />;
  } else if (isCompanyPage) {
    page = <CompanyPortfolioPage slug={slug} />;
  }

  return (
    <LanguageProvider>
      <ProfileProvider>{page}</ProfileProvider>
    </LanguageProvider>
  );
};

export default App;
