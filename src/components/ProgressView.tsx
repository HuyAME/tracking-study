import React, { useEffect, useRef } from 'react';
import { Award, CheckCircle2, Clock, Flame, ListChecks, Play, Pause, RotateCcw, Target, Timer, Trophy } from 'lucide-react';
import { Language, PomodoroState, StreakData, StudyTask, UserProfile } from '../types';
import { StudyStreakSection } from './StudyStreakSection';

export interface TaskStatusCounts {
  todo: number;
  doing: number;
  done: number;
}

interface ProgressViewProps {
  tasks: StudyTask[];
  user: UserProfile;
  darkMode: boolean;
  lang: Language;
  previousCounts: TaskStatusCounts | null;
  onSyncChartCounts: (counts: TaskStatusCounts) => void;
  pomoMode: 'work' | 'break';
  pomoSec: number;
  pomoRunning: boolean;
  pomoState: PomodoroState;
  onSwitchPomoMode: (mode: 'work' | 'break') => void;
  onStartPomo: () => void;
  onPausePomo: () => void;
  onResetPomo: () => void;
  streakData: StreakData | null;
  streakLoading: boolean;
  streakError: string | null;
  onRetryStreak: () => void;
}

function drawRoundedTopBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (h <= 0) return;
  const radius = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  tasks,
  user,
  darkMode,
  lang,
  previousCounts,
  onSyncChartCounts,
  pomoMode,
  pomoSec,
  pomoRunning,
  pomoState,
  onSwitchPomoMode,
  onStartPomo,
  onPausePomo,
  onResetPomo,
  streakData,
  streakLoading,
  streakError,
  onRetryStreak,
}) => {
  const barCanvasRef = useRef<HTMLCanvasElement>(null);
  const pieCanvasRef = useRef<HTMLCanvasElement>(null);
  const prevRenderedRef = useRef<TaskStatusCounts | null>(previousCounts);
  const onSyncRef = useRef(onSyncChartCounts);
  onSyncRef.current = onSyncChartCounts;

  const now = new Date();
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const doing = tasks.filter((t) => t.status === 'doing').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const ontime = tasks.filter(
    (t) =>
      t.status === 'done' &&
      (!t.deadline || !t.completedAt || new Date(t.completedAt) <= new Date(t.deadline))
  ).length;
  const late = tasks.filter(
    (t) => t.status !== 'done' && t.deadline && new Date(t.deadline) < now
  ).length;

  useEffect(() => {
    const from: TaskStatusCounts = prevRenderedRef.current ?? { todo: 0, doing: 0, done: 0 };
    const to: TaskStatusCounts = { todo, doing, done };
    const hasChanged =
      from.todo !== to.todo || from.doing !== to.doing || from.done !== to.done;
    const isInitialZero = prevRenderedRef.current === null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const animDuration = prefersReducedMotion ? 0 : hasChanged ? 750 : 0;
    const hasDeltas =
      !isInitialZero &&
      (from.todo !== to.todo || from.doing !== to.doing || from.done !== to.done);
    const totalDuration = prefersReducedMotion ? 0 : hasDeltas ? 2100 : animDuration;

    const titleTxtColor = darkMode ? '#F1F5F9' : '#0F172A';
    const labelTxtColor = darkMode ? '#CBD5E1' : '#334155';
    const gridColor = darkMode ? 'rgba(255, 255, 255, 0.10)' : 'rgba(15, 23, 42, 0.08)';
    const labels =
      lang === 'vi'
        ? ['Chưa làm', 'Đang làm', 'Hoàn thành']
        : ['To Do', 'In Progress', 'Done'];
    const barPalettes = [
      { top: 'rgba(148, 163, 184, 0.92)', bottom: 'rgba(100, 116, 139, 0.72)', solid: '#94A3B8' },
      { top: 'rgba(251, 191, 36, 0.95)', bottom: 'rgba(217, 119, 6, 0.78)', solid: '#F59E0B' },
      { top: 'rgba(52, 211, 153, 0.95)', bottom: 'rgba(5, 150, 105, 0.78)', solid: '#10B981' },
    ];

    const fromVals = [from.todo, from.doing, from.done];
    const toVals = [to.todo, to.doing, to.done];
    const deltas = toVals.map((v, i) => v - fromVals[i]);

    const fromMax = Math.max(1, ...fromVals);
    const toMax = Math.max(1, ...toVals);

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

    const setupHiDpi = (canvas: HTMLCanvasElement, w: number, h: number) => {
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return ctx;
    };

    const drawFrame = (elapsedMs: number) => {
      const tRaw = animDuration > 0 ? Math.min(1, elapsedMs / animDuration) : 1;
      // Cubic ease-out for smooth rising and lowering
      const ease = 1 - Math.pow(1 - tRaw, 3);

      // Delta badge fades out between 1200ms and 2100ms
      let deltaAlpha = 0;
      if (hasDeltas && totalDuration > animDuration) {
        if (elapsedMs <= 1200) {
          deltaAlpha = Math.min(1, elapsedMs / 180);
        } else {
          deltaAlpha = Math.max(0, 1 - (elapsedMs - 1200) / (totalDuration - 1200));
        }
      }

      const curVals = fromVals.map((fv, i) => fv + (toVals[i] - fv) * ease);
      const curMax = Math.max(1, fromMax + (toMax - fromMax) * ease);

      // 1. Draw Animated Bar Chart (Liquid Glass bars + Plus Jakarta Sans typography)
      const c1 = barCanvasRef.current;
      if (c1) {
        const ctx = setupHiDpi(c1, 520, 210);
        if (ctx) {
          ctx.clearRect(0, 0, 520, 210);
          const baseY = 166;
          const maxBarH = 112;

          // Subtle horizontal reference gridlines
          ctx.strokeStyle = gridColor;
          ctx.lineWidth = 1;
          [0, 0.5, 1].forEach((ratio) => {
            const gy = Math.round(baseY - maxBarH * ratio) + 0.5;
            ctx.beginPath();
            ctx.moveTo(40, gy);
            ctx.lineTo(480, gy);
            ctx.stroke();
          });

          curVals.forEach((v, i) => {
            const x = 76 + i * 144;
            const barW = 64;
            const h = Math.max(0, (v / curMax) * maxBarH);
            const y = baseY - h;

            // Translucent liquid-glass bar gradient + highlight
            ctx.save();
            if (hasDeltas && deltas[i] > 0 && tRaw < 1) {
              ctx.shadowColor = 'rgba(16, 185, 129, 0.48)';
              ctx.shadowBlur = 16 * (1 - tRaw * 0.4);
            } else {
              ctx.shadowColor = darkMode ? 'rgba(0, 0, 0, 0.25)' : 'rgba(15, 23, 42, 0.08)';
              ctx.shadowBlur = 10;
              ctx.shadowOffsetY = 4;
            }
            const grad = ctx.createLinearGradient(x, y, x, baseY);
            grad.addColorStop(0, barPalettes[i].top);
            grad.addColorStop(1, barPalettes[i].bottom);
            ctx.fillStyle = grad;
            drawRoundedTopBar(ctx, x, y, barW, h, 10);
            ctx.restore();

            // Specular glass edge highlight on bar
            if (h > 4) {
              ctx.save();
              ctx.strokeStyle = darkMode ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.72)';
              ctx.lineWidth = 1.25;
              const radius = Math.min(10, h / 2, barW / 2);
              ctx.beginPath();
              ctx.moveTo(x + 1, baseY - 1);
              ctx.lineTo(x + 1, y + radius);
              ctx.quadraticCurveTo(x + 1, y + 1, x + radius, y + 1);
              ctx.lineTo(x + barW - radius, y + 1);
              ctx.quadraticCurveTo(x + barW - 1, y + 1, x + barW - 1, y + radius);
              ctx.lineTo(x + barW - 1, baseY - 1);
              ctx.stroke();
              ctx.restore();
            }

            // Count value above bar — matches title font (Plus Jakarta Sans)
            const displayVal = tRaw >= 1 ? toVals[i] : Math.round(v);
            ctx.fillStyle = titleTxtColor;
            ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(displayVal), x + barW / 2, y - 9);

            // Animated delta indicator (+1 up / -1 down)
            if (deltaAlpha > 0 && deltas[i] !== 0) {
              const isUp = deltas[i] > 0;
              const deltaStr = isUp ? `+${deltas[i]} ↑` : `${deltas[i]} ↓`;
              const floatOffset = (1 - deltaAlpha) * (isUp ? -6 : 6);
              ctx.save();
              ctx.globalAlpha = deltaAlpha;
              ctx.fillStyle = isUp
                ? darkMode
                  ? '#34D399'
                  : '#059669'
                : darkMode
                ? '#F87171'
                : '#DC2626';
              ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
              ctx.fillText(deltaStr, x + barW / 2, Math.max(14, y - 26 + floatOffset));
              ctx.restore();
            }

            // Category label — matches title font (Plus Jakarta Sans)
            ctx.fillStyle = labelTxtColor;
            ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(labels[i], x + barW / 2, baseY + 23);
          });
        }
      }

      // 2. Draw Strictly Circular Liquid-Glass Donut Chart (220x220 square canvas)
      const c2 = pieCanvasRef.current;
      if (c2) {
        const ctx = setupHiDpi(c2, 220, 220);
        if (ctx) {
          ctx.clearRect(0, 0, 220, 220);
          const cx = 110;
          const cy = 110;
          const outerR = 92;
          const innerR = 60;
          const total = curVals[0] + curVals[1] + curVals[2];

          if (total <= 0.001) {
            ctx.beginPath();
            ctx.arc(cx, cy, (outerR + innerR) / 2, 0, Math.PI * 2);
            ctx.lineWidth = outerR - innerR;
            ctx.strokeStyle = gridColor;
            ctx.stroke();

            ctx.fillStyle = titleTxtColor;
            ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('0%', cx, cy);
            return;
          }

          let start = -Math.PI / 2;
          curVals.forEach((val, idx) => {
            if (val <= 0.0001) return;
            const ang = (val / total) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, outerR, start, start + ang);
            ctx.closePath();

            const grad = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
            grad.addColorStop(0, barPalettes[idx].top);
            grad.addColorStop(1, barPalettes[idx].bottom);
            ctx.fillStyle = grad;
            ctx.fill();
            start += ang;
          });

          // Punch out transparent center hole so liquid-glass backdrop refracts cleanly through it
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Subtle specular glass rim on outer & inner circle edges
          ctx.save();
          ctx.strokeStyle = darkMode ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, outerR - 1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, innerR + 1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Centered percentage — matches title font (Plus Jakarta Sans)
          const pct = Math.round((curVals[2] / total) * 100);
          ctx.fillStyle = titleTxtColor;
          ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${pct}%`, cx, cy);
        }
      }
    };

    let rafId = 0;
    let startTime: number | null = null;
    let synced = false;

    if (totalDuration === 0) {
      drawFrame(0);
      prevRenderedRef.current = to;
      onSyncRef.current(to);
      return;
    }

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      drawFrame(elapsed);

      if (!synced && elapsed >= animDuration) {
        synced = true;
        prevRenderedRef.current = to;
        onSyncRef.current(to);
      }

      if (elapsed < totalDuration) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [todo, doing, done, darkMode, lang]);

  const mins = String(Math.floor(pomoSec / 60)).padStart(2, '0');
  const secs = String(pomoSec % 60).padStart(2, '0');

  const badges = [
    {
      id: 'start',
      icon: Target,
      name: lang === 'vi' ? 'Khởi đầu' : 'Starter',
      desc: lang === 'vi' ? 'Có ít nhất 1 bài tập' : 'Create at least 1 task',
      earned: tasks.length >= 1,
    },
    {
      id: 'diligent',
      icon: CheckCircle2,
      name: lang === 'vi' ? 'Chăm chỉ' : 'Diligent',
      desc: lang === 'vi' ? 'Hoàn thành 2 bài tập' : 'Complete 2 tasks',
      earned: done >= 2,
    },
    {
      id: 'streak',
      icon: Flame,
      name: lang === 'vi' ? 'Giữ lửa' : 'On Fire',
      desc: lang === 'vi' ? 'Streak 3 ngày' : '3-day streak',
      earned: (streakData?.currentStreak ?? user.streak ?? 0) >= 3,
    },
    {
      id: 'focus',
      icon: Timer,
      name: lang === 'vi' ? 'Tập trung' : 'Focused',
      desc: lang === 'vi' ? '1 phiên Pomodoro' : '1 Pomodoro session',
      earned: pomoState.count >= 1,
    },
  ];

  return (
    <div className="space-y-5">
      {/* 6 Unified Cards (3x2 Grid) including Circular Completion Rate */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2.5">
            <ListChecks className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold tabular-nums">{tasks.length}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {lang === 'vi' ? 'Tổng bài tập' : 'Total tasks'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold tabular-nums">{ontime}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {lang === 'vi' ? 'Hoàn thành đúng hạn' : 'Completed on time'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center mb-2.5">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold tabular-nums">{late}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {lang === 'vi' ? 'Trễ hạn' : 'Overdue'}
          </div>
        </div>

        <div
          title={
            streakData?.studiedToday
              ? lang === 'vi'
                ? 'Đã hoàn thành mục tiêu học tập hôm nay'
                : 'Completed daily study goal'
              : lang === 'vi'
              ? 'Chưa ghi nhận hoạt động học tập hôm nay'
              : 'No study activity recorded today'
          }
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4"
        >
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2.5 ${
              streakData?.studiedToday
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'
            }`}
          >
            <Flame className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold tabular-nums">
            {streakLoading && !streakData
              ? '…'
              : streakData?.currentStreak ?? user.streak ?? 0}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {lang === 'vi' ? 'Chuỗi ngày học' : 'Study streak'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-2.5">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold tabular-nums">
            {streakLoading && !streakData ? '…' : streakData?.longestStreak ?? 0}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {lang === 'vi' ? 'Chuỗi dài nhất' : 'Longest streak'}
          </div>
        </div>

        {/* 6th Slot: Liquid Glass Circular Completion Rate */}
        <div className="relative overflow-hidden rounded-xl p-4 bg-white/60 dark:bg-slate-800/45 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 dark:border-white/15 shadow-[0_12px_36px_-8px_rgba(16,185,129,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_16px_40px_-8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 w-32 h-32 rounded-full bg-sky-400/20 dark:bg-sky-500/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-8 w-32 h-32 rounded-full bg-emerald-300/20 dark:bg-emerald-500/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/50 via-white/10 to-transparent dark:from-white/10 dark:via-transparent dark:to-transparent"
          />

          <div className="relative z-10 min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {lang === 'vi' ? 'Tỷ lệ hoàn thành' : 'Completion Rate'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {lang === 'vi'
                ? `${done}/${tasks.length} bài tập`
                : `${done}/${tasks.length} tasks`}
            </div>
          </div>

          <canvas
            ref={pieCanvasRef}
            width={220}
            height={220}
            className="relative z-10 w-[96px] h-[96px] aspect-square shrink-0"
          />
        </div>
      </div>

      {/* Study Streak Section (Daily Status, 4 Milestone Badges, Monthly History) */}
      <StudyStreakSection
        streakData={streakData}
        loading={streakLoading}
        error={streakError}
        lang={lang}
        onRetry={onRetryStreak}
      />

      {/* Full-width Liquid Glass Status Distribution Bar Chart */}
      <div className="relative overflow-hidden rounded-2xl p-5 bg-white/60 dark:bg-slate-800/45 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 dark:border-white/15 shadow-[0_12px_36px_-8px_rgba(79,70,229,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_16px_40px_-8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14)]">
        {/* Ambient liquid refraction blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -left-10 w-56 h-56 rounded-full bg-indigo-400/20 dark:bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-6 w-52 h-52 rounded-full bg-emerald-400/20 dark:bg-emerald-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/50 via-white/10 to-transparent dark:from-white/10 dark:via-transparent dark:to-transparent"
        />

        <div className="relative z-10">
          <h3 className="text-sm font-bold mb-3 text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Phân bố bài tập theo trạng thái' : 'Task Distribution by Status'}
          </h3>
          <canvas
            ref={barCanvasRef}
            width={520}
            height={210}
            className="w-full aspect-[520/210] max-h-[240px]"
          />
        </div>
      </div>

      {/* Bottom Row: Pomodoro + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 flex flex-col items-center gap-3.5">
          <h3 className="text-sm font-bold self-start flex items-center gap-2">
            <Timer className="w-4 h-4 text-rose-500" />
            <span>Focus Timer</span>
          </h3>

          <div className="font-mono-nums text-4xl font-bold px-7 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            {mins}:{secs}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onSwitchPomoMode('work')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                pomoMode === 'work'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'vi' ? 'Học (25p)' : 'Study (25m)'}
            </button>
            <button
              type="button"
              onClick={() => onSwitchPomoMode('break')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                pomoMode === 'break'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'vi' ? 'Nghỉ (5p)' : 'Break (5m)'}
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onStartPomo}
              disabled={pomoRunning}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Bắt đầu' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={onPausePomo}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Tạm dừng' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={onResetPomo}
              className="px-3 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi' ? 'Phiên hôm nay:' : "Today's sessions:"}{' '}
            <strong className="tabular-nums text-slate-900 dark:text-slate-100">
              {pomoState.count}
            </strong>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
          <h3 className="text-sm font-bold mb-3.5 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span>{lang === 'vi' ? 'Thành tích' : 'Achievements'}</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {badges.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.id}
                  className={`border rounded-xl p-3 text-center transition-opacity ${
                    b.earned
                      ? 'bg-indigo-50/80 border-indigo-200 dark:bg-indigo-500/20 dark:border-indigo-500'
                      : 'border-slate-200 dark:border-slate-700 opacity-45 grayscale'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 mx-auto mb-2 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold mb-0.5">{b.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    {b.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
