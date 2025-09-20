import React, { useState, useContext } from 'react';
import type { UserData } from '../types';
import { LanguageContext } from '../context/LanguageContext';

interface AuthProps {
  onLoginSuccess: () => void;
}

const USERS_DB_KEY = 'ncert_scholar_users';

const getUsers = (): UserData => {
  try {
    const users = localStorage.getItem(USERS_DB_KEY);
    return users ? JSON.parse(users) : {};
  } catch (error) {
    console.error("Failed to parse users from localStorage", error);
    return {};
  }
};

const setUsers = (users: UserData) => {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
};

export const AuthPage: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const { t } = useContext(LanguageContext);
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Username and password are required.');
      return;
    }
    setError('');

    const users = getUsers();

    if (isLoginView) {
      if (users[username] && users[username].password === password) {
        sessionStorage.setItem('currentUser', username);
        onLoginSuccess();
      } else {
        setError('Invalid username or password.');
      }
    } else { // Register view
      if (users[username]) {
        setError('Username already exists.');
      } else {
        const newUsers: UserData = { ...users, [username]: { password, quizAttempts: [] } };
        setUsers(newUsers);
        sessionStorage.setItem('currentUser', username);
        onLoginSuccess();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-200 to-yellow-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-105 duration-300">
        <div className="text-center mb-8">
          <span className="text-6xl">🎓</span>
          <h1 className="text-4xl font-bold text-orange-600">Anveshi</h1>
          <p className="text-gray-500 mt-2">{t('tagline')}</p>
        </div>
        <form onSubmit={handleAuth}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
              {t('usernameLabel')}
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
              placeholder={t('usernameLabel')}
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
              {t('passwordLabel')}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
              placeholder={t('passwordLabel')}
            />
          </div>
          {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition duration-300"
            >
              {isLoginView ? t('loginButton') : t('registerButton')}
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-gray-600 mt-8">
          {isLoginView ? t('firstTime') : t('alreadyAccount')}
          <button
            onClick={() => {
              setIsLoginView(!isLoginView);
              setError('');
            }}
            className="font-bold text-orange-500 hover:text-orange-700 ml-2"
          >
            {isLoginView ? t('registerLink') : t('signInLink')}
          </button>
        </p>
      </div>
    </div>
  );
};