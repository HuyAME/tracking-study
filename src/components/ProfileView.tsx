import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Flame,
  MessageSquare,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { CommunityPost, Language, StudyDoc, StudyTask, UserProfile } from '../types';
import { getInitials, stripHtml } from '../utils/storage';
import { getSubjectDocStyle } from './LibraryView';

interface ProfileViewProps {
  user: UserProfile;
  tasks: StudyTask[];
  docs: StudyDoc[];
  posts: CommunityPost[];
  darkMode: boolean;
  lang: Language;
  onToggleDark: (on: boolean) => void;
  onUpdateAvatar: (dataUrl: string) => void;
  onOpenEditName: () => void;
  onOpenDoc: (doc: StudyDoc) => void;
  onOpenPost: (post: CommunityPost) => void;
  onExportJson: () => void;
  onResetAll: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  tasks,
  docs,
  posts,
  darkMode,
  lang,
  onToggleDark,
  onUpdateAvatar,
  onOpenEditName,
  onOpenDoc,
  onOpenPost,
  onExportJson,
  onResetAll,
}) => {
  const [tab, setTab] = useState<'tasks' | 'docs' | 'posts'>('tasks');
  const [postScope, setPostScope] = useState<'all' | 'mine' | 'saved'>('all');

  const uid = user.id || 'guest';
  const downloadedDocs = docs.filter((d) => (d.downloadedBy || []).includes(uid));
  const myPosts = posts.filter((p) => p.authorId === uid);
  const savedPosts = posts.filter((p) => (p.bookmarks || []).includes(uid));
  const profilePosts = posts.filter(
    (p) => p.authorId === uid || (p.bookmarks || []).includes(uid)
  );
  const visiblePosts =
    postScope === 'mine' ? myPosts : postScope === 'saved' ? savedPosts : profilePosts;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Profile Header */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 flex flex-wrap items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              getInitials(user.name)
            )}
          </div>
          <label
            title={lang === 'vi' ? 'Đổi ảnh đại diện' : 'Change avatar'}
            className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-indigo-600 text-white border-2 border-white dark:border-slate-800 flex items-center justify-center cursor-pointer hover:bg-indigo-700"
          >
            <Camera className="w-3.5 h-3.5" />
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>

        <div className="flex-1 min-w-[200px]">
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          <div className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Flame className="w-4 h-4" />
            <span className="tabular-nums">
              Streak: {user.streak || 0} {lang === 'vi' ? 'ngày' : 'days'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenEditName}
          className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>{lang === 'vi' ? 'Đổi tên' : 'Edit name'}</span>
        </button>
      </div>

      {/* Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
          <div className="flex gap-2 px-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
            <button
              type="button"
              onClick={() => setTab('tasks')}
              className={`py-3 px-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'tasks'
                  ? 'text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'vi' ? 'Bài tập' : 'Tasks'} ({tasks.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('docs')}
              className={`py-3 px-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'docs'
                  ? 'text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'vi' ? 'Tài liệu đã tải' : 'Downloaded'} ({downloadedDocs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('posts')}
              className={`py-3 px-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'posts'
                  ? 'text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'vi' ? 'Bài viết' : 'Posts'} ({profilePosts.length})
            </button>
          </div>

          <div className="p-4 space-y-2.5">
            {tab === 'tasks' &&
              (tasks.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {lang === 'vi' ? 'Chưa có bài tập.' : 'No tasks.'}
                </p>
              ) : (
                tasks.map((t) => (
                  <div
                    key={t.id}
                    className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-center gap-3"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        t.status === 'done'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{t.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {lang === 'vi' ? `Môn ${t.subject}` : t.subject}
                      </div>
                    </div>
                  </div>
                ))
              ))}

            {tab === 'docs' &&
              (downloadedDocs.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
                  {lang === 'vi'
                    ? 'Bạn chưa tải tài liệu nào. Hãy vào Thư viện tài liệu để tải về nhé.'
                    : 'You have not downloaded any documents yet. Visit the Library to download some.'}
                </p>
              ) : (
                downloadedDocs.map((d) => {
                  const style = getSubjectDocStyle(d.subject);
                  return (
                    <div
                      key={d.id}
                      className="border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-lg p-3 flex items-center gap-3 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenDoc(d)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${style.iconBox}`}
                        >
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{d.title}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span className={`font-medium ${style.text}`}>{d.subject}</span> ·{' '}
                            {lang === 'vi' ? `Lớp ${d.grade}` : `Grade ${d.grade}`} · {d.fileType}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenDoc(d)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{lang === 'vi' ? 'Mở' : 'Open'}</span>
                      </button>
                    </div>
                  );
                })
              ))}

            {tab === 'posts' && (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
                  {(
                    [
                      ['all', lang === 'vi' ? `Tất cả (${profilePosts.length})` : `All (${profilePosts.length})`],
                      ['mine', lang === 'vi' ? `Của tôi (${myPosts.length})` : `Mine (${myPosts.length})`],
                      ['saved', lang === 'vi' ? `Đã lưu (${savedPosts.length})` : `Saved (${savedPosts.length})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPostScope(key)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        postScope === key
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {visiblePosts.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
                    {postScope === 'mine'
                      ? lang === 'vi'
                        ? 'Bạn chưa đăng bài viết nào.'
                        : 'You have not published any posts yet.'
                      : postScope === 'saved'
                      ? lang === 'vi'
                        ? 'Bạn chưa lưu bài viết nào.'
                        : 'You have not saved any posts yet.'
                      : lang === 'vi'
                      ? 'Chưa có bài viết nào của bạn hoặc đã lưu.'
                      : 'No authored or saved posts yet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {visiblePosts.map((p) => {
                      const isMine = p.authorId === uid;
                      const isSaved = (p.bookmarks || []).includes(uid);
                      const statusParts = [p.subject];
                      if (isMine) statusParts.push(lang === 'vi' ? 'Của tôi' : 'Mine');
                      if (isSaved) statusParts.push(lang === 'vi' ? 'Đã lưu' : 'Saved');
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onOpenPost(p)}
                          className="w-full text-left border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-lg p-3 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 text-sm">
                              <span className="font-semibold">{p.authorName}</span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                · {statusParts.join(' · ')}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {stripHtml(p.content).slice(0, 100)}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Settings Panel */}
        <aside className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold">{lang === 'vi' ? 'Cài đặt' : 'Settings'}</h3>

          <div className="flex items-center justify-between text-sm">
            <span>{lang === 'vi' ? 'Chế độ tối (Dark Mode)' : 'Dark Mode'}</span>
            <label className="relative inline-block w-11 h-6 cursor-pointer">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={(e) => onToggleDark(e.target.checked)}
                className="sr-only peer"
              />
              <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-indigo-600 transition-colors" />
              <span className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
            </label>
          </div>

          <hr className="border-slate-200 dark:border-slate-700" />

          <div className="space-y-2">
            <button
              type="button"
              onClick={onExportJson}
              className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Xuất dữ liệu JSON' : 'Export JSON backup'}</span>
            </button>

            <button
              type="button"
              onClick={onResetAll}
              className="w-full py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Đặt lại dữ liệu mẫu' : 'Reset sample data'}</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
