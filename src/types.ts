export type PageId = 'planner' | 'library' | 'community' | 'progress' | 'profile';
export type PlannerViewMode = 'kanban' | 'calendar' | 'list';
export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type DocType = 'exam' | 'theory' | 'answer' | 'exercise';
export type Language = 'vi' | 'en';
export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar: string | null;
  joinDate: string;
  streak: number;
  lastStreak?: string;
  authProvider?: 'local' | 'google';
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  deadline: string;
  priority: TaskPriority;
  status: TaskStatus;
  note: string;
  createdAt: string;
  completedAt: string | null;
  elapsedSec?: number;
  timerStartedAt?: number | null;
}

export interface StudyDoc {
  id: string;
  title: string;
  subject: string;
  grade: string;
  type: DocType;
  fileType: string;
  downloads: number;
  downloadedBy?: string[];
  author: string;
  authorId?: string;
  preview: string;
}

export interface PostComment {
  id: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  subject: string;
  content: string;
  likes: string[];
  bookmarks: string[];
  createdAt: string;
  comments: PostComment[];
}

export interface PomodoroState {
  date: string;
  count: number;
}

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

export interface StreakBadge {
  milestoneDays: number;
  unlockedAt: string;
}

export interface StreakData {
  todayVn: string;
  studiedToday: boolean;
  currentStreak: number;
  longestStreak: number;
  studyDates: string[];
  badges: StreakBadge[];
}
