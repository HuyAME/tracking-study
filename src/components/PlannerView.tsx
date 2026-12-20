import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  LayoutGrid,
  List,
  Pause,
  Pencil,
  Play,
  Plus,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import { Language, PlannerViewMode, StreakData, StudyTask, TaskStatus } from '../types';

interface PlannerViewProps {
  tasks: StudyTask[];
  searchQuery: string;
  lang: Language;
  streakData: StreakData | null;
  streakLoading: boolean;
  onOpenProgress: () => void;
  onAddTask: (defaultDeadline?: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onMoveTask: (taskId: string, status: TaskStatus) => void;
  onToggleTaskTimer: (taskId: string) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  tasks,
  searchQuery,
  lang,
  streakData,
  streakLoading,
  onOpenProgress,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
  onToggleTaskTimer,
}) => {
  const [viewMode, setViewMode] = useState<PlannerViewMode>('kanban');
  const [calDate, setCalDate] = useState(() => new Date());
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const hasRunningTaskTimer = tasks.some(
    (t) => t.status === 'doing' && typeof t.timerStartedAt === 'number'
  );

  useEffect(() => {
    if (!hasRunningTaskTimer) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [hasRunningTaskTimer]);

  const getTaskElapsedSec = (t: StudyTask) => {
    const base = t.elapsedSec || 0;
    if (t.status === 'doing' && typeof t.timerStartedAt === 'number') {
      return base + Math.max(0, Math.floor((nowMs - t.timerStartedAt) / 1000));
    }
    return base;
  };

  const formatElapsed = (totalSec: number) => {
    const safe = Math.max(0, Math.floor(totalSec));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  };

  const filteredTasks = searchQuery
    ? tasks.filter((t) =>
        `${t.title} ${t.subject} ${t.note || ''}`.toLowerCase().includes(searchQuery)
      )
    : tasks;

  const toggleExpand = (id: string) => {
    setExpandedTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const priorityLabel = (p: StudyTask['priority']) => {
    if (p === 'high') return lang === 'vi' ? 'Ưu tiên cao' : 'High';
    if (p === 'medium') return lang === 'vi' ? 'Trung bình' : 'Medium';
    return lang === 'vi' ? 'Thấp' : 'Low';
  };

  const priorityColor = (p: StudyTask['priority']) => {
    if (p === 'high') return 'text-red-600 dark:text-red-400';
    if (p === 'medium') return 'text-amber-600 dark:text-amber-400';
    return 'text-emerald-600 dark:text-emerald-400';
  };

  const cols: { id: TaskStatus; label: string; dotClass: string }[] = [
    { id: 'todo', label: lang === 'vi' ? 'Chưa làm' : 'To Do', dotClass: 'bg-slate-400' },
    { id: 'doing', label: lang === 'vi' ? 'Đang làm' : 'In Progress', dotClass: 'bg-amber-500' },
    { id: 'done', label: lang === 'vi' ? 'Hoàn thành' : 'Done', dotClass: 'bg-emerald-500' },
  ];

  // Calendar calculation
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div>
      {/* Compact Study Streak Summary Card */}
      <button
        type="button"
        onClick={onOpenProgress}
        className="w-full mb-5 text-left bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-400/80 dark:hover:border-amber-500/60 rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              streakData?.studiedToday
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'
            }`}
          >
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {lang === 'vi'
                  ? `Chuỗi ngày học: ${streakLoading && !streakData ? '…' : streakData?.currentStreak ?? 0} ngày`
                  : `Study Streak: ${streakLoading && !streakData ? '…' : streakData?.currentStreak ?? 0} days`}
              </span>
              {streakData?.studiedToday ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {lang === 'vi' ? 'Đã học hôm nay' : 'Completed today'}
                  </span>
                </span>
              ) : (
                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  {lang === 'vi'
                    ? 'Chưa ghi nhận hoạt động hôm nay'
                    : 'Not recorded today'}
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums flex flex-wrap items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>
                {lang === 'vi'
                  ? `Chuỗi dài nhất: ${streakData?.longestStreak ?? 0} ngày`
                  : `Longest streak: ${streakData?.longestStreak ?? 0} days`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'vi'
                  ? 'Xem huy hiệu & lịch sử học tập'
                  : 'View badges & history'}
              </span>
            </div>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
      </button>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex items-center gap-1 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'kanban'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Kanban</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'calendar'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Lịch' : 'Calendar'}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Danh sách' : 'List'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onAddTask()}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'vi' ? 'Thêm bài tập' : 'Add Task'}</span>
        </button>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {cols.map((col) => {
            const list = filteredTasks.filter((t) => t.status === col.id);
            const isOver = dragOverCol === col.id;
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverCol(null);
                  const id = e.dataTransfer.getData('text/plain');
                  if (id) onMoveTask(id, col.id);
                }}
                className={`bg-white dark:bg-slate-800 border rounded-xl min-h-[220px] flex flex-col transition-colors ${
                  isOver
                    ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dotClass}`} />
                    <span>{col.label}</span>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {list.length}
                  </span>
                </div>

                <div className="p-3 space-y-2.5">
                  {list.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
                      {lang === 'vi' ? 'Trống' : 'Empty'}
                    </p>
                  ) : (
                    list.map((t) => {
                      const isExpanded = !!expandedTaskIds[t.id];
                      return (
                        <div
                          key={t.id}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
                          className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 cursor-grab active:cursor-grabbing"
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <button
                              type="button"
                              onClick={() => toggleExpand(t.id)}
                              className="font-semibold text-sm text-left flex-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                            >
                              {t.title}
                            </button>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => onEditTask(t)}
                                aria-label="Sửa bài tập"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-600 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteTask(t.id)}
                                aria-label="Xóa bài tập"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800 text-slate-500 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                              {t.subject}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-medium ${priorityColor(t.priority)}`}>
                              {priorityLabel(t.priority)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {t.deadline
                                ? t.deadline.replace('T', ' ')
                                : lang === 'vi'
                                ? 'Không hạn'
                                : 'No deadline'}
                            </span>
                          </div>

                          {isExpanded && (
                            <div className="mt-2.5 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                              {t.note ? (
                                t.note
                              ) : (
                                <span className="italic text-slate-400">
                                  {lang === 'vi' ? 'Không có ghi chú' : 'No notes'}
                                </span>
                              )}
                            </div>
                          )}

                          {t.status === 'todo' && (
                            <div className="mt-2.5 flex justify-end">
                              <button
                                type="button"
                                onClick={() => onMoveTask(t.id, 'doing')}
                                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <span>{lang === 'vi' ? 'Bắt đầu' : 'Start'}</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          {t.status === 'doing' && (() => {
                            const isRunning = typeof t.timerStartedAt === 'number';
                            return (
                              <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-1.5">
                                  <span
                                    className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                                      isRunning
                                        ? 'text-amber-600 dark:text-amber-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                    title={lang === 'vi' ? 'Thời gian làm' : 'Time spent'}
                                  >
                                    {isRunning ? (
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                    ) : (
                                      <Timer className="w-3.5 h-3.5" />
                                    )}
                                    <span>{formatElapsed(getTaskElapsedSec(t))}</span>
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => onToggleTaskTimer(t.id)}
                                    className={`px-2 py-0.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                                      isRunning
                                        ? 'border-amber-200 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:border-amber-500'
                                        : 'border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:border-indigo-500'
                                    }`}
                                  >
                                    {isRunning ? (
                                      <>
                                        <Pause className="w-3 h-3" />
                                        <span>{lang === 'vi' ? 'Dừng' : 'Pause'}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Play className="w-3 h-3" />
                                        <span>{lang === 'vi' ? 'Tiếp tục' : 'Resume'}</span>
                                      </>
                                    )}
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onMoveTask(t.id, 'done')}
                                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>{lang === 'vi' ? 'Hoàn thành' : 'Complete'}</span>
                                </button>
                              </div>
                            );
                          })()}

                          {t.status === 'done' && (
                            <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center gap-1.5 text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                              <Timer className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {lang === 'vi' ? 'Thời gian làm:' : 'Time spent:'}{' '}
                                {formatElapsed(getTaskElapsedSec(t))}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (() => {
        const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
        const trailingEmpty = totalCells - (startOffset + daysInMonth);
        const weekdayNames =
          lang === 'vi'
            ? ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
            : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const statusLabel = (s: TaskStatus) => {
          if (s === 'done') return lang === 'vi' ? 'Hoàn thành' : 'Done';
          if (s === 'doing') return lang === 'vi' ? 'Đang làm' : 'In Progress';
          return lang === 'vi' ? 'Chưa làm' : 'To Do';
        };
        const statusTextClass = (s: TaskStatus) => {
          if (s === 'done') return 'text-emerald-600 dark:text-emerald-400';
          if (s === 'doing') return 'text-amber-600 dark:text-amber-400';
          return 'text-slate-500 dark:text-slate-400';
        };

        return (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between font-bold rounded-t-xl">
              <span>
                {lang === 'vi' ? `Tháng ${month + 1} / ${year}` : `${month + 1} / ${year}`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCalDate(new Date(year, month - 1, 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalDate(new Date(year, month + 1, 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                <div
                  key={d}
                  className="py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700"
                >
                  {d}
                </div>
              ))}

              {Array.from({ length: startOffset }).map((_, i) => (
                <div
                  key={`empty-start-${i}`}
                  className={`min-h-[82px] border-b border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-900/30 ${
                    i < 6 ? 'border-r' : ''
                  }`}
                />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const d = idx + 1;
                const cellIndex = startOffset + idx;
                const colIdx = cellIndex % 7;
                const rowIdx = Math.floor(cellIndex / 7);
                const isLastRow = cellIndex >= totalCells - 7;
                const isBottomLeft = isLastRow && colIdx === 0;
                const isBottomRight = isLastRow && colIdx === 6;

                const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(
                  2,
                  '0'
                )}`;
                const dayTasks = filteredTasks.filter(
                  (t) => t.deadline && t.deadline.slice(0, 10) === ds
                );
                const isToday = ds === todayStr;
                const dateObj = new Date(year, month, d);
                const formattedHeaderDate = `${weekdayNames[dateObj.getDay()]}, ${String(
                  d
                ).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;

                const horizontalPos =
                  colIdx <= 1
                    ? 'left-0'
                    : colIdx >= 5
                    ? 'right-0'
                    : 'left-1/2 -translate-x-1/2';
                const verticalPos = rowIdx < 2 ? 'top-full mt-2' : 'bottom-full mb-2';
                const arrowHorizontal =
                  colIdx <= 1
                    ? 'left-5'
                    : colIdx >= 5
                    ? 'right-5'
                    : 'left-1/2 -translate-x-1/2';
                const arrowVertical =
                  rowIdx < 2
                    ? '-top-1.5 border-l border-t'
                    : '-bottom-1.5 border-r border-b';

                return (
                  <div
                    key={ds}
                    className={`relative group hover:z-30 focus-within:z-30 ${
                      colIdx < 6 ? 'border-r' : ''
                    } ${!isLastRow ? 'border-b' : ''} border-slate-200 dark:border-slate-700 ${
                      isBottomLeft ? 'rounded-bl-xl' : ''
                    } ${isBottomRight ? 'rounded-br-xl' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => onAddTask(`${ds}T23:59`)}
                      className={`w-full h-full min-h-[82px] p-1.5 text-left align-top flex flex-col hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-colors cursor-pointer ${
                        isBottomLeft ? 'rounded-bl-xl' : ''
                      } ${isBottomRight ? 'rounded-br-xl' : ''}`}
                    >
                      <span
                        className={`text-xs font-semibold tabular-nums mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                          isToday ? 'bg-indigo-600 text-white' : ''
                        }`}
                      >
                        {d}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {dayTasks.map((t) => (
                          <span
                            key={t.id}
                            className={`w-2 h-2 rounded-full ${
                              t.status === 'done'
                                ? 'bg-emerald-500'
                                : t.priority === 'high'
                                ? 'bg-red-600'
                                : t.priority === 'medium'
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                            }`}
                          />
                        ))}
                      </div>
                    </button>

                    {/* Hover / Focus Task Preview Card */}
                    <div
                      role="tooltip"
                      className={`absolute ${horizontalPos} ${verticalPos} z-40 w-64 sm:w-72 p-3.5 rounded-xl bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-900/10 dark:shadow-black/40 opacity-0 invisible translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 transition-all duration-150`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-3 h-3 rotate-45 absolute ${arrowHorizontal} ${arrowVertical} bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700`}
                      />
                      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/80 dark:border-slate-700/80">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {formattedHeaderDate}
                        </span>
                        <span className="text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {dayTasks.length > 0
                            ? lang === 'vi'
                              ? `${dayTasks.length} bài tập`
                              : `${dayTasks.length} ${dayTasks.length === 1 ? 'task' : 'tasks'}`
                            : lang === 'vi'
                            ? 'Trống'
                            : 'Empty'}
                        </span>
                      </div>

                      {dayTasks.length === 0 ? (
                        <div className="py-2 text-center">
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {lang === 'vi' ? 'Không có bài tập' : 'No tasks'}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                            {lang === 'vi'
                              ? 'Nhấn vào ô để thêm bài tập'
                              : 'Click cell to add a task'}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {dayTasks.slice(0, 5).map((t) => {
                            const timePart =
                              t.deadline && t.deadline.includes('T')
                                ? t.deadline.split('T')[1].slice(0, 5)
                                : '';
                            return (
                              <div
                                key={t.id}
                                className="flex items-start gap-2 text-left"
                              >
                                <span
                                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                    t.status === 'done'
                                      ? 'bg-emerald-500'
                                      : t.priority === 'high'
                                      ? 'bg-red-600'
                                      : t.priority === 'medium'
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-600'
                                  }`}
                                />
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100 break-words ${
                                      t.status === 'done'
                                        ? 'line-through opacity-65'
                                        : ''
                                    }`}
                                  >
                                    {t.title}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-1 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                                      {t.subject}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className={`font-medium ${statusTextClass(t.status)}`}>
                                      {statusLabel(t.status)}
                                    </span>
                                    {timePart && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="inline-flex items-center gap-0.5">
                                          <Clock className="w-2.5 h-2.5" />
                                          {timePart}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  {t.note && (
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                                      {t.note}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {dayTasks.length > 5 && (
                            <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 pt-1 border-t border-dashed border-slate-200 dark:border-slate-700">
                              {lang === 'vi'
                                ? `+${dayTasks.length - 5} bài tập khác`
                                : `+${dayTasks.length - 5} more tasks`}
                            </p>
                          )}
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1.5 border-t border-slate-100 dark:border-slate-700/60">
                            {lang === 'vi'
                              ? 'Nhấn vào ô để thêm bài tập mới'
                              : 'Click cell to add a new task'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {Array.from({ length: trailingEmpty }).map((_, i) => {
                const colIdx = (startOffset + daysInMonth + i) % 7;
                const isLastCell = i === trailingEmpty - 1;
                return (
                  <div
                    key={`empty-end-${i}`}
                    className={`min-h-[82px] border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-900/30 ${
                      colIdx < 6 ? 'border-r' : ''
                    } ${isLastCell ? 'rounded-br-xl' : ''}`}
                  />
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <th className="py-3 px-4">{lang === 'vi' ? 'Bài tập' : 'Task'}</th>
                <th className="py-3 px-4">{lang === 'vi' ? 'Môn' : 'Subject'}</th>
                <th className="py-3 px-4">{lang === 'vi' ? 'Hạn nộp' : 'Deadline'}</th>
                <th className="py-3 px-4">{lang === 'vi' ? 'Trạng thái' : 'Status'}</th>
                <th className="py-3 px-4 text-right">{lang === 'vi' ? 'Thao tác' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-sm">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? 'Chưa có bài tập nào.' : 'No tasks found.'}
                  </td>
                </tr>
              ) : (
                filteredTasks.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold">{t.title}</td>
                    <td className="py-3 px-4 font-medium text-indigo-600 dark:text-indigo-400">
                      {t.subject}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-slate-600 dark:text-slate-300">
                      {t.deadline ? t.deadline.replace('T', ' ') : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={t.status}
                        onChange={(e) => onMoveTask(t.id, e.target.value as TaskStatus)}
                        className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium cursor-pointer"
                      >
                        <option value="todo">{lang === 'vi' ? 'Chưa làm' : 'To Do'}</option>
                        <option value="doing">{lang === 'vi' ? 'Đang làm' : 'In Progress'}</option>
                        <option value="done">{lang === 'vi' ? 'Hoàn thành' : 'Done'}</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => onEditTask(t)}
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-indigo-600 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(t.id)}
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
