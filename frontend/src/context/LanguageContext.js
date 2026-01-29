import { createContext, useContext, useState, useEffect } from "react";
import { getTranslation } from "../translations";

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("phews_language") || "en";
  });

  useEffect(() => {
    localStorage.setItem("phews_language", language);
  }, [language]);

  const t = (key) => getTranslation(language, key);

  const value = {
    language,
    setLanguage,
    t
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
