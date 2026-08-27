import { Habit, HabitCompletion, HabitSchedule } from '@/types/habit';
import { HabitStreak } from '@/types/analytics';
import { format, parseISO, subDays, addDays, isBefore, isAfter, isSameDay, getDay, startOfDay } from 'date-fns';

/**
 * Checks whether a habit is scheduled to be performed on a specific date.
 */
export function isHabitScheduledForDate(habit: Habit, targetDateStr: string): boolean {
  const targetDate = parseISO(targetDateStr);
  const startDate = habit.start_date ? parseISO(habit.start_date) : null;
  const endDate = habit.end_date ? parseISO(habit.end_date) : null;

  // Check start and end date boundaries
  if (startDate && isBefore(targetDate, startOfDay(startDate))) {
    return false;
  }
  if (endDate && isAfter(targetDate, startOfDay(endDate))) {
    return false;
  }

  const { schedule } = habit;
  if (!schedule) return true; // Default to daily if no schedule provided

  const dayOfWeek = getDay(targetDate); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  switch (schedule.schedule_type) {
    case 'everyday':
      return true;
    case 'weekdays':
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    case 'weekends':
      return dayOfWeek === 0 || dayOfWeek === 6;
    case 'specific_days':
      return Array.isArray(schedule.days_of_week) && schedule.days_of_week.includes(dayOfWeek);
    case 'x_per_week':
      // For X times per week, any day is potentially valid up to frequency
      return true;
    case 'custom':
      return Array.isArray(schedule.days_of_week) && schedule.days_of_week.includes(dayOfWeek);
    default:
      return true;
  }
}

/**
 * Calculates streaks (current streak, best streak, total completions, longest consistency period)
 * for a single habit based on completion history.
 */
export function calculateHabitStreak(
  habit: Habit,
  completions: HabitCompletion[],
  referenceDateStr: string = format(new Date(), 'yyyy-MM-dd')
): HabitStreak {
  // Sort completions by date ascending
  const habitCompletions = completions
    .filter((c) => c.habit_id === habit.id)
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalCompletions = habitCompletions.filter(
    (c) => c.status === 'completed' || c.status === 'partial'
  ).length;

  if (habitCompletions.length === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      totalCompletions: 0,
      longestConsistencyPeriod: 0,
    };
  }

  const completionMap = new Map<string, HabitCompletion>();
  habitCompletions.forEach((c) => completionMap.set(c.date, c));

  const refDate = parseISO(referenceDateStr);
  
  // Calculate Current Streak
  let currentStreak = 0;
  let checkDate = refDate;
  let isStreakActive = true;

  // If today is scheduled and not completed yet, check if yesterday was completed to keep current streak active
  const todayStr = format(refDate, 'yyyy-MM-dd');
  const todayScheduled = isHabitScheduledForDate(habit, todayStr);
  const todayCompletion = completionMap.get(todayStr);

  if (todayScheduled && (!todayCompletion || todayCompletion.status !== 'completed')) {
    // Check from yesterday backwards so today's pending state doesn't break yesterday's active streak
    checkDate = subDays(refDate, 1);
  }

  // Count backwards from checkDate
  let daysInspected = 0;
  while (daysInspected < 365 * 3 && isStreakActive) {
    const dateStr = format(checkDate, 'yyyy-MM-dd');

    // Only count if target start date was reached
    if (habit.start_date && isBefore(checkDate, startOfDay(parseISO(habit.start_date)))) {
      break;
    }

    const scheduled = isHabitScheduledForDate(habit, dateStr);

    if (scheduled) {
      const comp = completionMap.get(dateStr);
      if (comp && comp.status === 'completed') {
        currentStreak++;
      } else if (comp && comp.status === 'skipped') {
        // Skipped days do not break streak nor increment streak
      } else {
        // Missed scheduled day breaks streak
        isStreakActive = false;
      }
    }

    checkDate = subDays(checkDate, 1);
    daysInspected++;
  }

  // Calculate Best Streak across full historical record
  let bestStreak = currentStreak;
  let tempStreak = 0;
  let maxConsistency = 0;
  let tempConsistency = 0;

  // Get earliest completion or start date
  const earliestDateStr = habit.start_date || habitCompletions[0]?.date || referenceDateStr;
  let scanDate = parseISO(earliestDateStr);

  while (!isAfter(scanDate, refDate)) {
    const dateStr = format(scanDate, 'yyyy-MM-dd');
    const scheduled = isHabitScheduledForDate(habit, dateStr);

    if (scheduled) {
      const comp = completionMap.get(dateStr);
      if (comp && comp.status === 'completed') {
        tempStreak++;
        tempConsistency++;
        if (tempStreak > bestStreak) bestStreak = tempStreak;
        if (tempConsistency > maxConsistency) maxConsistency = tempConsistency;
      } else if (comp && comp.status === 'skipped') {
        // Preserve streak on skipped days
      } else {
        tempStreak = 0;
        tempConsistency = 0;
      }
    }

    scanDate = addDays(scanDate, 1);
  }

  return {
    currentStreak,
    bestStreak,
    totalCompletions,
    longestConsistencyPeriod: maxConsistency,
  };
}
