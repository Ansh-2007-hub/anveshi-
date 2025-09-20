import React, { createContext, useState, useEffect, ReactNode } from 'react';
import type { Language, LocalizedString } from '../types';
import { UI_TRANSLATIONS } from '../constants';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  getLocalizedString: (localizedString: LocalizedString) => string;
}

const defaultState: LanguageContextType = {
  language: 'en',
  setLanguage: () => {},
  t: () => '',
  getLocalizedString: () => '',
};

export const LanguageContext = createContext<LanguageContextType>(defaultState);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const savedLang = localStorage.getItem('anveshi_lang');
    return (savedLang && ['en', 'hi', 'pa'].includes(savedLang)) ? (savedLang as Language) : 'en';
  });

  useEffect(() => {
    localStorage.setItem('anveshi_lang', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return UI_TRANSLATIONS[key]?.[language] || key;
  };

  const getLocalizedString = (localizedString: LocalizedString): string => {
    return localizedString[language] || localizedString['en'];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, getLocalizedString }}>
      {children}
    </LanguageContext.Provider>
  );
};
