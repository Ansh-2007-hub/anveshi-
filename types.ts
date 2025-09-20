
export type Language = 'en' | 'hi' | 'pa';

export type LocalizedString = {
  [key in Language]: string;
};

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Chapter {
  id: string;
  name: LocalizedString;
  videoUrl: string;
}

export interface Subject {
  id: string;
  name: LocalizedString;
  icon: string; // Emoji or SVG string
  chapters: Chapter[];
}

export interface ClassData {
  id: number;
  name: LocalizedString;
  subjects: Subject[];
}

export interface QuizAttempt {
  classId: number;
  subjectId: string;
  chapterId: string;
  score: number;
  totalQuestions: number;
  date: string;
}

export interface User {
  username: string;
}

export interface UserData {
  [username: string]: {
    password?: string; // For simplicity in this offline app
    quizAttempts?: QuizAttempt[];
  };
}