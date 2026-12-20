import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { Language, StreakData } from '../types';
import { STREAK_BADGE_DEFINITIONS } from '../utils/streak';

interface StudyStreakSectionProps {
  streakData: StreakData | null;
  loading: boolean;
  error: string | null;
  lang: Language;
  onRetry: () => void;
}

const BADGE_ACCENTS: Record<number, string> = {
  3: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/50 dark:text-amber-300',
  7: 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/15 dark:border-indigo-500/50 dark:text-indigo-300',
  14: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/50 dark:text-emerald-300',
  30: 'bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-500/15 dark:border-violet-500/50 dark:text-violet-300',
};

const BADGE_ICON_BG: Record<number, string> = {
  3: 'bg-amber-500 text-white',
  7: 'bg-indigo-600 text-white',
  14: 'bg-emerald-600 text-white',
  30: 'bg-violet-600 text-white',
};

function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const StudyStreakSection: React.FC<StudyStreakSectionProps> = ({
  streakData,
  loading,
  error,
  lang,
  onRetry,
}) => {
  const [calDate, setCalDate] = useState(() => new Date());

  const studyDateSet = useMemo(
    () => new Set(streakData?.studyDates || []),
    [streakData?.studyDates]
  );

  const unlockedMap = useMemo(() => {
    const map = new Map<number, string>();
    (streakData?.badges || []).forEach((b) => {
      map.set(b.milestoneDays, b.unlockedAt);
    });
    return map;
  }, [streakData?.badges]);

  const recentDates = useMemo(() => {
    return [...(streakData?.studyDates || [])].sort().reverse().slice(0, 7);
  }, [streakData?.studyDates]);

  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayVn = streakData?.todayVn || '';

  const studiedInMonthCount = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    return (streakData?.studyDates || []).filter((d) => d.startsWith(prefix)).length;
  }, [streakData?.studyDates, year, month]);

  if (loading && !streakData) {
    return (
      <div className="h-44 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 animate-pulse p-5" />
    );
  }

  if (error && !streakData) {
    return (
      <div className="rounded-xl border border-red-200 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-red-700 dark:text-red-300">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <div className="text-sm font-bold">
              {lang === 'vi'
                ? 'Không thể tải dữ liệu Chuỗi ngày học'
                : 'Unable to load Study Streak'}
            </div>
            <div className="text-xs opacity-90 mt-0.5">{error}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 hover:bg-red-100/60 dark:hover:bg-red-900/40 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{lang === 'vi' ? 'Thử lại' : 'Retry'}</span>
        </button>
      </div>
    );
  }

  const currentStreak = streakData?.currentStreak ?? 0;
  const studiedToday = streakData?.studiedToday ?? false;

  return (
    <section className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-red-700 dark:text-red-300">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="font-semibold underline cursor-pointer whitespace-nowrap"
          >
            {lang === 'vi' ? 'Thử lại' : 'Retry'}
          </button>
        </div>
      )}

      {/* Compact Daily Study Status Line */}
      <div
        className={`rounded-xl border px-4 py-3 flex flex-wrap items-center gap-2 text-xs ${
          studiedToday
            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
            : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300'
        }`}
      >
        {studiedToday ? (
          <>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">
              {lang === 'vi'
                ? 'Đã hoàn thành mục tiêu học tập hôm nay'
                : 'Daily study goal completed'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="opacity-90">
              {lang === 'vi'
                ? `Tuyệt vời! Bạn đã duy trì chuỗi học tập ${currentStreak} ngày liên tiếp.`
                : `Great job! You have kept a ${currentStreak}-day study streak.`}
            </span>
          </>
        ) : (
          <>
            <Flame className="w-4 h-4 shrink-0" />
            <span className="font-semibold">
              {lang === 'vi'
                ? 'Chưa ghi nhận hoạt động học tập hôm nay'
                : 'No study activity recorded today'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="opacity-90">
              {lang === 'vi'
                ? 'Hoàn thành 1 bài tập hoặc 1 phiên Pomodoro để giữ chuỗi!'
                : 'Complete a task or Pomodoro session to keep your streak!'}
            </span>
          </>
        )}
      </div>

      {/* 3.3 & 3.4: Badges + Monthly Study History Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-4 items-start">
        {/* Khu vực Huy hiệu */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <Award className="w-4 h-4 text-amber-500" />
              <span>{lang === 'vi' ? 'Huy hiệu chuỗi ngày học' : 'Streak Badges'}</span>
            </h3>
            <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
              {unlockedMap.size} / {STREAK_BADGE_DEFINITIONS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STREAK_BADGE_DEFINITIONS.map((b) => {
              const unlockedAt = unlockedMap.get(b.milestoneDays);
              const isUnlocked = Boolean(unlockedAt);
              const accentClass = BADGE_ACCENTS[b.milestoneDays] || BADGE_ACCENTS[3];
              const iconBgClass = BADGE_ICON_BG[b.milestoneDays] || BADGE_ICON_BG[3];

              return (
                <div
                  key={b.milestoneDays}
                  className={`rounded-xl border p-3.5 flex items-start gap-3 transition-all ${
                    isUnlocked
                      ? accentClass
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 opacity-65'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? iconBgClass
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isUnlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-snug">
                      {lang === 'vi' ? b.nameVi : b.nameEn}
                    </div>
                    <div className="text-[11px] opacity-85 mt-0.5 tabular-nums">
                      {isUnlocked
                        ? lang === 'vi'
                          ? `Mốc ${b.milestoneDays} ngày · Đã mở khóa`
                          : `${b.milestoneDays}-day milestone · Unlocked`
                        : lang === 'vi'
                        ? b.descVi
                        : b.descEn}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Khu vực Lịch sử học tập */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{lang === 'vi' ? 'Lịch sử học tập' : 'Study History'}</span>
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCalDate(new Date(year, month - 1, 1))}
                aria-label={lang === 'vi' ? 'Tháng trước' : 'Previous month'}
                className="p-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-semibold tabular-nums min-w-[78px] text-center">
                {lang === 'vi' ? `T${month + 1}/${year}` : `${month + 1}/${year}`}
              </span>
              <button
                type="button"
                onClick={() => setCalDate(new Date(year, month + 1, 1))}
                aria-label={lang === 'vi' ? 'Tháng sau' : 'Next month'}
                className="p-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => (
              <div
                key={w}
                className="text-center text-[11px] font-semibold text-slate-400 dark:text-slate-500 py-1"
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`pad-${i}`} className="h-8" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const d = idx + 1;
              const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(
                2,
                '0'
              )}`;
              const isStudied = studyDateSet.has(ds);
              const isToday = ds === todayVn;

              return (
                <div
                  key={ds}
                  title={
                    isStudied
                      ? lang === 'vi'
                        ? `${formatShortDate(ds)} · Đã học`
                        : `${formatShortDate(ds)} · Studied`
                      : formatShortDate(ds)
                  }
                  className={`h-8 rounded-lg flex items-center justify-center text-xs font-semibold tabular-nums transition-colors ${
                    isStudied
                      ? 'bg-emerald-500 text-white dark:bg-emerald-500/90'
                      : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400'
                  } ${
                    isToday
                      ? 'ring-2 ring-indigo-500 ring-offset-1 ring-offset-white dark:ring-offset-slate-800'
                      : ''
                  }`}
                >
                  {d}
                </div>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              <span>
                {lang === 'vi'
                  ? `Đã học ${studiedInMonthCount} ngày trong tháng`
                  : `${studiedInMonthCount} study days this month`}
              </span>
            </span>
            {recentDates.length > 0 && (
              <span className="tabular-nums truncate">
                {lang === 'vi' ? 'Gần nhất:' : 'Latest:'} {formatShortDate(recentDates[0])}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
