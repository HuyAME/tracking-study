import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CommunityView } from './components/CommunityView';
import { LibraryView } from './components/LibraryView';
import {
  CommentsModal,
  DocPreviewModal,
  EditNameModal,
  NotificationsModal,
  TaskModal,
  UploadDocModal,
} from './components/Modals';
import { PlannerView } from './components/PlannerView';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  CommunityPost,
  DocType,
  Language,
  PageId,
  PomodoroState,
  StreakData,
  StudyDoc,
  StudyTask,
  TaskPriority,
  TaskStatus,
  ToastItem,
  ToastType,
  UserProfile,
} from './types';
import { initSeedData, Store } from './utils/storage';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  getBadgeName,
  getNewMilestones,
  getVietnamDateStr,
  normalizeStudyDates,
} from './utils/streak';
import { auth, authFetch, logOutFirebase } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

initSeedData();

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() =>
    Store.get<UserProfile | null>('ts_user', null)
  );
  const [currentPage, setCurrentPage] = useState<PageId>('planner');
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    Store.get<boolean>('ts_dark_mode', false)
  );
  const [lang, setLang] = useState<Language>(() => Store.get<Language>('ts_lang', 'vi'));
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [tasks, setTasks] = useState<StudyTask[]>(() => Store.get<StudyTask[]>('ts_tasks', []));
  const [docs, setDocs] = useState<StudyDoc[]>(() => Store.get<StudyDoc[]>('ts_docs', []));
  const [posts, setPosts] = useState<CommunityPost[]>(() =>
    Store.get<CommunityPost[]>('ts_posts', [])
  );

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [defaultDeadline, setDefaultDeadline] = useState<string | undefined>(undefined);

  const [pendingUploadFile, setPendingUploadFile] = useState<File | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<StudyDoc | null>(null);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [editNameOpen, setEditNameOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Study Streak state
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [streakLoading, setStreakLoading] = useState(false);
  const [streakError, setStreakError] = useState<string | null>(null);
  const [fbAuthReady, setFbAuthReady] = useState(false);

  // Pomodoro state
  const todayStr = new Date().toISOString().slice(0, 10);
  const [pomoMode, setPomoMode] = useState<'work' | 'break'>('work');
  const [pomoSec, setPomoSec] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [pomoState, setPomoState] = useState<PomodoroState>(() => {
    const saved = Store.get<PomodoroState>('ts_pomodoro', { date: todayStr, count: 0 });
    return saved.date === todayStr ? saved : { date: todayStr, count: 0 };
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const getLocalStreakKey = (uid: string) => `ts_streak_${uid}`;

  const syncUserStreakField = (currentStreak: number) => {
    setUser((prev) => {
      if (!prev || prev.streak === currentStreak) return prev;
      const updated: UserProfile = {
        ...prev,
        streak: currentStreak,
        lastStreak: getVietnamDateStr(),
      };
      Store.set('ts_user', updated);
      return updated;
    });
  };

  const loadLocalStreak = (uid: string): StreakData => {
    const todayVn = getVietnamDateStr();
    const saved = Store.get<StreakData | null>(getLocalStreakKey(uid), null);
    const studyDates = normalizeStudyDates(saved?.studyDates || []);
    const currentStreak = calculateCurrentStreak(studyDates, todayVn);
    const longestStreak = Math.max(
      saved?.longestStreak ?? 0,
      calculateLongestStreak(studyDates, saved?.longestStreak ?? 0)
    );
    const snapshot: StreakData = {
      todayVn,
      studiedToday: studyDates.includes(todayVn),
      currentStreak,
      longestStreak,
      studyDates,
      badges: saved?.badges || [],
    };
    Store.set(getLocalStreakKey(uid), snapshot);
    return snapshot;
  };

  const recordLocalStreak = (uid: string) => {
    const todayVn = getVietnamDateStr();
    const saved = Store.get<StreakData | null>(getLocalStreakKey(uid), null);
    const existingDates = normalizeStudyDates(saved?.studyDates || []);
    const alreadyRecordedToday = existingDates.includes(todayVn);
    const nextDates = alreadyRecordedToday ? existingDates : [...existingDates, todayVn].sort();

    const currentStreak = calculateCurrentStreak(nextDates, todayVn);
    const longestStreak = calculateLongestStreak(nextDates, saved?.longestStreak ?? 0);

    const existingBadges = saved?.badges || [];
    const newlyUnlocked = getNewMilestones(
      currentStreak,
      existingBadges.map((b) => b.milestoneDays)
    );
    const nowIso = new Date().toISOString();
    const nextBadges = [
      ...existingBadges,
      ...newlyUnlocked.map((m) => ({ milestoneDays: m, unlockedAt: nowIso })),
    ].sort((a, b) => a.milestoneDays - b.milestoneDays);

    const snapshot: StreakData = {
      todayVn,
      studiedToday: true,
      currentStreak,
      longestStreak,
      studyDates: nextDates,
      badges: nextBadges,
    };
    Store.set(getLocalStreakKey(uid), snapshot);
    setStreakData(snapshot);
    setStreakError(null);
    syncUserStreakField(currentStreak);

    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach((m) => {
        const badgeName = getBadgeName(m, lang);
        showToast(
          lang === 'vi'
            ? `Chúc mừng! Bạn đã mở khóa huy hiệu "${badgeName}" (${m} ngày)!`
            : `Congrats! Unlocked "${badgeName}" badge (${m} days)!`,
          'success'
        );
      });
    } else if (!alreadyRecordedToday) {
      showToast(
        lang === 'vi'
          ? `Tuyệt vời! Bạn đã duy trì chuỗi học tập ${currentStreak} ngày liên tiếp.`
          : `Awesome! Your study streak is now ${currentStreak} days.`,
        'success'
      );
    }
  };

  const fetchStreak = async (targetUser: UserProfile) => {
    setStreakLoading(true);
    setStreakError(null);
    try {
      if (targetUser.authProvider === 'google' && auth.currentUser) {
        const res = await authFetch('/api/streak');
        if (!res.ok) {
          throw new Error(
            lang === 'vi'
              ? 'Không thể tải dữ liệu chuỗi ngày học.'
              : 'Failed to load study streak.'
          );
        }
        const data = (await res.json()) as StreakData;
        setStreakData(data);
        syncUserStreakField(data.currentStreak);
      } else {
        const local = loadLocalStreak(targetUser.id);
        setStreakData(local);
        syncUserStreakField(local.currentStreak);
      }
    } catch (err) {
      console.error('Failed to load streak:', err);
      setStreakError(
        err instanceof Error
          ? err.message
          : lang === 'vi'
          ? 'Không thể kết nối máy chủ.'
          : 'Connection error.'
      );
    } finally {
      setStreakLoading(false);
    }
  };

  const recordStudyActivity = async () => {
    if (!user) return;
    if (user.authProvider === 'google' && auth.currentUser) {
      try {
        const res = await authFetch('/api/streak/record', { method: 'POST' });
        if (!res.ok) {
          throw new Error(
            lang === 'vi'
              ? 'Không thể ghi nhận ngày học.'
              : 'Failed to record study day.'
          );
        }
        const result = (await res.json()) as StreakData & {
          alreadyRecordedToday: boolean;
          newlyUnlocked: number[];
        };
        const snapshot: StreakData = {
          todayVn: result.todayVn,
          studiedToday: result.studiedToday,
          currentStreak: result.currentStreak,
          longestStreak: result.longestStreak,
          studyDates: result.studyDates,
          badges: result.badges,
        };
        setStreakData(snapshot);
        setStreakError(null);
        syncUserStreakField(snapshot.currentStreak);

        if (result.newlyUnlocked && result.newlyUnlocked.length > 0) {
          result.newlyUnlocked.forEach((m) => {
            const badgeName = getBadgeName(m, lang);
            showToast(
              lang === 'vi'
                ? `Chúc mừng! Bạn đã mở khóa huy hiệu "${badgeName}" (${m} ngày)!`
                : `Congrats! Unlocked "${badgeName}" badge (${m} days)!`,
              'success'
            );
          });
        } else if (!result.alreadyRecordedToday) {
          showToast(
            lang === 'vi'
              ? `Tuyệt vời! Bạn đã duy trì chuỗi học tập ${result.currentStreak} ngày liên tiếp.`
              : `Awesome! Your study streak is now ${result.currentStreak} days.`,
            'success'
          );
        }
      } catch (err) {
        console.error('Failed to record study streak:', err);
        setStreakError(
          err instanceof Error
            ? err.message
            : lang === 'vi'
            ? 'Không thể ghi nhận ngày học.'
            : 'Failed to record study day.'
        );
      }
      return;
    }

    recordLocalStreak(user.id);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, () => {
      setFbAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setStreakData(null);
      setStreakError(null);
      return;
    }
    if (user.authProvider === 'google' && !fbAuthReady) {
      return;
    }
    void fetchStreak(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.authProvider, fbAuthReady]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    Store.set('ts_dark_mode', darkMode);
  }, [darkMode]);

  // Pomodoro interval
  useEffect(() => {
    if (!pomoRunning) return;
    const timer = window.setInterval(() => {
      setPomoSec((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          if (pomoMode === 'work') {
            setPomoState((curr) => {
              const next: PomodoroState = { date: todayStr, count: curr.count + 1 };
              Store.set('ts_pomodoro', next);
              return next;
            });
            showToast(
              lang === 'vi'
                ? 'Hoàn thành 1 phiên tập trung! 🎉'
                : 'Completed 1 focus session!',
              'success'
            );
            void recordStudyActivity();
          } else {
            showToast(lang === 'vi' ? 'Hết giờ nghỉ!' : 'Break finished!', 'info');
          }
          return pomoMode === 'work' ? 1500 : 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pomoRunning, pomoMode, todayStr, lang, user?.id, user?.authProvider]);

  const handleAuthenticated = (authedUser: UserProfile, isQuickDemo = false) => {
    Store.set('ts_user', authedUser);
    setUser(authedUser);
    if (isQuickDemo) {
      showToast('Chào mừng bạn đến với Tracking Study! 🎓', 'success');
    }
  };

  const handleLogout = () => {
    Store.remove('ts_user');
    setPomoRunning(false);
    setStreakData(null);
    setStreakError(null);
    if (auth.currentUser) {
      void logOutFirebase();
    }
    setUser(null);
  };

  const handleToggleLang = () => {
    const next: Language = lang === 'vi' ? 'en' : 'vi';
    setLang(next);
    Store.set('ts_lang', next);
  };

  // Track previous chart counts so ProgressView animates increases/decreases across tabs
  const lastChartCountsRef = React.useRef<{ todo: number; doing: number; done: number } | null>(
    null
  );

  const captureChartCounts = (taskList: StudyTask[]) => {
    if (lastChartCountsRef.current === null) {
      lastChartCountsRef.current = {
        todo: taskList.filter((t) => t.status === 'todo').length,
        doing: taskList.filter((t) => t.status === 'doing').length,
        done: taskList.filter((t) => t.status === 'done').length,
      };
    }
  };

  // Tasks handlers
  const handleSaveTask = (payload: {
    title: string;
    subject: string;
    deadline: string;
    priority: TaskPriority;
    note: string;
  }) => {
    captureChartCounts(tasks);
    if (editingTask) {
      const next = tasks.map((t) => (t.id === editingTask.id ? { ...t, ...payload } : t));
      setTasks(next);
      Store.set('ts_tasks', next);
      showToast(lang === 'vi' ? 'Đã cập nhật bài tập' : 'Task updated', 'success');
    } else {
      const newTask: StudyTask = {
        id: 't-' + Date.now(),
        ...payload,
        status: 'todo',
        createdAt: new Date().toISOString(),
        completedAt: null,
        elapsedSec: 0,
        timerStartedAt: null,
      };
      const next = [newTask, ...tasks];
      setTasks(next);
      Store.set('ts_tasks', next);
      showToast(lang === 'vi' ? 'Đã thêm bài tập mới' : 'Task added', 'success');
    }
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    captureChartCounts(tasks);
    const next = tasks.filter((t) => t.id !== taskId);
    setTasks(next);
    Store.set('ts_tasks', next);
    showToast(lang === 'vi' ? 'Đã xóa bài tập' : 'Task deleted', 'info');
  };

  const handleMoveTask = (taskId: string, status: TaskStatus) => {
    captureChartCounts(tasks);
    const nowMs = Date.now();
    const next = tasks.map((t) => {
      if (t.id !== taskId) return t;
      const runningExtra =
        typeof t.timerStartedAt === 'number'
          ? Math.max(0, Math.floor((nowMs - t.timerStartedAt) / 1000))
          : 0;
      const bankedSec = (t.elapsedSec || 0) + runningExtra;

      if (status === 'doing') {
        return {
          ...t,
          status,
          completedAt: null,
          elapsedSec: bankedSec,
          timerStartedAt: nowMs,
        };
      }

      return {
        ...t,
        status,
        completedAt: status === 'done' ? new Date().toISOString() : null,
        elapsedSec: bankedSec,
        timerStartedAt: null,
      };
    });
    setTasks(next);
    Store.set('ts_tasks', next);

    if (status === 'done' && user) {
      showToast(lang === 'vi' ? 'Đã hoàn thành bài tập! 🎉' : 'Task completed!', 'success');
      void recordStudyActivity();
    }
  };

  const handleToggleTaskTimer = (taskId: string) => {
    const nowMs = Date.now();
    const next = tasks.map((t) => {
      if (t.id !== taskId || t.status !== 'doing') return t;
      if (typeof t.timerStartedAt === 'number') {
        const extra = Math.max(0, Math.floor((nowMs - t.timerStartedAt) / 1000));
        return {
          ...t,
          elapsedSec: (t.elapsedSec || 0) + extra,
          timerStartedAt: null,
        };
      }
      return {
        ...t,
        elapsedSec: t.elapsedSec || 0,
        timerStartedAt: nowMs,
      };
    });
    setTasks(next);
    Store.set('ts_tasks', next);
  };

  // Library handlers
  const handleSaveUpload = (payload: {
    title: string;
    subject: string;
    grade: string;
    type: DocType;
  }) => {
    if (!user) return;
    const newDoc: StudyDoc = {
      id: 'd-' + Date.now(),
      title: payload.title,
      subject: payload.subject,
      grade: payload.grade,
      type: payload.type,
      fileType: pendingUploadFile
        ? pendingUploadFile.name.split('.').pop()?.toUpperCase() || 'PDF'
        : 'PDF',
      downloads: 0,
      author: user.name || 'Thành viên',
      authorId: user.id,
      preview: `Tài liệu "${payload.title}" do ${user.name || 'Thành viên'} chia sẻ.`,
    };
    const next = [newDoc, ...docs];
    setDocs(next);
    Store.set('ts_docs', next);
    setPendingUploadFile(null);
    setUploadModalOpen(false);
    showToast(lang === 'vi' ? 'Đã tải lên tài liệu!' : 'Document uploaded!', 'success');
  };

  const handleDownloadDoc = (doc: StudyDoc) => {
    const uid = user?.id || 'guest';
    const next = docs.map((d) => {
      if (d.id !== doc.id) return d;
      const existing = d.downloadedBy || [];
      return {
        ...d,
        downloads: (d.downloads || 0) + 1,
        downloadedBy: existing.includes(uid) ? existing : [...existing, uid],
      };
    });
    setDocs(next);
    Store.set('ts_docs', next);

    const blob = new Blob([`${doc.title}\n\n${doc.preview || ''}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      lang === 'vi' ? `Đã tải "${doc.title}"` : `Downloaded "${doc.title}"`,
      'success'
    );
  };

  // Community handlers
  const handleCreatePost = (subject: string, htmlContent: string) => {
    if (!user) return;
    const newPost: CommunityPost = {
      id: 'p-' + Date.now(),
      authorId: user.id || 'guest',
      authorName: user.name || 'Thành viên',
      subject,
      content: htmlContent,
      likes: [],
      bookmarks: [],
      createdAt: new Date().toISOString(),
      comments: [],
    };
    const next = [newPost, ...posts];
    setPosts(next);
    Store.set('ts_posts', next);
    showToast(lang === 'vi' ? 'Đã đăng bài viết!' : 'Post published!', 'success');
  };

  const handleToggleLike = (postId: string) => {
    const uid = user?.id || 'guest';
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      const likes = p.likes || [];
      const exists = likes.includes(uid);
      return {
        ...p,
        likes: exists ? likes.filter((id) => id !== uid) : [...likes, uid],
      };
    });
    setPosts(next);
    Store.set('ts_posts', next);
  };

  const handleToggleBookmark = (postId: string) => {
    const uid = user?.id || 'guest';
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      const bookmarks = p.bookmarks || [];
      const exists = bookmarks.includes(uid);
      return {
        ...p,
        bookmarks: exists ? bookmarks.filter((id) => id !== uid) : [...bookmarks, uid],
      };
    });
    setPosts(next);
    Store.set('ts_posts', next);
  };

  const handleAddComment = (postId: string, text: string) => {
    if (!user) return;
    const next = posts.map((p) => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: [
          ...(p.comments || []),
          {
            id: 'c-' + Date.now(),
            authorName: user.name || 'Thành viên',
            text,
            createdAt: new Date().toISOString(),
          },
        ],
      };
    });
    setPosts(next);
    Store.set('ts_posts', next);
  };

  // Profile handlers
  const handleUpdateAvatar = (dataUrl: string) => {
    if (!user) return;
    const updated = { ...user, avatar: dataUrl };
    setUser(updated);
    Store.set('ts_user', updated);
    showToast(lang === 'vi' ? 'Đã đổi ảnh đại diện!' : 'Avatar updated!', 'success');
  };

  const handleSaveName = (newName: string) => {
    if (!user) return;
    const updated = { ...user, name: newName };
    setUser(updated);
    Store.set('ts_user', updated);
    setEditNameOpen(false);
    showToast(lang === 'vi' ? 'Đã cập nhật tên!' : 'Name updated!', 'success');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ user, tasks, docs, posts }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tracking-study-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAll = () => {
    captureChartCounts(tasks);
    initSeedData(true);
    setTasks(Store.get<StudyTask[]>('ts_tasks', []));
    setDocs(Store.get<StudyDoc[]>('ts_docs', []));
    setPosts(Store.get<CommunityPost[]>('ts_posts', []));
    setPomoState(Store.get<PomodoroState>('ts_pomodoro', { date: todayStr, count: 0 }));
    showToast(lang === 'vi' ? 'Đã khôi phục dữ liệu mẫu!' : 'Sample data restored!', 'info');
  };

  const activeCommentPost = activeCommentPostId
    ? posts.find((p) => p.id === activeCommentPostId) || null
    : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {!user ? (
        <AuthScreen onAuthenticated={handleAuthenticated} />
      ) : (
        <div className="flex min-h-screen">
          <Sidebar
            currentPage={currentPage}
            onSelectPage={setCurrentPage}
            user={user}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode((d) => !d)}
            lang={lang}
            onToggleLang={handleToggleLang}
            onLogout={handleLogout}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <div className="flex-1 lg:ml-[248px] min-w-0 flex flex-col">
            <TopBar
              currentPage={currentPage}
              lang={lang}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              hasPendingTasks={tasks.some((t) => t.status !== 'done')}
              onOpenNotifications={() => setNotifOpen(true)}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            <main className="flex-1 p-4 sm:p-7 pb-20 max-w-[1440px] w-full mx-auto">
              {currentPage === 'planner' && (
                <PlannerView
                  tasks={tasks}
                  searchQuery={searchQuery}
                  lang={lang}
                  streakData={streakData}
                  streakLoading={streakLoading}
                  onOpenProgress={() => setCurrentPage('progress')}
                  onAddTask={(deadline) => {
                    setEditingTask(null);
                    setDefaultDeadline(deadline);
                    setTaskModalOpen(true);
                  }}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setDefaultDeadline(undefined);
                    setTaskModalOpen(true);
                  }}
                  onDeleteTask={handleDeleteTask}
                  onMoveTask={handleMoveTask}
                  onToggleTaskTimer={handleToggleTaskTimer}
                />
              )}

              {currentPage === 'library' && (
                <LibraryView
                  docs={docs}
                  searchQuery={searchQuery}
                  lang={lang}
                  onPrepUpload={(file) => {
                    setPendingUploadFile(file);
                    setUploadModalOpen(true);
                  }}
                  onViewDoc={setPreviewDoc}
                  onDownloadDoc={handleDownloadDoc}
                />
              )}

              {currentPage === 'community' && (
                <CommunityView
                  posts={posts}
                  user={user}
                  searchQuery={searchQuery}
                  lang={lang}
                  onCreatePost={handleCreatePost}
                  onToggleLike={handleToggleLike}
                  onToggleBookmark={handleToggleBookmark}
                  onOpenComments={(post) => setActiveCommentPostId(post.id)}
                  onWarn={(msg) => showToast(msg, 'warning')}
                />
              )}

              {currentPage === 'progress' && (
                <ProgressView
                  tasks={tasks}
                  user={user}
                  darkMode={darkMode}
                  lang={lang}
                  previousCounts={lastChartCountsRef.current}
                  onSyncChartCounts={(counts) => {
                    lastChartCountsRef.current = counts;
                  }}
                  pomoMode={pomoMode}
                  pomoSec={pomoSec}
                  pomoRunning={pomoRunning}
                  pomoState={pomoState}
                  onSwitchPomoMode={(mode) => {
                    setPomoRunning(false);
                    setPomoMode(mode);
                    setPomoSec(mode === 'work' ? 1500 : 300);
                  }}
                  onStartPomo={() => setPomoRunning(true)}
                  onPausePomo={() => setPomoRunning(false)}
                  onResetPomo={() => {
                    setPomoRunning(false);
                    setPomoSec(pomoMode === 'work' ? 1500 : 300);
                  }}
                  streakData={streakData}
                  streakLoading={streakLoading}
                  streakError={streakError}
                  onRetryStreak={() => {
                    if (user) void fetchStreak(user);
                  }}
                />
              )}

              {currentPage === 'profile' && (
                <ProfileView
                  user={user}
                  tasks={tasks}
                  docs={docs}
                  posts={posts}
                  darkMode={darkMode}
                  lang={lang}
                  onToggleDark={setDarkMode}
                  onUpdateAvatar={handleUpdateAvatar}
                  onOpenEditName={() => setEditNameOpen(true)}
                  onOpenDoc={setPreviewDoc}
                  onOpenPost={(post) => setActiveCommentPostId(post.id)}
                  onExportJson={handleExportJson}
                  onResetAll={handleResetAll}
                />
              )}
            </main>
          </div>

          {currentPage === 'planner' && (
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setDefaultDeadline(undefined);
                setTaskModalOpen(true);
              }}
              title={lang === 'vi' ? 'Thêm bài tập mới' : 'Add new task'}
              className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/35 flex items-center justify-center z-40 hover:scale-105 transition-transform cursor-pointer"
            >
              <Plus className="w-6 h-6" />
            </button>
          )}
        </div>
      )}

      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        defaultDeadline={defaultDeadline}
        lang={lang}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <UploadDocModal
        open={uploadModalOpen}
        pendingFile={pendingUploadFile}
        lang={lang}
        onClose={() => {
          setUploadModalOpen(false);
          setPendingUploadFile(null);
        }}
        onSave={handleSaveUpload}
        onWarn={(msg) => showToast(msg, 'warning')}
      />

      <NotificationsModal
        open={notifOpen}
        tasks={tasks}
        lang={lang}
        onClose={() => setNotifOpen(false)}
      />

      <DocPreviewModal doc={previewDoc} lang={lang} onClose={() => setPreviewDoc(null)} />

      <CommentsModal
        post={activeCommentPost}
        lang={lang}
        onClose={() => setActiveCommentPostId(null)}
        onAddComment={handleAddComment}
      />

      <EditNameModal
        open={editNameOpen}
        currentName={user?.name || ''}
        lang={lang}
        onClose={() => setEditNameOpen(false)}
        onSave={handleSaveName}
      />

      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg pointer-events-auto ${
              t.type === 'success'
                ? 'bg-emerald-600'
                : t.type === 'error'
                ? 'bg-red-600'
                : t.type === 'warning'
                ? 'bg-amber-600'
                : 'bg-indigo-600'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
