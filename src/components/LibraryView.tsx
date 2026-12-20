import React, { useRef, useState } from 'react';
import { CloudUpload, Download, Eye, FileText } from 'lucide-react';
import { Language, StudyDoc } from '../types';

interface LibraryViewProps {
  docs: StudyDoc[];
  searchQuery: string;
  lang: Language;
  onPrepUpload: (file: File) => void;
  onViewDoc: (doc: StudyDoc) => void;
  onDownloadDoc: (doc: StudyDoc) => void;
}

const SUBJECTS = ['Toán', 'Văn', 'Anh', 'Lý', 'Hóa', 'Sinh'];

export const SUBJECT_DOC_STYLES: Record<string, { iconBox: string; text: string }> = {
  Toán: {
    iconBox: 'bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    text: 'text-blue-600 dark:text-blue-400',
  },
  Văn: {
    iconBox: 'bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400',
    text: 'text-rose-600 dark:text-rose-400',
  },
  Anh: {
    iconBox: 'bg-violet-50 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400',
    text: 'text-violet-600 dark:text-violet-400',
  },
  Lý: {
    iconBox: 'bg-amber-50 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400',
    text: 'text-amber-600 dark:text-amber-400',
  },
  Hóa: {
    iconBox: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400',
    text: 'text-cyan-600 dark:text-cyan-400',
  },
  Sinh: {
    iconBox: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
};

export function getSubjectDocStyle(subject: string): { iconBox: string; text: string } {
  return (
    SUBJECT_DOC_STYLES[subject] || {
      iconBox: 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300',
      text: 'text-slate-600 dark:text-slate-300',
    }
  );
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  docs,
  searchQuery,
  lang,
  onPrepUpload,
  onViewDoc,
  onDownloadDoc,
}) => {
  const [gradeFilter, setGradeFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDocs = docs.filter((d) => {
    if (gradeFilter && d.grade !== gradeFilter) return false;
    if (subjectFilter && d.subject !== subjectFilter) return false;
    if (searchQuery && !`${d.title} ${d.subject}`.toLowerCase().includes(searchQuery)) return false;
    return true;
  });

  return (
    <div>
      {/* Upload Dropzone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) onPrepUpload(file);
        }}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer mb-5 transition-colors ${
          isDragOver
            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-500'
        }`}
      >
        <CloudUpload className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mx-auto mb-2" />
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {lang === 'vi' ? 'Kéo thả file vào đây hoặc ' : 'Drop a file here or '}
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
            {lang === 'vi' ? 'bấm để tải lên tài liệu' : 'click to upload'}
          </span>
        </p>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPrepUpload(file);
            e.target.value = '';
          }}
        />
      </div>

      {/* Main Library Layout */}
      <div className="flex flex-col md:flex-row gap-5 items-start">
        <aside className="w-full md:w-[230px] shrink-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
          <div>
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              {lang === 'vi' ? 'Khối lớp' : 'Grade'}
            </h4>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">{lang === 'vi' ? 'Tất cả khối' : 'All grades'}</option>
              <option value="10">{lang === 'vi' ? 'Lớp 10' : 'Grade 10'}</option>
              <option value="11">{lang === 'vi' ? 'Lớp 11' : 'Grade 11'}</option>
              <option value="12">{lang === 'vi' ? 'Lớp 12' : 'Grade 12'}</option>
            </select>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              {lang === 'vi' ? 'Môn học' : 'Subject'}
            </h4>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">{lang === 'vi' ? 'Tất cả môn' : 'All subjects'}</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setGradeFilter('');
              setSubjectFilter('');
            }}
            className="w-full py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            {lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
          </button>
        </aside>

        <div className="flex-1 min-w-0 w-full">
          {filteredDocs.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Không có tài liệu phù hợp.' : 'No matching documents.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredDocs.map((d) => {
                const style = getSubjectDocStyle(d.subject);
                return (
                  <div
                    key={d.id}
                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col gap-3"
                  >
                    <div className="flex gap-3 items-start">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${style.iconBox}`}
                      >
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold leading-snug mb-1.5">{d.title}</h4>
                        <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5 tabular-nums">
                          <div className="font-medium">
                            <span className={style.text}>{d.subject}</span>
                            <span className="text-slate-400 dark:text-slate-500"> · </span>
                            <span>
                              {lang === 'vi' ? `Lớp ${d.grade}` : `Grade ${d.grade}`} · {d.fileType}
                            </span>
                          </div>
                          <div>
                            {d.downloads || 0} {lang === 'vi' ? 'lượt tải' : 'downloads'} · {d.author}
                          </div>
                        </div>
                      </div>
                    </div>

                  <div className="flex gap-2 mt-auto pt-1">
                    <button
                      type="button"
                      onClick={() => onViewDoc(d)}
                      className="flex-1 py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === 'vi' ? 'Xem' : 'View'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadDoc(d)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{lang === 'vi' ? 'Tải' : 'Download'}</span>
                    </button>
                  </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
