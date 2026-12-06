import { createContext, useContext, useMemo } from "react";
import { buildPortfolioData } from "../utils/portfolioData";
import { useLanguage } from "./LanguageContext";

const ProfileContext = createContext(null);

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider = ({ children }) => {
  const { lang } = useLanguage();

  const value = useMemo(() => buildPortfolioData(lang), [lang]);

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
};
