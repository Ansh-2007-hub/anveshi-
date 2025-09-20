import React, { useContext } from 'react';
import type { User, Language } from '../types';
import { LanguageContext } from '../context/LanguageContext';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onNavigate: (page: 'home' | 'profile') => void;
}

const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const LanguageSwitcher: React.FC = () => {
    const { language, setLanguage } = useContext(LanguageContext);
    const languages: { code: Language; label: string }[] = [
        { code: 'en', label: 'EN' },
        { code: 'hi', label: 'HI' },
        { code: 'pa', label: 'PA' },
    ];

    return (
        <div className="flex items-center space-x-1 bg-gray-100 rounded-full p-1">
            {languages.map(lang => (
                <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors duration-300 ${language === lang.code ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                >
                    {lang.label}
                </button>
            ))}
        </div>
    );
};

export const Header: React.FC<HeaderProps> = ({ user, onLogout, onNavigate }) => {
  const { t } = useContext(LanguageContext);
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-orange-600 cursor-pointer" onClick={() => onNavigate('home')}>Anveshi</h1>
          </div>
          <div className="flex items-center space-x-4">
             <LanguageSwitcher />
            <span className="text-gray-700 hidden sm:block">{t('welcomeMessage')}, <span className="font-semibold">{user.username}</span>!</span>
            <button onClick={() => onNavigate('home')} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-orange-600 transition" title={t('homeTitle')}>
                <HomeIcon />
            </button>
            <button onClick={() => onNavigate('profile')} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-orange-600 transition" title={t('profileTitle')}>
                <UserIcon/>
            </button>
            <button onClick={onLogout} className="p-2 rounded-full text-gray-500 hover:bg-red-100 hover:text-red-600 transition" title={t('logoutTitle')}>
                <LogoutIcon />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};