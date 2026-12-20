import React, { useEffect, useState } from 'react';
import { MessageCircle, Pin, X } from 'lucide-react';
import {
  CommunityPost,
  DocType,
  Language,
  StudyDoc,
  StudyTask,
  TaskPriority,
} from '../types';
import { sanitizePostHtml } from '../utils/storage';

interface TaskModalProps {
  open: boolean;
  editingTask: StudyTask | null;
  defaultDeadline?: string;
  lang: Language;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    subject: string;
    deadline: string;
    priority: TaskPriority;
    note: string;
  }) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  open,
  editingTask,
  defaultDeadline,
  lang,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Toán');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingTask) {
      setTitle(editingTask.title);
      setSubject(editingTask.subject);
      setDeadline(editingTask.deadline || '');
      setPriority(editingTask.priority);
      setNote(editingTask.note || '');
    } else {
      setTitle('');
      setSubject('Toán');
      setPriority('medium');
      setNote('');
      setDeadline(
        defaultDeadline || new Date(Date.now() + 86400000).toISOString().slice(0, 16)
      );
    }
  }, [open, editingTask, defaultDeadline]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(lang === 'vi' ? 'Vui lòng nhập tên bài tập.' : 'Please enter task title.');
      return;
    }
    onSave({
      title: title.trim(),
      subject,
      deadline,
      priority,
      note: note.trim(),
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[520px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base font-bold">
            {editingTask
              ? lang === 'vi'
                ? 'Chỉnh sửa bài tập'
                : 'Edit Task'
              : lang === 'vi'
              ? 'Thêm bài tập'
              : 'Add Task'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto">
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Tên bài tập *' : 'Task Title *'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Làm bài tập Toán chương 3"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Môn học' : 'Subject'}
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {['Toán', 'Văn', 'Anh', 'Lý', 'Hóa', 'Sinh', 'Sử', 'Địa', 'Tin', 'Khác'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Hạn nộp' : 'Deadline'}
            </label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Mức ưu tiên' : 'Priority'}
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="high">{lang === 'vi' ? 'Cao' : 'High'}</option>
              <option value="medium">{lang === 'vi' ? 'Trung bình' : 'Medium'}</option>
              <option value="low">{lang === 'vi' ? 'Thấp' : 'Low'}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Ghi chú' : 'Notes'}
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={lang === 'vi' ? 'Ghi chú thêm...' : 'Additional notes...'}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Hủy' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Lưu' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface UploadDocModalProps {
  open: boolean;
  pendingFile: File | null;
  lang: Language;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    subject: string;
    grade: string;
    type: DocType;
  }) => void;
  onWarn: (msg: string) => void;
}

export const UploadDocModal: React.FC<UploadDocModalProps> = ({
  open,
  pendingFile,
  lang,
  onClose,
  onSave,
  onWarn,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Toán');
  const [grade, setGrade] = useState('11');
  const [type, setType] = useState<DocType>('exam');

  useEffect(() => {
    if (open && pendingFile) {
      setTitle(pendingFile.name.replace(/\.[^/.]+$/, ''));
    }
  }, [open, pendingFile]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onWarn(lang === 'vi' ? 'Vui lòng nhập tên tài liệu' : 'Please enter document title');
      return;
    }
    onSave({ title: title.trim(), subject, grade, type });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[520px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base font-bold">
            {lang === 'vi' ? 'Thông tin tài liệu' : 'Document Info'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Tên tài liệu *' : 'Document Title *'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Đề thi HK1 Toán 11"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Môn học' : 'Subject'}
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {['Toán', 'Văn', 'Anh', 'Lý', 'Hóa', 'Sinh'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Khối lớp' : 'Grade'}
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="10">{lang === 'vi' ? 'Lớp 10' : 'Grade 10'}</option>
              <option value="11">{lang === 'vi' ? 'Lớp 11' : 'Grade 11'}</option>
              <option value="12">{lang === 'vi' ? 'Lớp 12' : 'Grade 12'}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              {lang === 'vi' ? 'Loại tài liệu' : 'Document Type'}
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as DocType)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="exam">{lang === 'vi' ? 'Đề thi' : 'Exam'}</option>
              <option value="theory">{lang === 'vi' ? 'Lý thuyết' : 'Theory'}</option>
              <option value="answer">{lang === 'vi' ? 'Đáp án' : 'Answer Key'}</option>
              <option value="exercise">{lang === 'vi' ? 'Bài tập' : 'Exercise'}</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Hủy' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Lưu tài liệu' : 'Save Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface NotificationsModalProps {
  open: boolean;
  tasks: StudyTask[];
  lang: Language;
  onClose: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  open,
  tasks,
  lang,
  onClose,
}) => {
  if (!open) return null;
  const pending = tasks.filter((t) => t.status !== 'done');

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[560px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base font-bold">
            {lang === 'vi' ? 'Thông báo bài tập' : 'Task Notifications'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-2.5">
          {pending.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {lang === 'vi'
                ? 'Bạn đã hoàn thành tất cả bài tập!'
                : 'You have completed all tasks!'}
            </p>
          ) : (
            pending.map((t) => (
              <div
                key={t.id}
                className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-center gap-3"
              >
                <Pin className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{t.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {lang === 'vi' ? `Môn ${t.subject}` : t.subject} ·{' '}
                    {lang === 'vi' ? 'Hạn:' : 'Due:'}{' '}
                    {t.deadline
                      ? new Date(t.deadline).toLocaleString('vi-VN')
                      : lang === 'vi'
                      ? 'Không có'
                      : 'None'}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface DocPreviewModalProps {
  doc: StudyDoc | null;
  lang: Language;
  onClose: () => void;
}

export const DocPreviewModal: React.FC<DocPreviewModalProps> = ({ doc, lang, onClose }) => {
  if (!doc) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[640px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base font-bold truncate pr-4">{doc.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            {lang === 'vi'
              ? `Môn ${doc.subject} · Lớp ${doc.grade} · Tác giả: ${doc.author}`
              : `${doc.subject} · Grade ${doc.grade} · Author: ${doc.author}`}
          </p>
          <pre className="whitespace-pre-wrap bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm leading-relaxed font-sans">
            {doc.preview || ''}
          </pre>
        </div>
      </div>
    </div>
  );
};

interface CommentsModalProps {
  post: CommunityPost | null;
  lang: Language;
  onClose: () => void;
  onAddComment: (postId: string, text: string) => void;
}

export const CommentsModal: React.FC<CommentsModalProps> = ({
  post,
  lang,
  onClose,
  onAddComment,
}) => {
  const [commentText, setCommentText] = useState('');

  if (!post) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText.trim());
    setCommentText('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[640px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base font-bold">
            {lang === 'vi' ? `Bài viết của ${post.authorName}` : `Post by ${post.authorName}`}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div
            className="pb-3.5 border-b border-slate-200 dark:border-slate-700 text-sm post-rich-content"
            dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.content) }}
          />

          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={lang === 'vi' ? 'Viết bình luận...' : 'Write a comment...'}
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Gửi' : 'Send'}
            </button>
          </form>

          <div className="space-y-2.5">
            {(post.comments || []).length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Chưa có bình luận.' : 'No comments yet.'}
              </p>
            ) : (
              post.comments.map((c) => (
                <div
                  key={c.id}
                  className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-start gap-2.5"
                >
                  <MessageCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <div className="font-semibold">{c.authorName}</div>
                    <div className="text-slate-700 dark:text-slate-300">{c.text}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface EditNameModalProps {
  open: boolean;
  currentName: string;
  lang: Language;
  onClose: () => void;
  onSave: (newName: string) => void;
}

export const EditNameModal: React.FC<EditNameModalProps> = ({
  open,
  currentName,
  lang,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (open) setName(currentName);
  }, [open, currentName]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim());
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base font-bold">
            {lang === 'vi' ? 'Đổi họ và tên' : 'Update Display Name'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              {lang === 'vi' ? 'Họ và tên mới' : 'New display name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Hủy' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Lưu' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
