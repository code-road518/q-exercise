export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  avatar?: string;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  type: 'single' | 'multiple' | 'judge';
  category: string;
  tags: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  options: Option[];
  answer: string | string[];
  analysis: string;
  createdAt: string;
}

export interface Option {
  key: string;
  value: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  duration: number; // minutes
  totalScore: number;
  questionCount: number;
  categories: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  isActive: boolean;
  createdAt: string;
}

export interface UserProgress {
  questionId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  isCorrect?: boolean;
  userAnswer?: string | string[];
  attemptedAt?: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  examTitle: string;
  score: number;
  totalScore: number;
  correctCount: number;
  totalCount: number;
  duration: number; // seconds
  answers: ExamAnswer[];
  completedAt: string;
}

export interface ExamAnswer {
  questionId: string;
  userAnswer: string | string[];
  correctAnswer: string | string[];
  isCorrect: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
