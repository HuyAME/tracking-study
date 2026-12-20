import React, { useRef, useState } from 'react';
import { Bookmark, Bold, Code, Heart, Italic, MessageCircle } from 'lucide-react';
import { CommunityPost, Language, UserProfile } from '../types';
import { getInitials, sanitizePostHtml } from '../utils/storage';

interface CommunityViewProps {
  posts: CommunityPost[];
  user: UserProfile;
  searchQuery: string;
  lang: Language;
  onCreatePost: (subject: string, htmlContent: string) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onOpenComments: (post: CommunityPost) => void;
  onWarn: (msg: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  posts,
  user,
  searchQuery,
  lang,
  onCreatePost,
  onToggleLike,
  onToggleBookmark,
  onOpenComments,
  onWarn,
}) => {
  const [filter, setFilter] = useState('all');
  const [subject, setSubject] = useState('Toán');
  const editorRef = useRef<HTMLDivElement>(null);

  const uid = user.id || 'guest';

  const filteredPosts = posts.filter((p) => {
    if (filter === 'saved' && !(p.bookmarks || []).includes(uid)) return false;
    if (filter !== 'all' && filter !== 'saved' && p.subject !== filter) return false;
    if (searchQuery && !`${p.content} ${p.authorName}`.toLowerCase().includes(searchQuery))
      return false;
    return true;
  });

  const handleFormat = (cmd: 'bold' | 'italic' | 'code') => {
    if (cmd === 'code') {
      const sel = window.getSelection()?.toString() || 'công thức';
      document.execCommand(
        'insertHTML',
        false,
        `<code>${sel.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`
      );
    } else {
      document.execCommand(cmd);
    }
    editorRef.current?.focus();
  };

  const handleSubmit = () => {
    const el = editorRef.current;
    if (!el || !el.textContent?.trim()) {
      onWarn(lang === 'vi' ? 'Vui lòng nhập nội dung' : 'Please enter content');
      return;
    }
    const cleanHtml = sanitizePostHtml(el.innerHTML);
    onCreatePost(subject, cleanHtml);
    el.innerHTML = '';
  };

  const filterButtons: [string, string][] = [
    ['all', lang === 'vi' ? 'Tất cả' : 'All'],
    ['Toán', 'Toán'],
    ['Văn', 'Văn'],
    ['Anh', 'Anh'],
    ['Lý', 'Lý'],
    ['Hóa', 'Hóa'],
    ['Sinh', 'Sinh'],
    ['Khác', lang === 'vi' ? 'Khác' : 'Other'],
    ['saved', lang === 'vi' ? 'Đã lưu' : 'Saved'],
  ];

  const totalComments = posts.reduce((acc, p) => acc + (p.comments || []).length, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-5 items-start">
      <div>
        {/* Post Composer */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl mb-4 overflow-hidden">
          <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => handleFormat('bold')}
              title="In đậm"
              className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center hover:border-indigo-500 cursor-pointer"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFormat('italic')}
              title="In nghiêng"
              className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center hover:border-indigo-500 cursor-pointer"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFormat('code')}
              title="Công thức / Code"
              className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center hover:border-indigo-500 cursor-pointer"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-placeholder={
              lang === 'vi'
                ? 'Bạn đang học gì hôm nay? Chia sẻ với lớp nhé...'
                : 'What are you studying today? Share with class...'
            }
            className="min-h-[92px] p-3.5 text-sm outline-none"
          />

          <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm cursor-pointer"
            >
              {['Toán', 'Văn', 'Anh', 'Lý', 'Hóa', 'Sinh', 'Khác'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {lang === 'vi' ? 'Đăng bài' : 'Post'}
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2 mb-4">
          {filterButtons.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                filter === k
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Post Feed */}
        {filteredPosts.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {lang === 'vi' ? 'Chưa có bài viết nào.' : 'No posts found.'}
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredPosts.map((p) => {
              const liked = (p.likes || []).includes(uid);
              const saved = (p.bookmarks || []).includes(uid);
              return (
                <article
                  key={p.id}
                  className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <div className="flex items-center gap-3 px-4 pt-4 pb-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {getInitials(p.authorName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{p.authorName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {p.subject} · {new Date(p.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>

                  <div
                    className="px-4 pb-3 text-sm leading-relaxed post-rich-content"
                    dangerouslySetInnerHTML={{ __html: sanitizePostHtml(p.content) }}
                  />

                  <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-t border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => onToggleLike(p.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        liked
                          ? 'text-red-600 dark:text-red-400 font-semibold bg-red-50/70 dark:bg-red-950/30'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                      <span className="tabular-nums">
                        {(p.likes || []).length} {lang === 'vi' ? 'Thích' : 'Like'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenComments(p)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="tabular-nums">
                        {(p.comments || []).length} {lang === 'vi' ? 'Bình luận' : 'Comments'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(p.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        saved
                          ? 'text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50/70 dark:bg-indigo-950/30'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                      <span>
                        {saved
                          ? lang === 'vi'
                            ? 'Đã lưu'
                            : 'Saved'
                          : lang === 'vi'
                          ? 'Lưu'
                          : 'Save'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Community Sidebar */}
      <aside className="space-y-4">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <h3 className="text-sm font-bold mb-3">
            {lang === 'vi' ? 'Chủ đề nổi bật' : 'Trending Topics'}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['Toán', 'Văn', 'Anh', 'Lý', 'Hóa', 'Sinh'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setFilter(tag)}
                className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors cursor-pointer"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <h3 className="text-sm font-bold mb-3">{lang === 'vi' ? 'Thống kê' : 'Statistics'}</h3>
          <div className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
            <div className="py-2 flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'Bài viết' : 'Posts'}
              </span>
              <strong className="tabular-nums">{posts.length}</strong>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'Bình luận' : 'Comments'}
              </span>
              <strong className="tabular-nums">{totalComments}</strong>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
