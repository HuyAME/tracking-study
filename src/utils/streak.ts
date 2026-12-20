export const STREAK_MILESTONES = [3, 7, 14, 30] as const;

export type StreakMilestone = (typeof STREAK_MILESTONES)[number];

export interface StreakBadgeDefinition {
  milestoneDays: StreakMilestone;
  nameVi: string;
  nameEn: string;
  descVi: string;
  descEn: string;
}

export const STREAK_BADGE_DEFINITIONS: StreakBadgeDefinition[] = [
  {
    milestoneDays: 3,
    nameVi: 'Khởi đầu chăm chỉ',
    nameEn: 'Diligent Start',
    descVi: 'Mở khóa khi đạt 3 ngày',
    descEn: 'Unlock at 3 days',
  },
  {
    milestoneDays: 7,
    nameVi: 'Kiên trì một tuần',
    nameEn: 'Weekly Warrior',
    descVi: 'Mở khóa khi đạt 7 ngày',
    descEn: 'Unlock at 7 days',
  },
  {
    milestoneDays: 14,
    nameVi: 'Nỗ lực bền bỉ',
    nameEn: 'Persistent Effort',
    descVi: 'Mở khóa khi đạt 14 ngày',
    descEn: 'Unlock at 14 days',
  },
  {
    milestoneDays: 30,
    nameVi: 'Bậc thầy kỷ luật',
    nameEn: 'Discipline Master',
    descVi: 'Mở khóa khi đạt 30 ngày',
    descEn: 'Unlock at 30 days',
  },
];

/**
 * Returns YYYY-MM-DD in Vietnam timezone (Asia/Ho_Chi_Minh, UTC+7).
 */
export function getVietnamDateStr(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Pure calendar arithmetic on YYYY-MM-DD strings without local timezone drift.
 */
export function addDaysToDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function normalizeStudyDates(dates: string[]): string[] {
  return Array.from(new Set(dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort();
}

/**
 * Calculates the active current streak per PDF Section 5:
 * - If latest study day is today or yesterday -> count consecutive days backward.
 * - If a full day was missed -> 0 until user studies again.
 */
export function calculateCurrentStreak(dates: string[], todayVn: string = getVietnamDateStr()): number {
  const uniqueAsc = normalizeStudyDates(dates);
  if (uniqueAsc.length === 0) return 0;

  const latest = uniqueAsc[uniqueAsc.length - 1];
  const yesterdayVn = addDaysToDateStr(todayVn, -1);

  if (latest !== todayVn && latest !== yesterdayVn) {
    return 0;
  }

  const dateSet = new Set(uniqueAsc);
  let streak = 0;
  let cursor = latest;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDaysToDateStr(cursor, -1);
  }
  return streak;
}

/**
 * Calculates the longest consecutive study streak ever achieved.
 */
export function calculateLongestStreak(dates: string[], previousLongest = 0): number {
  const uniqueAsc = normalizeStudyDates(dates);
  let best = Math.max(0, previousLongest);
  let run = 0;

  for (let i = 0; i < uniqueAsc.length; i++) {
    if (i === 0) {
      run = 1;
    } else if (addDaysToDateStr(uniqueAsc[i - 1], 1) === uniqueAsc[i]) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
  }

  return best;
}

/**
 * Returns milestone days reached by currentStreak that are not yet unlocked.
 */
export function getNewMilestones(
  currentStreak: number,
  unlockedMilestones: number[]
): StreakMilestone[] {
  const unlockedSet = new Set(unlockedMilestones);
  return STREAK_MILESTONES.filter((m) => currentStreak >= m && !unlockedSet.has(m));
}

export function getBadgeName(milestoneDays: number, lang: 'vi' | 'en'): string {
  const found = STREAK_BADGE_DEFINITIONS.find((b) => b.milestoneDays === milestoneDays);
  if (!found) return `${milestoneDays} ngày`;
  return lang === 'vi' ? found.nameVi : found.nameEn;
}
