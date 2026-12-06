import { useEffect, useState } from "react";
import { LanguageProvider } from "./context/LanguageContext";
import { ProfileProvider } from "./context/ProfileContext";
import Main from "./pages/Main";
import PortfolioPage from "./pages/PortfolioPage";

const normalizePath = (pathname = "/") => {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return clean === "/portfolio" ? "/portofolio" : clean;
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
  const isPortfolioPage = currentPath === "/portofolio";

  return (
    <LanguageProvider>
      <ProfileProvider>
        {isPortfolioPage ? <PortfolioPage /> : <Main />}
      </ProfileProvider>
    </LanguageProvider>
  );
};

export default App;
