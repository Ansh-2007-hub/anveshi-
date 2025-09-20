import React, { useState, useMemo, useContext, useEffect } from 'react';
import { CLASSES_DATA } from '../constants';
import type { QuizQuestion, UserData, QuizAttempt, User, ClassData, Subject, Chapter } from '../types';
import { LanguageContext } from '../context/LanguageContext';
import { generateQuiz } from '../api';
import { Capacitor } from '@capacitor/core';

// --- Reusable UI Components ---

const Card: React.FC<{ children: React.ReactNode; onClick: () => void; className?: string }> = ({ children, onClick, className = '' }) => (
  <div
    onClick={onClick}
    className={`bg-white group rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transform transition-all duration-300 cursor-pointer overflow-hidden ${className}`}
  >
    {children}
  </div>
);

const Breadcrumb: React.FC<{ path: { name: string, action?: () => void }[] }> = ({ path }) => {
  const { language } = useContext(LanguageContext);
  return (
    <nav className="mb-6 text-sm text-gray-500">
      {path.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-2">/</span>}
          {p.action ? (
            <button onClick={p.action} className="hover:text-orange-600 hover:underline">{p.name}</button>
          ) : (
            <span className="font-semibold text-gray-700">{p.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
};

// --- Learning Flow Components ---

// 1. Home Page: Class Selection
const ClassSelector: React.FC<{ onSelect: (classId: number) => void }> = ({ onSelect }) => {
    const { getLocalizedString, t } = useContext(LanguageContext);
    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{t('chooseClassTitle')}</h2>
            <p className="text-gray-500 mb-8">{t('chooseClassSubtitle')}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {CLASSES_DATA.map(c => (
                <Card key={c.id} onClick={() => onSelect(c.id)}>
                <div className="p-6 text-center bg-gradient-to-br from-white to-gray-50 h-full flex flex-col justify-center items-center">
                    <div className="w-20 h-20 mb-4 rounded-full flex items-center justify-center bg-gradient-to-br from-yellow-300 to-orange-400 text-white shadow-lg">
                        <span className="text-4xl font-bold">{c.id}</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">{getLocalizedString(c.name)}</h3>
                </div>
                </Card>
            ))}
            </div>
        </div>
    );
};

// 2. Class Page: Subject Selection
const SubjectSelector: React.FC<{ classId: number; onSelect: (subjectId: string) => void }> = ({ classId, onSelect }) => {
  const { getLocalizedString, t } = useContext(LanguageContext);
  const classData = CLASSES_DATA.find(c => c.id === classId);
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-8">{t('selectSubjectTitle')}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {classData?.subjects.map(s => (
          <Card key={s.id} onClick={() => onSelect(s.id)}>
            <div className="p-6 text-center flex flex-col items-center justify-center h-full">
              <div className="text-6xl mb-3 transform group-hover:scale-110 transition-transform duration-300">{s.icon}</div>
              <h3 className="text-xl font-bold text-gray-800">{getLocalizedString(s.name)}</h3>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// 3. Subject Page: Chapter Selection
const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
);

const ChapterSelector: React.FC<{ classId: number; subjectId: string; onSelect: (chapterId: string) => void }> = ({ classId, subjectId, onSelect }) => {
  const { getLocalizedString, t } = useContext(LanguageContext);
  const classData = CLASSES_DATA.find(c => c.id === classId);
  const subject = classData?.subjects.find(s => s.id === subjectId);
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-8">{t('chooseChapterTitle')}</h2>
      <div className="space-y-4">
        {subject?.chapters.length ? subject.chapters.map((ch, index) => (
          <div key={ch.id} onClick={() => onSelect(ch.id)} className="bg-white p-4 rounded-lg shadow-md flex items-center space-x-4 cursor-pointer hover:bg-orange-100 hover:shadow-lg transition-all duration-200 transform hover:scale-105">
            <div className="flex-shrink-0 bg-orange-500 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl">{index + 1}</div>
            <div className="flex-grow">
                <h3 className="text-lg font-semibold text-gray-700">{getLocalizedString(ch.name)}</h3>
            </div>
            <div className="flex-shrink-0 bg-green-500 w-10 h-10 rounded-full flex items-center justify-center">
                <PlayIcon />
            </div>
          </div>
        )) : <p className="text-gray-500 text-center py-10 bg-gray-50 rounded-lg">{t('chaptersComingSoon')}</p>}
      </div>
    </div>
  );
};

// 4. Chapter Page: Video and Quiz
const QuizView: React.FC<{ questions: QuizQuestion[]; onComplete: (score: number) => void }> = ({ questions, onComplete }) => {
  const { t } = useContext(LanguageContext);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    const score = answers.reduce((acc, ans, i) => {
        return acc + (ans === questions[i].correctAnswerIndex ? 1 : 0);
    }, 0);
    onComplete(score);
  };

  const question = questions[currentQ];

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg">
      <p className="text-sm text-gray-500 mb-2">{t('questionOf').replace('{current}', String(currentQ + 1)).replace('{total}', String(questions.length))}</p>
      <h3 className="text-2xl font-semibold text-gray-800 mb-6">{question.question}</h3>
      <div className="space-y-4">
        {question.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleAnswer(i)}
            className={`w-full text-left p-4 rounded-lg border-2 transition ${answers[currentQ] === i ? 'bg-orange-500 border-orange-500 text-white' : 'bg-gray-100 border-gray-200 hover:border-orange-400'}`}
          >
            {opt}
          </button>
        ))}
      </div>
      <div className="mt-8 flex justify-between items-center">
        <button
          onClick={() => setCurrentQ(q => q - 1)}
          disabled={currentQ === 0}
          className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg disabled:opacity-50"
        >
          {t('previousButton')}
        </button>
        {currentQ < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQ(q => q + 1)}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            {t('nextButton')}
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            {t('submitButton')}
          </button>
        )}
      </div>
    </div>
  );
};

const QuizResult: React.FC<{ score: number; total: number; onRetry: () => void; onContinue: () => void; onNextChapter?: () => void; hasNextChapter: boolean; }> = ({ score, total, onRetry, onContinue, onNextChapter, hasNextChapter }) => {
    const { t } = useContext(LanguageContext);
    const percentage = Math.round((total > 0 ? (score / total) * 100 : 0));
    const passed = percentage >= 50;

    return (
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold mb-4">{passed ? t('greatJob') : t('keepTrying')}</h2>
            <p className="text-lg text-gray-600 mb-2">{t('youScored')}</p>
            <p className="text-6xl font-bold text-orange-500 my-4">{score} / {total}</p>
            <p className={`text-xl font-semibold ${passed ? 'text-green-600' : 'text-red-600'}`}>{percentage}%</p>
            {!passed && (
                <p className="mt-4 text-red-700 bg-red-100 p-3 rounded-lg">{t('lessThan50')}</p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
                {!passed && <button onClick={onRetry} className="px-6 py-3 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600">{t('watchAgainButton')}</button>}
                <button onClick={onContinue} className="px-6 py-3 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600">{t('backToChaptersButton')}</button>
                {hasNextChapter && <button onClick={onNextChapter} className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600">{t('playNextButton')}</button>}
            </div>
        </div>
    );
};

const ChapterView: React.FC<{ classData: ClassData; subject: Subject; chapter: Chapter; user: User; onBack: () => void; onSelectChapter: (chapterId: string) => void; }> = ({ classData, subject, chapter, user, onBack, onSelectChapter }) => {
  const { getLocalizedString, t } = useContext(LanguageContext);
  
  const [view, setView] = useState<'video' | 'quiz' | 'result'>('video');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [videoSrc, setVideoSrc] = useState('');
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    setView('video'); // Reset to video view when chapter changes
    setVideoError(false); // Reset video error state on chapter change
    if (chapter && chapter.videoUrl) {
      if (chapter.videoUrl.startsWith('http')) {
        setVideoSrc(chapter.videoUrl);
      } else {
        // Use a direct relative path for local assets. This is generally more
        // robust for Capacitor apps across different platforms.
        setVideoSrc(chapter.videoUrl);
      }
    }
  }, [chapter]);

  const handleStartQuiz = async () => {
      setIsGeneratingQuiz(true);
      const chapterName = getLocalizedString(chapter.name);
      const subjectName = getLocalizedString(subject.name);
      const className = getLocalizedString(classData.name);
      const questions = await generateQuiz(chapterName, subjectName, className);
      setQuizQuestions(questions);
      setIsGeneratingQuiz(false);
      setView('quiz');
  };

  const handleQuizComplete = (score: number) => {
    if (!quizQuestions) return;
    setLastScore(score);
    const usersStr = localStorage.getItem('ncert_scholar_users');
    let users: UserData = usersStr ? JSON.parse(usersStr) : {};
    
    if (users[user.username]) {
      const newAttempt: QuizAttempt = {
        classId: classData.id,
        subjectId: subject.id,
        chapterId: chapter.id,
        score,
        totalQuestions: quizQuestions.length,
        date: new Date().toISOString()
      };
      const existingAttempts = users[user.username].quizAttempts || [];
      users[user.username].quizAttempts = [...existingAttempts, newAttempt];
      localStorage.setItem('ncert_scholar_users', JSON.stringify(users));
    }
    setView('result');
  };
  
  const currentChapterIndex = useMemo(() => subject.chapters.findIndex(ch => ch.id === chapter.id), [subject.chapters, chapter.id]);
  const hasNextChapter = currentChapterIndex !== -1 && currentChapterIndex < subject.chapters.length - 1;

  const handleNextChapter = () => {
      if (hasNextChapter) {
          const nextChapter = subject.chapters[currentChapterIndex + 1];
          onSelectChapter(nextChapter.id);
      }
  };

  if (!chapter) return <p>Chapter not found.</p>;

  const isYoutubeVideo = videoSrc.includes('youtube.com');
  const isPlaceholder = videoSrc.includes('video-url-placeholder');

  return (
    <div>
        {view === 'video' && (
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-3xl font-bold mb-4">{getLocalizedString(chapter.name)}</h2>
                <div className="aspect-w-16 aspect-h-9 mb-6 rounded-lg overflow-hidden shadow-inner bg-black text-white flex items-center justify-center">
                    {isPlaceholder ? (
                        <span className="text-lg">Video coming soon!</span>
                    ) : isYoutubeVideo ? (
                        <iframe 
                            className="w-full h-full"
                            style={{ aspectRatio: '16/9' }}
                            src={videoSrc} 
                            title="YouTube video player" 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen>
                        </iframe>
                    ) : videoError ? (
                        <span className="text-lg text-red-400">{t('videoLoadError')}</span>
                    ) : (
                        <video
                            className="w-full h-full"
                            style={{ aspectRatio: '16/9' }}
                            controls
                            src={videoSrc}
                            key={videoSrc}
                            title={getLocalizedString(chapter.name)}
                            onError={() => setVideoError(true)}
                        >
                            Your browser does not support the video tag.
                        </video>
                    )}
                </div>
                <button 
                  onClick={handleStartQuiz} 
                  disabled={isGeneratingQuiz}
                  className="w-full py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition text-lg disabled:bg-gray-400"
                >
                    {isGeneratingQuiz ? t('generatingQuiz') : t('startQuizButton')}
                </button>
            </div>
        )}
        {view === 'quiz' && quizQuestions && <QuizView questions={quizQuestions} onComplete={handleQuizComplete} />}
        {view === 'result' && lastScore !== null && quizQuestions && (
            <QuizResult 
                score={lastScore}
                total={quizQuestions.length}
                onRetry={() => setView('video')}
                onContinue={onBack}
                hasNextChapter={hasNextChapter}
                onNextChapter={handleNextChapter}
            />
        )}
    </div>
  );
};


// --- Main Learning Component ---

interface LearningContainerProps {
  user: User;
}

export const LearningContainer: React.FC<LearningContainerProps> = ({ user }) => {
  const [classId, setClassId] = useState<number | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [chapterId, setChapterId] = useState<string | null>(null);
  const { getLocalizedString, language } = useContext(LanguageContext);


  const breadcrumbPath = useMemo(() => {
    const path: { name: string; action?: () => void; }[] = [{ name: 'Classes', action: () => { setClassId(null); setSubjectId(null); setChapterId(null); } }];
    if (classId) {
      const classData = CLASSES_DATA.find(c => c.id === classId);
      path.push({ name: classData ? getLocalizedString(classData.name) : '', action: () => { setSubjectId(null); setChapterId(null); } });
    }
    if (classId && subjectId) {
      const subject = CLASSES_DATA.find(c => c.id === classId)?.subjects.find(s => s.id === subjectId);
      path.push({ name: subject ? getLocalizedString(subject.name) : '', action: () => setChapterId(null) });
    }
     if (classId && subjectId && chapterId) {
      const chapter = CLASSES_DATA.find(c => c.id === classId)?.subjects.find(s => s.id === subjectId)?.chapters.find(ch => ch.id === chapterId);
      path.push({ name: chapter ? getLocalizedString(chapter.name) : '' });
    }
    // Filter out any entries with empty names, which might happen briefly during state transitions
    return path.filter(p => p.name);
  }, [classId, subjectId, chapterId, language, getLocalizedString]);


  const handleSelectClass = (id: number) => setClassId(id);
  const handleSelectSubject = (id: string) => setSubjectId(id);
  const handleSelectChapter = (id: string) => setChapterId(id);
  const handleBackToChapters = () => setChapterId(null);


  const renderContent = () => {
    if (classId && subjectId && chapterId) {
      const classData = CLASSES_DATA.find(c => c.id === classId);
      const subject = classData?.subjects.find(s => s.id === subjectId);
      const chapter = subject?.chapters.find(ch => ch.id === chapterId);
      if (classData && subject && chapter) {
        return <ChapterView 
            classData={classData} 
            subject={subject} 
            chapter={chapter} 
            user={user} 
            onBack={handleBackToChapters}
            onSelectChapter={handleSelectChapter}
        />;
      }
    }
    if (classId && subjectId) {
      return <ChapterSelector classId={classId} subjectId={subjectId} onSelect={handleSelectChapter} />;
    }
    if (classId) {
      return <SubjectSelector classId={classId} onSelect={handleSelectSubject} />;
    }
    return <ClassSelector onSelect={handleSelectClass} />;
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      {breadcrumbPath.length > 1 && <Breadcrumb path={breadcrumbPath} />}
      {renderContent()}
    </div>
  );
};