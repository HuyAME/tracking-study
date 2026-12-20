import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { studyDays, studyStats, userBadges, users } from './schema.ts';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  getNewMilestones,
  getVietnamDateStr,
  normalizeStudyDates,
} from '../utils/streak.ts';

export interface StreakBadgeRecord {
  milestoneDays: number;
  unlockedAt: string;
}

export interface StreakSnapshot {
  todayVn: string;
  studiedToday: boolean;
  currentStreak: number;
  longestStreak: number;
  studyDates: string[];
  badges: StreakBadgeRecord[];
}

export interface RecordStudyResult extends StreakSnapshot {
  alreadyRecordedToday: boolean;
  newlyUnlocked: number[];
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Không thể đồng bộ thông tin tài khoản.', { cause: error });
  }
}

export async function getStreakSnapshotForUser(uid: string, email: string): Promise<StreakSnapshot> {
  try {
    const userRow = await getOrCreateUser(uid, email);
    const todayVn = getVietnamDateStr();

    const [dayRows, statRows, badgeRows] = await Promise.all([
      db
        .select({ studyDate: studyDays.studyDate })
        .from(studyDays)
        .where(eq(studyDays.userId, userRow.id))
        .orderBy(desc(studyDays.studyDate)),
      db.select().from(studyStats).where(eq(studyStats.userId, userRow.id)),
      db.select().from(userBadges).where(eq(userBadges.userId, userRow.id)),
    ]);

    const normalizedDates = normalizeStudyDates(dayRows.map((r) => r.studyDate));
    const currentStreak = calculateCurrentStreak(normalizedDates, todayVn);
    const savedLongest = statRows[0]?.longestStreak ?? 0;
    const longestStreak = Math.max(
      savedLongest,
      calculateLongestStreak(normalizedDates, savedLongest)
    );

    if (
      !statRows[0] ||
      statRows[0].currentStreak !== currentStreak ||
      statRows[0].longestStreak !== longestStreak
    ) {
      await db
        .insert(studyStats)
        .values({
          userId: userRow.id,
          currentStreak,
          longestStreak,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: studyStats.userId,
          set: {
            currentStreak,
            longestStreak,
            updatedAt: new Date(),
          },
        });
    }

    const badges: StreakBadgeRecord[] = badgeRows
      .map((b) => ({
        milestoneDays: b.milestoneDays,
        unlockedAt: b.unlockedAt.toISOString(),
      }))
      .sort((a, b) => a.milestoneDays - b.milestoneDays);

    return {
      todayVn,
      studiedToday: normalizedDates.includes(todayVn),
      currentStreak,
      longestStreak,
      studyDates: normalizedDates,
      badges,
    };
  } catch (error) {
    console.error('Database streak fetch failed:', error);
    throw new Error('Không thể tải dữ liệu chuỗi ngày học.', { cause: error });
  }
}

export async function recordStudyDayForUser(uid: string, email: string): Promise<RecordStudyResult> {
  try {
    const userRow = await getOrCreateUser(uid, email);
    const todayVn = getVietnamDateStr();

    const inserted = await db
      .insert(studyDays)
      .values({
        userId: userRow.id,
        studyDate: todayVn,
      })
      .onConflictDoNothing({
        target: [studyDays.userId, studyDays.studyDate],
      })
      .returning({ studyDate: studyDays.studyDate });

    const alreadyRecordedToday = inserted.length === 0;

    const [dayRows, statRows, badgeRows] = await Promise.all([
      db
        .select({ studyDate: studyDays.studyDate })
        .from(studyDays)
        .where(eq(studyDays.userId, userRow.id))
        .orderBy(desc(studyDays.studyDate)),
      db.select().from(studyStats).where(eq(studyStats.userId, userRow.id)),
      db.select().from(userBadges).where(eq(userBadges.userId, userRow.id)),
    ]);

    const normalizedDates = normalizeStudyDates(dayRows.map((r) => r.studyDate));
    const currentStreak = calculateCurrentStreak(normalizedDates, todayVn);
    const prevLongest = statRows[0]?.longestStreak ?? 0;
    const longestStreak = calculateLongestStreak(normalizedDates, prevLongest);

    await db
      .insert(studyStats)
      .values({
        userId: userRow.id,
        currentStreak,
        longestStreak,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: studyStats.userId,
        set: {
          currentStreak,
          longestStreak,
          updatedAt: new Date(),
        },
      });

    const existingMilestones = badgeRows.map((b) => b.milestoneDays);
    const newMilestones = getNewMilestones(currentStreak, existingMilestones);
    const newlyUnlocked: number[] = [];

    if (newMilestones.length > 0) {
      for (const milestone of newMilestones) {
        const badgeInsert = await db
          .insert(userBadges)
          .values({
            userId: userRow.id,
            milestoneDays: milestone,
          })
          .onConflictDoNothing({
            target: [userBadges.userId, userBadges.milestoneDays],
          })
          .returning({ milestoneDays: userBadges.milestoneDays });
        if (badgeInsert.length > 0) {
          newlyUnlocked.push(milestone);
        }
      }
    }

    const updatedBadgeRows =
      newlyUnlocked.length > 0
        ? await db.select().from(userBadges).where(eq(userBadges.userId, userRow.id))
        : badgeRows;

    const badges: StreakBadgeRecord[] = updatedBadgeRows
      .map((b) => ({
        milestoneDays: b.milestoneDays,
        unlockedAt: b.unlockedAt.toISOString(),
      }))
      .sort((a, b) => a.milestoneDays - b.milestoneDays);

    return {
      todayVn,
      studiedToday: normalizedDates.includes(todayVn),
      currentStreak,
      longestStreak,
      studyDates: normalizedDates,
      badges,
      alreadyRecordedToday,
      newlyUnlocked,
    };
  } catch (error) {
    console.error('Database streak record failed:', error);
    throw new Error('Không thể ghi nhận ngày học.', { cause: error });
  }
}
