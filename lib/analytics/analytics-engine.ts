import { Habit, HabitCompletion, Category } from '@/types/habit';
import { 
  OverallAnalytics, 
  WeeklyAnalyticsData, 
  MonthlyAnalyticsData, 
  CalendarDayData, 
  HabitDetailStats 
} from '@/types/analytics';
import { isHabitScheduledForDate, calculateHabitStreak } from '../streaks/streak-engine';
import { 
  format, 
  parseISO, 
  subDays, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  startOfMonth, 
  endOfMonth, 
  subMonths, 
  getDay, 
  getDaysInMonth,
  isBefore
} from 'date-fns';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Calculates daily progress metrics for today or any target date.
 */
export function getDailyProgress(
  habits: Habit[],
  completions: HabitCompletion[],
  targetDateStr: string = format(new Date(), 'yyyy-MM-dd')
) {
  const activeHabits = habits.filter((h) => !h.is_archived);
  const scheduledHabits = activeHabits.filter((h) => isHabitScheduledForDate(h, targetDateStr));
  
  const completionMap = new Map<string, HabitCompletion>();
  completions
    .filter((c) => c.date === targetDateStr)
    .forEach((c) => completionMap.set(c.habit_id, c));

  let completedCount = 0;
  scheduledHabits.forEach((h) => {
    const comp = completionMap.get(h.id);
    if (comp && comp.status === 'completed') {
      completedCount++;
    }
  });

  const totalScheduled = scheduledHabits.length;
  const percentage = totalScheduled > 0 ? Math.round((completedCount / totalScheduled) * 100) : 0;
  const remaining = totalScheduled - completedCount;

  let feedbackMessage = "All done for today! Fantastic job 🎉";
  if (remaining > 0) {
    if (remaining === 1) {
      feedbackMessage = "Just one habit left! You've got this.";
    } else if (remaining <= 3) {
      feedbackMessage = `${remaining} habits left. You've got this.`;
    } else {
      feedbackMessage = `Keep pushing! ${remaining} habits remaining for today.`;
    }
  }

  return {
    percentage,
    completedCount,
    totalScheduled,
    remaining,
    feedbackMessage,
    scheduledHabits,
  };
}

/**
 * Calculates weekly completion analytics & trends.
 */
export function getWeeklyAnalytics(
  habits: Habit[],
  completions: HabitCompletion[],
  referenceDateStr: string = format(new Date(), 'yyyy-MM-dd')
): WeeklyAnalyticsData {
  const refDate = parseISO(referenceDateStr);
  const currentWeekStart = startOfWeek(refDate, { weekStartsOn: 1 }); // Monday
  const currentWeekEnd = endOfWeek(refDate, { weekStartsOn: 1 });

  const currentWeekDays = eachDayOfInterval({ start: currentWeekStart, end: currentWeekEnd });

  const activeHabits = habits.filter((h) => !h.is_archived);

  // Group by day of week
  const dayStats = currentWeekDays.map((dayDate) => {
    const dateStr = format(dayDate, 'yyyy-MM-dd');
    const scheduled = activeHabits.filter((h) => isHabitScheduledForDate(h, dateStr));
    const dayCompletions = completions.filter(
      (c) => c.date === dateStr && (c.status === 'completed' || c.status === 'partial')
    );

    const scheduledCount = scheduled.length;
    const completedCount = dayCompletions.length;
    const completionRate = scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0;

    return {
      dayName: format(dayDate, 'EEEEE'), // 'M', 'T', 'W', etc.
      fullDate: dateStr,
      dayIndex: getDay(dayDate),
      completionRate,
      completedCount,
      scheduledCount,
    };
  });

  const validDays = dayStats.filter((d) => d.scheduledCount > 0);
  const weeklyAverage = validDays.length > 0 
    ? Math.round(validDays.reduce((acc, curr) => acc + curr.completionRate, 0) / validDays.length) 
    : 0;

  // Previous week comparison
  const prevWeekStart = subDays(currentWeekStart, 7);
  const prevWeekEnd = subDays(currentWeekEnd, 7);
  const prevWeekDays = eachDayOfInterval({ start: prevWeekStart, end: prevWeekEnd });

  const prevDayStats = prevWeekDays.map((dayDate) => {
    const dateStr = format(dayDate, 'yyyy-MM-dd');
    const scheduled = activeHabits.filter((h) => isHabitScheduledForDate(h, dateStr));
    const dayCompletions = completions.filter(
      (c) => c.date === dateStr && c.status === 'completed'
    );
    const scheduledCount = scheduled.length;
    const completedCount = dayCompletions.length;
    return scheduledCount > 0 ? (completedCount / scheduledCount) * 100 : 0;
  });

  const prevValid = prevDayStats.filter((r) => r >= 0);
  const previousWeekAverage = prevValid.length > 0 
    ? Math.round(prevValid.reduce((a, b) => a + b, 0) / prevValid.length) 
    : 0;

  const improvementPercentage = Math.round(weeklyAverage - previousWeekAverage);

  // Find best and weakest day
  let bestDayObj = dayStats[0];
  let weakestDayObj = dayStats[0];

  dayStats.forEach((d) => {
    if (d.completionRate > bestDayObj.completionRate) bestDayObj = d;
    if (d.completionRate < weakestDayObj.completionRate) weakestDayObj = d;
  });

  return {
    days: dayStats,
    weeklyAverage,
    previousWeekAverage,
    improvementPercentage,
    bestDay: DAY_NAMES[bestDayObj.dayIndex],
    weakestDay: DAY_NAMES[weakestDayObj.dayIndex],
  };
}

/**
 * Calculates monthly analytics & perfect days.
 */
export function getMonthlyAnalytics(
  habits: Habit[],
  completions: HabitCompletion[],
  referenceDateStr: string = format(new Date(), 'yyyy-MM-dd')
): MonthlyAnalyticsData {
  const refDate = parseISO(referenceDateStr);
  const monthStart = startOfMonth(refDate);
  const monthEnd = endOfMonth(refDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const activeHabits = habits.filter((h) => !h.is_archived);

  let perfectDaysCount = 0;
  let totalScheduledRateSum = 0;
  let scheduledDaysCount = 0;

  daysInMonth.forEach((dayDate) => {
    const dateStr = format(dayDate, 'yyyy-MM-dd');
    const scheduled = activeHabits.filter((h) => isHabitScheduledForDate(h, dateStr));
    
    if (scheduled.length > 0) {
      scheduledDaysCount++;
      const dayCompletions = completions.filter(
        (c) => c.date === dateStr && c.status === 'completed'
      );
      if (dayCompletions.length >= scheduled.length) {
        perfectDaysCount++;
      }
      totalScheduledRateSum += (dayCompletions.length / scheduled.length) * 100;
    }
  });

  const monthlyCompletionRate = scheduledDaysCount > 0 
    ? Math.round(totalScheduledRateSum / scheduledDaysCount) 
    : 0;

  // Previous month calculation
  const prevMonthDate = subMonths(refDate, 1);
  const prevMonthDays = eachDayOfInterval({ start: startOfMonth(prevMonthDate), end: endOfMonth(prevMonthDate) });
  let prevSum = 0;
  let prevCount = 0;

  prevMonthDays.forEach((dayDate) => {
    const dateStr = format(dayDate, 'yyyy-MM-dd');
    const scheduled = activeHabits.filter((h) => isHabitScheduledForDate(h, dateStr));
    if (scheduled.length > 0) {
      prevCount++;
      const dayCompletions = completions.filter(
        (c) => c.date === dateStr && c.status === 'completed'
      );
      prevSum += (dayCompletions.length / scheduled.length) * 100;
    }
  });

  const previousMonthCompletionRate = prevCount > 0 ? Math.round(prevSum / prevCount) : 0;

  // Best and Weakest habit calculation
  let bestHabitName = habits[0]?.name || 'N/A';
  let weakestHabitName = habits[0]?.name || 'N/A';
  let maxRate = -1;
  let minRate = 101;
  let maxStreak = 0;

  habits.forEach((h) => {
    const streak = calculateHabitStreak(h, completions, referenceDateStr);
    if (streak.bestStreak > maxStreak) maxStreak = streak.bestStreak;

    const stats = getHabitDetailStats(h, completions, referenceDateStr);
    if (stats.completionRate > maxRate) {
      maxRate = stats.completionRate;
      bestHabitName = h.name;
    }
    if (stats.completionRate < minRate) {
      minRate = stats.completionRate;
      weakestHabitName = h.name;
    }
  });

  return {
    monthlyCompletionRate,
    previousMonthCompletionRate,
    perfectDaysCount,
    bestHabitName,
    weakestHabitName,
    longestStreak: maxStreak,
  };
}

/**
 * Calculates habit-level detailed statistics.
 */
export function getHabitDetailStats(
  habit: Habit,
  completions: HabitCompletion[],
  referenceDateStr: string = format(new Date(), 'yyyy-MM-dd')
): HabitDetailStats {
  const streak = calculateHabitStreak(habit, completions, referenceDateStr);
  const refDate = parseISO(referenceDateStr);

  const habitCompletions = completions.filter((c) => c.habit_id === habit.id);
  const completionMap = new Map<string, HabitCompletion>();
  habitCompletions.forEach((c) => completionMap.set(c.date, c));

  // Compute stats across last 30 days
  let totalScheduled30 = 0;
  let completed30 = 0;

  // Track counts per day of week for strongest / weakest day
  const dayOfWeekScheduled = [0, 0, 0, 0, 0, 0, 0];
  const dayOfWeekCompleted = [0, 0, 0, 0, 0, 0, 0];

  for (let i = 0; i < 90; i++) {
    const d = subDays(refDate, i);
    const dateStr = format(d, 'yyyy-MM-dd');
    if (habit.start_date && isBefore(d, parseISO(habit.start_date))) break;

    const scheduled = isHabitScheduledForDate(habit, dateStr);
    if (scheduled) {
      const dayIdx = getDay(d);
      dayOfWeekScheduled[dayIdx]++;
      if (i < 30) totalScheduled30++;

      const comp = completionMap.get(dateStr);
      if (comp && comp.status === 'completed') {
        dayOfWeekCompleted[dayIdx]++;
        if (i < 30) completed30++;
      }
    }
  }

  const completionRate = totalScheduled30 > 0 ? Math.round((completed30 / totalScheduled30) * 100) : 0;

  // Find strongest & weakest day
  let bestDayIdx = 0;
  let worstDayIdx = 0;
  let maxDayRate = -1;
  let minDayRate = 101;

  for (let i = 0; i < 7; i++) {
    if (dayOfWeekScheduled[i] > 0) {
      const rate = (dayOfWeekCompleted[i] / dayOfWeekScheduled[i]) * 100;
      if (rate > maxDayRate) {
        maxDayRate = rate;
        bestDayIdx = i;
      }
      if (rate < minDayRate) {
        minDayRate = rate;
        worstDayIdx = i;
      }
    }
  }

  const daysInMonthCount = getDaysInMonth(refDate);

  return {
    currentStreak: streak.currentStreak,
    bestStreak: streak.bestStreak,
    completionRate,
    weeklyAverage: completionRate,
    monthlyAverage: completionRate,
    totalCompletions: streak.totalCompletions,
    strongestDay: DAY_NAMES[bestDayIdx],
    weakestDay: DAY_NAMES[worstDayIdx],
    last30DaysRate: completionRate,
    completionsThisMonth: completed30,
    daysInMonth: daysInMonthCount,
  };
}

/**
 * Calculates calendar day data grid for a given month and year.
 */
export function getCalendarData(
  habits: Habit[],
  completions: HabitCompletion[],
  year: number,
  month: number // 1-indexed (1 = Jan, 12 = Dec)
): CalendarDayData[] {
  const startDate = new Date(year, month - 1, 1);
  const endDate = endOfMonth(startDate);
  const monthDays = eachDayOfInterval({ start: startDate, end: endDate });
  const activeHabits = habits.filter((h) => !h.is_archived);

  return monthDays.map((dayDate) => {
    const dateStr = format(dayDate, 'yyyy-MM-dd');
    const scheduled = activeHabits.filter((h) => isHabitScheduledForDate(h, dateStr));

    const dayHabits = scheduled.map((h) => {
      const comp = completions.find((c) => c.habit_id === h.id && c.date === dateStr);
      return {
        habitId: h.id,
        habitName: h.name,
        status: comp ? comp.status : 'missed',
        value: comp ? comp.value : 0,
        target: h.target,
        unit: h.unit || undefined,
        color: h.color,
        icon: h.icon,
      };
    });

    const totalScheduled = scheduled.length;
    const completedHabits = dayHabits.filter((h) => h.status === 'completed');
    const totalCompleted = completedHabits.length;

    const rate = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

    let intensity: CalendarDayData['intensity'] = 'none';
    if (totalScheduled > 0) {
      if (rate === 100) intensity = 'perfect';
      else if (rate >= 75) intensity = 'high';
      else if (rate >= 40) intensity = 'medium';
      else if (rate > 0) intensity = 'low';
      else intensity = 'none';
    }

    return {
      date: dateStr,
      completionRate: rate,
      totalScheduled,
      totalCompleted,
      intensity,
      habits: dayHabits,
    };
  });
}

/**
 * Calculates overall high-level statistics for the dashboard/analytics top bar.
 */
export function getOverallAnalytics(
  habits: Habit[],
  completions: HabitCompletion[],
  categories: Category[] = []
): OverallAnalytics {
  const activeHabits = habits.filter((h) => !h.is_archived);
  
  let currentStreak = 0;
  let bestStreak = 0;

  activeHabits.forEach((h) => {
    const s = calculateHabitStreak(h, completions);
    if (s.currentStreak > currentStreak) currentStreak = s.currentStreak;
    if (s.bestStreak > bestStreak) bestStreak = s.bestStreak;
  });

  const weekly = getWeeklyAnalytics(habits, completions);
  const monthly = getMonthlyAnalytics(habits, completions);

  const totalCompletions = completions.filter(
    (c) => c.status === 'completed' || c.status === 'partial'
  ).length;

  // Category distribution
  const categoryCounts = new Map<string, number>();
  activeHabits.forEach((h) => {
    const catId = h.category_id || 'uncategorized';
    categoryCounts.set(catId, (categoryCounts.get(catId) || 0) + 1);
  });

  const categoryDistribution = categories.map((cat) => ({
    categoryName: cat.name,
    count: categoryCounts.get(cat.id) || 0,
    color: cat.color,
  }));

  return {
    completionRate: weekly.weeklyAverage,
    currentStreak,
    bestStreak,
    totalCompletions,
    activeHabitsCount: activeHabits.length,
    perfectDaysTotal: monthly.perfectDaysCount,
    perfectDaysStreak: currentStreak > 0 ? Math.min(currentStreak, monthly.perfectDaysCount) : 0,
    perfectDaysMonthly: monthly.perfectDaysCount,
    categoryDistribution,
  };
}
