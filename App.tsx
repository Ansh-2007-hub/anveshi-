
import React, { useState, useEffect, useMemo } from 'react';
import type { User } from './types';
import { AuthPage } from './components/Auth';
import { Header } from './components/Header';
import { LearningContainer } from './components/Learning';
import { ProfilePage } from './components/Profile';
import { LanguageProvider } from './context/LanguageContext';

type Page = 'home' | 'profile';

const AppContent: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('home');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for a logged-in user
    const loggedInUser = sessionStorage.getItem('currentUser');
    if (loggedInUser) {
      setCurrentUser({ username: loggedInUser });
    }
    setIsLoading(false);
  }, []);

  const handleLogin = () => {
    const loggedInUser = sessionStorage.getItem('currentUser');
    if (loggedInUser) {
      setCurrentUser({ username: loggedInUser });
      setPage('home');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('currentUser');
    setCurrentUser(null);
    setPage('home');
  };

  const handleNavigate = (newPage: Page) => {
    setPage(newPage);
  };

  const content = useMemo(() => {
    if (!currentUser) {
      return <AuthPage onLoginSuccess={handleLogin} />;
    }

    switch (page) {
      case 'home':
        return <LearningContainer user={currentUser} />;
      case 'profile':
        return <ProfilePage user={currentUser} />;
      default:
        return <LearningContainer user={currentUser} />;
    }
  }, [currentUser, page]);
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-3xl font-bold">Loading...</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {currentUser && <Header user={currentUser} onLogout={handleLogout} onNavigate={handleNavigate} />}
      <main>
        {content}
      </main>
    </div>
  );
};

const App: React.FC = () => (
  <LanguageProvider>
    <AppContent />
  </LanguageProvider>
);


export default App;