
import React, { useEffect, useState, useContext } from 'react';
import { CLASSES_DATA } from '../constants';
import type { User, UserData, QuizAttempt } from '../types';
import { LanguageContext } from '../context/LanguageContext';

interface ProfilePageProps {
  user: User;
}

interface AttemptWithNames extends QuizAttempt {
    className: string;
    subjectName: string;
    chapterName: string;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ user }) => {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const { getLocalizedString, t, language } = useContext(LanguageContext);

  useEffect(() => {
    const usersStr = localStorage.getItem('ncert_scholar_users');
    if (usersStr) {
      const users: UserData = JSON.parse(usersStr);
      const userAttempts = users[user.username]?.quizAttempts || [];
      const sortedAttempts = userAttempts.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setAttempts(sortedAttempts);
    }
  }, [user.username]);

  const getAttemptDetails = (attempt: QuizAttempt) => {
    const classData = CLASSES_DATA.find(c => c.id === attempt.classId);
    const subject = classData?.subjects.find(s => s.id === attempt.subjectId);
    const chapter = subject?.chapters.find(ch => ch.id === attempt.chapterId);
    return {
        className: classData ? getLocalizedString(classData.name) : 'Unknown Class',
        subjectName: subject ? getLocalizedString(subject.name) : 'Unknown Subject',
        chapterName: chapter ? getLocalizedString(chapter.name) : 'Unknown Chapter',
    };
  };

  const groupedAttempts = attempts.reduce((acc, attempt) => {
    const details = getAttemptDetails(attempt);
    const key = `${details.className} - ${details.subjectName} - ${details.chapterName}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(attempt);
    return acc;
  }, {} as Record<string, QuizAttempt[]>);


  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <div className="flex items-center space-x-6">
          <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white text-5xl font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-800">{user.username}</h1>
            <p className="text-gray-500">{t('totalQuizzesTaken')} {attempts.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">{t('quizHistory')}</h2>
        {Object.keys(groupedAttempts).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedAttempts).map(([chapterKey, chapterAttempts]) => (
              <div key={chapterKey} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-bold text-xl text-orange-600 mb-3">{chapterKey}</h3>
                <ul className="space-y-2">
                  {chapterAttempts.map((attempt, index) => {
                    const percentage = Math.round((attempt.totalQuestions > 0 ? (attempt.score / attempt.totalQuestions) : 0) * 100);
                    return (
                       <li key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                         <div>
                            <span className="font-semibold">{t('attempt')} {chapterAttempts.length - index}:</span>
                            <span className="text-gray-600 ml-4">
                                {new Date(attempt.date).toLocaleString()}
                            </span>
                         </div>
                         <div className={`font-bold text-lg ${percentage >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                           {attempt.score}/{attempt.totalQuestions} ({percentage}%)
                         </div>
                       </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-10">{t('noQuizzes')}</p>
        )}
      </div>
    </div>
  );
};